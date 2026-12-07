import { randomUUID } from "node:crypto";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { fail, json, safe } from "@/lib/api";
import { MAX_UPLOAD_BYTES, isAllowedFolder, sniffImage } from "@/lib/uploads";
import { StoredUpload } from "@/models";

export const runtime = "nodejs";

export const POST = safe(async (req: Request) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;

  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_UPLOAD_BYTES + 64 * 1024) return fail("File is too large (max 8MB)", 413);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Invalid upload");
  }
  const file = form.get("file");
  const folder = form.get("folder");
  if (!isAllowedFolder(folder)) return fail("Invalid folder");
  if (!(file instanceof File)) return fail("No file provided");
  if (file.size === 0) return fail("File is empty");
  if (file.size > MAX_UPLOAD_BYTES) return fail("File is too large (max 8MB)", 413);

  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniffImage(buf);
  if (!kind) return fail("Only JPEG, PNG, WebP or GIF images are allowed", 415);

  const filename = `${randomUUID()}.${kind.ext}`;
  await connectDB();
  await StoredUpload.create({ folder, filename, mimeType: kind.mime, size: buf.length, data: buf });
  return json({ success: true, url: `/api/uploads/${folder}/${filename}`, filename, size: buf.length, folder }, 201);
});

/** Discard an upload that was never saved to content (e.g. replaced before saving). */
export const DELETE = safe(async (req: Request) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const url = new URL(req.url).searchParams.get("url") || "";
  const { deleteUploadIfUnreferenced } = await import("@/services/upload-store");
  const deleted = await deleteUploadIfUnreferenced(url);
  return json({ success: true, deleted });
});
