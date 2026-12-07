import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { fail, json, parseBody, safe } from "@/lib/api";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validation";
import { escapeRegex } from "@/lib/utils";
import { ContactInquiry } from "@/models";

export const runtime = "nodejs";

export const POST = safe(async (req: Request) => {
  const rl = rateLimit(`contact:${clientIp(req)}`, 5, 10 * 60_000);
  if (!rl.ok) return fail("Too many messages. Please wait a few minutes or call us.", 429);
  const parsed = await parseBody(req, contactSchema);
  if (!parsed.ok) return parsed.error;
  const { website, ...d } = parsed.data;
  if (website) return json({ success: true }, 201);
  await connectDB();
  const dup = await ContactInquiry.exists({ phone: d.phone, message: d.message, createdAt: { $gt: new Date(Date.now() - 10 * 60_000) } });
  if (!dup) await ContactInquiry.create(d);
  return json({ success: true }, 201);
});

export const GET = safe(async (req: Request) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  await connectDB();
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").slice(0, 100);
  const status = url.searchParams.get("status") || "";
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const limit = 20;
  const filter: Record<string, unknown> = {};
  if (["unread", "read", "resolved"].includes(status)) filter.status = status;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ fullName: rx }, { phone: rx }, { email: rx }, { subject: rx }, { message: rx }];
  }
  const [items, total] = await Promise.all([
    ContactInquiry.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    ContactInquiry.countDocuments(filter),
  ]);
  return json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});
