import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { json, parseBody, safe } from "@/lib/api";
import { TAGS, invalidate } from "@/lib/cache";
import { galleryItemSchema } from "@/lib/validation";
import { GalleryImage } from "@/models";
import { deleteUploadIfUnreferenced } from "@/services/upload-store";

export const runtime = "nodejs";

export const GET = safe(async (req: Request) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  await connectDB();
  const items = await GalleryImage.find().sort({ sortOrder: 1, createdAt: -1 }).lean();
  return json({ items });
});

export const POST = safe(async (req: Request) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const parsed = await parseBody(req, galleryItemSchema);
  if (!parsed.ok) return parsed.error;
  await connectDB();
  try {
    const doc = await GalleryImage.create(parsed.data);
    invalidate(TAGS.gallery);
    return json({ item: doc.toObject() }, 201);
  } catch (e) {
    await deleteUploadIfUnreferenced(parsed.data.image);
    throw e;
  }
});
