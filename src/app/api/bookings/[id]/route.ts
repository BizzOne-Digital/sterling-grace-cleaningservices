import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { fail, isObjectId, json, parseBody, safe } from "@/lib/api";
import { bookingUpdateSchema } from "@/lib/validation";
import { Booking } from "@/models";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

export const PATCH = safe(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const { id } = await params;
  if (!isObjectId(id)) return fail("Not found", 404);
  const parsed = await parseBody(req, bookingUpdateSchema);
  if (!parsed.ok) return parsed.error;
  const { confirmedDate, ...rest } = parsed.data;
  const update: Record<string, unknown> = { ...rest };
  if (confirmedDate !== undefined) update.confirmedDate = confirmedDate ? new Date(`${confirmedDate}T00:00:00Z`) : null;
  await connectDB();
  const doc = await Booking.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
  if (!doc) return fail("Not found", 404);
  return json({ item: doc });
});

export const DELETE = safe(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const { id } = await params;
  if (!isObjectId(id)) return fail("Not found", 404);
  await connectDB();
  const res = await Booking.deleteOne({ _id: id });
  if (!res.deletedCount) return fail("Not found", 404);
  return json({ success: true });
});
