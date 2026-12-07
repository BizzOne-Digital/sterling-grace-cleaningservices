import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { fail, json, parseBody, safe } from "@/lib/api";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { testimonialSchema } from "@/lib/validation";
import { Testimonial } from "@/models";

export const runtime = "nodejs";

/** Public: submit a review. Always stored as pending + unpublished. */
export const POST = safe(async (req: Request) => {
  const rl = rateLimit(`review:${clientIp(req)}`, 3, 30 * 60_000);
  if (!rl.ok) return fail("Too many submissions. Please try again later.", 429);
  const parsed = await parseBody(req, testimonialSchema);
  if (!parsed.ok) return parsed.error;
  const { website, ...d } = parsed.data;
  if (website) return json({ success: true }, 201);
  await connectDB();
  await Testimonial.create({ ...d, status: "pending", isPublished: false, isFeatured: false });
  return json({ success: true }, 201);
});

export const GET = safe(async (req: Request) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  await connectDB();
  const status = new URL(req.url).searchParams.get("status") || "";
  const filter: Record<string, unknown> = ["pending", "approved", "rejected"].includes(status) ? { status } : {};
  const items = await Testimonial.find(filter).sort({ createdAt: -1 }).limit(200).lean();
  return json({ items });
});
