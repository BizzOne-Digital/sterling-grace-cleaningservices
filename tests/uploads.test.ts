import { describe, expect, it } from "vitest";
import { isAllowedFolder, isValidStoredFilename, parseUploadUrl, sniffImage } from "@/lib/uploads";
import { collectUploadUrls } from "@/services/upload-store";

const pad = (b: number[]) => new Uint8Array([...b, ...new Array(16).fill(0)]);

describe("file signature detection", () => {
  it("detects real image types", () => {
    expect(sniffImage(pad([0xff, 0xd8, 0xff, 0xe0]))?.mime).toBe("image/jpeg");
    expect(sniffImage(pad([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))?.mime).toBe("image/png");
    expect(sniffImage(pad([..."GIF89a"].map((c) => c.charCodeAt(0))))?.mime).toBe("image/gif");
    const webp = new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ");
    expect(sniffImage(webp)?.mime).toBe("image/webp");
  });
  it("rejects SVG, HTML and executables", () => {
    expect(sniffImage(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'></svg>"))).toBeNull();
    expect(sniffImage(new TextEncoder().encode("<!DOCTYPE html><html></html>"))).toBeNull();
    expect(sniffImage(pad([0x4d, 0x5a, 0x90, 0x00]))).toBeNull(); // Windows PE
  });
});

describe("folder and filename sanitisation", () => {
  it("whitelists folders", () => {
    expect(isAllowedFolder("gallery")).toBe(true);
    expect(isAllowedFolder("../etc")).toBe(false);
    expect(isAllowedFolder("public")).toBe(false);
  });
  it("only accepts generated UUID filenames", () => {
    expect(isValidStoredFilename("3f2b8f5e-1c2d-4e5f-8a9b-0c1d2e3f4a5b.webp")).toBe(true);
    expect(isValidStoredFilename("../../secret.png")).toBe(false);
    expect(isValidStoredFilename("a/b.png")).toBe(false);
    expect(isValidStoredFilename("3f2b8f5e-1c2d-4e5f-8a9b-0c1d2e3f4a5b.svg")).toBe(false);
  });
  it("parses only app upload URLs", () => {
    const u = "/api/uploads/pages/3f2b8f5e-1c2d-4e5f-8a9b-0c1d2e3f4a5b.png";
    expect(parseUploadUrl(u)).toEqual({ folder: "pages", filename: "3f2b8f5e-1c2d-4e5f-8a9b-0c1d2e3f4a5b.png" });
    expect(parseUploadUrl("/images/hero/hero-team.webp")).toBeNull();
    expect(collectUploadUrls({ a: u, b: ["/images/x.webp", { c: u }] })).toEqual([u]);
  });
});
