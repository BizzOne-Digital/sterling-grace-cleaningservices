import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { fail, json, parseBody, safe } from "@/lib/api";
import { TAGS, invalidate } from "@/lib/cache";
import { serviceSchema } from "@/lib/validation";
import { Service } from "@/models";
import { deleteUploadIfUnreferenced } from "@/services/upload-store";

export const runtime = "nodejs";

export const GET = safe(async (req: Request) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  await connectDB();
  const items = await Service.find().sort({ sortOrder: 1, createdAt: 1 }).lean();
  return json({ items });
});

export const POST = safe(async (req: Request) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const parsed = await parseBody(req, serviceSchema);
  if (!parsed.ok) return parsed.error;
  await connectDB();
  try {
    const doc = await Service.create(parsed.data);
    invalidate(TAGS.services);
    return json({ item: doc.toObject() }, 201);
  } catch (e) {
    await deleteUploadIfUnreferenced(parsed.data.image); // clean orphan upload
    if ((e as { code?: number }).code === 11000) return fail("Please check the highlighted fields", 422, { fields: { slug: "This slug is already in use" } });
    throw e;
  }
});
