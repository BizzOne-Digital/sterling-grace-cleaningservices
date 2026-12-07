import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { fail, isObjectId, json, parseBody, safe } from "@/lib/api";
import { TAGS, invalidate } from "@/lib/cache";
import { testimonialUpdateSchema } from "@/lib/validation";
import { Testimonial } from "@/models";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

export const PATCH = safe(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const { id } = await params;
  if (!isObjectId(id)) return fail("Not found", 404);
  const parsed = await parseBody(req, testimonialUpdateSchema);
  if (!parsed.ok) return parsed.error;
  const update = { ...parsed.data };
  // Only approved reviews with consent can be published.
  if (update.status && update.status !== "approved") update.isPublished = false;
  await connectDB();
  const current = await Testimonial.findById(id).lean();
  if (!current) return fail("Not found", 404);
  const nextStatus = update.status ?? current.status;
  if (update.isPublished && (nextStatus !== "approved" || !current.consentToPublish)) return fail("Only approved reviews with publishing consent can be published", 422);
  const doc = await Testimonial.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
  invalidate(TAGS.testimonials);
  return json({ item: doc });
});

export const DELETE = safe(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const { id } = await params;
  if (!isObjectId(id)) return fail("Not found", 404);
  await connectDB();
  const res = await Testimonial.deleteOne({ _id: id });
  invalidate(TAGS.testimonials);
  return res.deletedCount ? json({ success: true }) : fail("Not found", 404);
});
