import { UPLOAD_FOLDERS, type UploadFolder } from "@/config/site";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
const FILENAME_RE = /^[a-f0-9-]{36}\.(jpg|png|webp|gif)$/;

export function isAllowedFolder(v: unknown): v is UploadFolder {
  return typeof v === "string" && (UPLOAD_FOLDERS as readonly string[]).includes(v);
}

export function isValidStoredFilename(v: string) {
  return FILENAME_RE.test(v);
}

/** Detect the real image type from magic bytes. Never trust the client MIME type. */
export function sniffImage(buf: Uint8Array): { mime: (typeof ALLOWED_MIME)[number]; ext: string } | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 && buf[4] === 0x0d && buf[5] === 0x0a)
    return { mime: "image/png", ext: "png" };
  const ascii = (s: number, e: number) => String.fromCharCode(...buf.slice(s, e));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { mime: "image/webp", ext: "webp" };
  if (ascii(0, 6) === "GIF87a" || ascii(0, 6) === "GIF89a") return { mime: "image/gif", ext: "gif" };
  return null;
}

/** Parse /api/uploads/<folder>/<filename> URLs created by this app. */
export function parseUploadUrl(url: string | undefined | null) {
  const m = url?.match(/^\/api\/uploads\/([a-z]+)\/([a-f0-9-]{36}\.(?:jpg|png|webp|gif))$/);
  if (!m || !isAllowedFolder(m[1])) return null;
  return { folder: m[1], filename: m[2] };
}
