import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { fail, isObjectId, json, parseBody, safe } from "@/lib/api";
import { TAGS, invalidate } from "@/lib/cache";
import { galleryItemSchema } from "@/lib/validation";
import { GalleryImage } from "@/models";
import { deleteUploadIfUnreferenced } from "@/services/upload-store";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

export const PATCH = safe(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const { id } = await params;
  if (!isObjectId(id)) return fail("Not found", 404);
  const parsed = await parseBody(req, galleryItemSchema.partial());
  if (!parsed.ok) return parsed.error;
  await connectDB();
  const before = await GalleryImage.findById(id).lean();
  if (!before) return fail("Not found", 404);
  const doc = await GalleryImage.findByIdAndUpdate(id, { $set: parsed.data }, { new: true }).lean();
  invalidate(TAGS.gallery);
  if (parsed.data.image && parsed.data.image !== before.image) await deleteUploadIfUnreferenced(before.image);
  return json({ item: doc });
});

export const DELETE = safe(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const { id } = await params;
  if (!isObjectId(id)) return fail("Not found", 404);
  await connectDB();
  const doc = await GalleryImage.findByIdAndDelete(id).lean();
  if (!doc) return fail("Not found", 404);
  invalidate(TAGS.gallery);
  await deleteUploadIfUnreferenced(doc.image);
  return json({ success: true });
});
