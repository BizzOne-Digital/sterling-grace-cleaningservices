import { NextResponse } from "next/server";
import { createSession, verifyCredentials } from "@/lib/auth";
import { fail, parseBody, safe } from "@/lib/api";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { isSameOrigin, sessionCookie } from "@/lib/session";
import { loginSchema } from "@/lib/validation";

export const runtime = "nodejs";

export const POST = safe(async (req: Request) => {
  if (!isSameOrigin(req)) return fail("Invalid request origin", 403);
  const ip = clientIp(req);
  const rl = rateLimit(`login:${ip}`, 5, 15 * 60_000);
  if (!rl.ok) return fail("Too many login attempts. Please try again in 15 minutes.", 429);
  const parsed = await parseBody(req, loginSchema);
  if (!parsed.ok) return fail("Invalid email or password", 401);
  const admin = await verifyCredentials(parsed.data.email, parsed.data.password);
  if (!admin) return fail("Invalid email or password", 401);
  const token = await createSession(String(admin._id));
  const res = NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(sessionCookie(token));
  return res;
});
