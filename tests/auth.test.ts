import { beforeAll, describe, expect, it } from "vitest";
import { hashToken, isSameOrigin, readCookie, sessionCookie } from "@/lib/session";
import { rateLimit, resetRateLimits } from "@/lib/rate-limit";
import { requireAdmin } from "@/lib/auth";

beforeAll(() => {
  process.env.AUTH_SECRET = "x".repeat(40);
});

describe("session helpers", () => {
  it("hashes tokens deterministically without exposing them", () => {
    const h = hashToken("abc");
    expect(h).toHaveLength(64);
    expect(h).not.toContain("abc");
    expect(hashToken("abc")).toBe(h);
  });
  it("issues httpOnly, SameSite=strict cookies", () => {
    const c = sessionCookie("t");
    expect(c.httpOnly).toBe(true);
    expect(c.sameSite).toBe("strict");
  });
  it("reads cookies from the request", () => {
    const req = new Request("http://x.test", { headers: { cookie: "a=1; sg_session=tok%3D" } });
    expect(readCookie(req, "sg_session")).toBe("tok=");
  });
  it("detects cross-origin mutations (CSRF)", () => {
    expect(isSameOrigin(new Request("http://site.test/api", { headers: { host: "site.test", origin: "http://site.test" } }))).toBe(true);
    expect(isSameOrigin(new Request("http://site.test/api", { headers: { host: "site.test", origin: "http://evil.test" } }))).toBe(false);
    expect(isSameOrigin(new Request("http://site.test/api", { headers: { host: "site.test" } }))).toBe(false);
  });
});

describe("authorization", () => {
  it("blocks admin API access without a session", async () => {
    const res = await requireAdmin(new Request("http://site.test/api/bookings"));
    expect(res).toBeInstanceOf(Response);
    expect((res as Response).status).toBe(401);
  });
  it("blocks cross-origin admin mutations before touching the database", async () => {
    const req = new Request("http://site.test/api/services", { method: "POST", headers: { host: "site.test", origin: "http://evil.test", cookie: "sg_session=abc" } });
    const res = (await requireAdmin(req)) as Response;
    expect(res.status).toBe(403);
  });
});

describe("rate limiting", () => {
  it("blocks after the limit within the window", () => {
    resetRateLimits();
    const results = Array.from({ length: 6 }, () => rateLimit("k", 5, 60_000, 1000).ok);
    expect(results).toEqual([true, true, true, true, true, false]);
    expect(rateLimit("k", 5, 60_000, 70_000).ok).toBe(true);
  });
});
