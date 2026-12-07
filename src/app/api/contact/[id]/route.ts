import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { fail, isObjectId, json, parseBody, safe } from "@/lib/api";
import { inquiryUpdateSchema } from "@/lib/validation";
import { ContactInquiry } from "@/models";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

export const PATCH = safe(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const { id } = await params;
  if (!isObjectId(id)) return fail("Not found", 404);
  const parsed = await parseBody(req, inquiryUpdateSchema);
  if (!parsed.ok) return parsed.error;
  await connectDB();
  const doc = await ContactInquiry.findByIdAndUpdate(id, { $set: parsed.data }, { new: true }).lean();
  return doc ? json({ item: doc }) : fail("Not found", 404);
});

export const DELETE = safe(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const { id } = await params;
  if (!isObjectId(id)) return fail("Not found", 404);
  await connectDB();
  const res = await ContactInquiry.deleteOne({ _id: id });
  return res.deletedCount ? json({ success: true }) : fail("Not found", 404);
});
