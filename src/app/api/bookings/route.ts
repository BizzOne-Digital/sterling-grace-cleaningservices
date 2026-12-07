import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { fail, json, parseBody, safe } from "@/lib/api";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { bookingSchema } from "@/lib/validation";
import { escapeRegex, generateReference } from "@/lib/utils";
import { BOOKING_STATUSES } from "@/config/site";
import { Booking } from "@/models";
import { getSettings } from "@/services/content";

export const runtime = "nodejs";

/** Public: create an appointment request (status Pending). */
export const POST = safe(async (req: Request) => {
  const rl = rateLimit(`booking:${clientIp(req)}`, 5, 10 * 60_000);
  if (!rl.ok) return fail("Too many requests. Please wait a few minutes or call us.", 429);

  const parsed = await parseBody(req, bookingSchema);
  if (!parsed.ok) return parsed.error;
  const d = parsed.data;
  if (d.website) return json({ success: true, referenceNumber: generateReference() }, 201); // honeypot: pretend success

  const settings = await getSettings();
  if (!settings.bookingSettings.acceptingBookings) return fail("Online requests are paused. Please call us.", 409);
  if (!settings.bookingSettings.timeSlots.includes(d.preferredTime)) return fail("Please check the highlighted fields", 422, { fields: { preferredTime: "Please choose an available time" } });

  await connectDB();
  const preferredDate = new Date(`${d.preferredDate}T00:00:00.000Z`);

  // Duplicate protection: identical request within 10 minutes returns the original reference.
  const dup = await Booking.findOne({ phone: d.phone, service: d.service, preferredDate, createdAt: { $gt: new Date(Date.now() - 10 * 60_000) } })
    .select("referenceNumber")
    .lean();
  if (dup) return json({ success: true, referenceNumber: dup.referenceNumber, duplicate: true }, 200);

  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const doc = await Booking.create({
        referenceNumber: generateReference(),
        fullName: d.fullName,
        phone: d.phone,
        email: d.email,
        service: d.service,
        propertyType: d.propertyType,
        propertyAddress: d.propertyAddress,
        city: d.city,
        zipCode: d.zipCode,
        preferredDate,
        preferredTime: d.preferredTime,
        frequency: d.frequency,
        additionalDetails: d.additionalDetails,
        status: "Pending",
      });
      return json({ success: true, referenceNumber: doc.referenceNumber }, 201);
    } catch (e) {
      if ((e as { code?: number }).code !== 11000) throw e; // retry only on reference collision
    }
  }
  return fail("Could not create your request. Please try again.", 500);
});

/** Admin: list bookings with search, filters and pagination. */
export const GET = safe(async (req: Request) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  await connectDB();
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").slice(0, 100);
  const status = url.searchParams.get("status") || "";
  const service = (url.searchParams.get("service") || "").slice(0, 120);
  const from = url.searchParams.get("from") || "";
  const to = url.searchParams.get("to") || "";
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const limit = 20;

  const filter: Record<string, unknown> = {};
  if ((BOOKING_STATUSES as readonly string[]).includes(status)) filter.status = status;
  if (service) filter.service = service;
  if (/^\d{4}-\d{2}-\d{2}$/.test(from) || /^\d{4}-\d{2}-\d{2}$/.test(to)) {
    const range: Record<string, Date> = {};
    if (/^\d{4}-\d{2}-\d{2}$/.test(from)) range.$gte = new Date(`${from}T00:00:00Z`);
    if (/^\d{4}-\d{2}-\d{2}$/.test(to)) range.$lte = new Date(`${to}T23:59:59Z`);
    filter.preferredDate = range;
  }
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ fullName: rx }, { phone: rx }, { email: rx }, { referenceNumber: rx }, { city: rx }];
  }
  const [items, total] = await Promise.all([
    Booking.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Booking.countDocuments(filter),
  ]);
  return json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});
