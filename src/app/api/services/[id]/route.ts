import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { fail, isObjectId, json, parseBody, safe } from "@/lib/api";
import { TAGS, invalidate } from "@/lib/cache";
import { serviceSchema } from "@/lib/validation";
import { Service } from "@/models";
import { deleteUploadIfUnreferenced } from "@/services/upload-store";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

export const PATCH = safe(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const { id } = await params;
  if (!isObjectId(id)) return fail("Not found", 404);
  const parsed = await parseBody(req, serviceSchema.partial());
  if (!parsed.ok) return parsed.error;
  await connectDB();
  const before = await Service.findById(id).lean();
  if (!before) return fail("Not found", 404);
  try {
    const doc = await Service.findByIdAndUpdate(id, { $set: parsed.data }, { new: true, runValidators: true }).lean();
    invalidate(TAGS.services);
    if (parsed.data.image !== undefined && parsed.data.image !== before.image) await deleteUploadIfUnreferenced(before.image);
    return json({ item: doc });
  } catch (e) {
    if (parsed.data.image && parsed.data.image !== before.image) await deleteUploadIfUnreferenced(parsed.data.image);
    if ((e as { code?: number }).code === 11000) return fail("Please check the highlighted fields", 422, { fields: { slug: "This slug is already in use" } });
    throw e;
  }
});

export const DELETE = safe(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const { id } = await params;
  if (!isObjectId(id)) return fail("Not found", 404);
  await connectDB();
  const doc = await Service.findByIdAndDelete(id).lean();
  if (!doc) return fail("Not found", 404);
  invalidate(TAGS.services);
  await deleteUploadIfUnreferenced(doc.image);
  return json({ success: true });
});
