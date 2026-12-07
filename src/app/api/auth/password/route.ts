import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSession, hashPassword, requireAdmin } from "@/lib/auth";
import { fail, parseBody, safe } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { sessionCookie } from "@/lib/session";
import { passwordChangeSchema } from "@/lib/validation";
import { Admin, Session } from "@/models";

export const runtime = "nodejs";

export const POST = safe(async (req: Request) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  if (!rateLimit(`pw:${admin.id}`, 5, 15 * 60_000).ok) return fail("Too many attempts. Try again later.", 429);
  const parsed = await parseBody(req, passwordChangeSchema);
  if (!parsed.ok) return parsed.error;
  const doc = await Admin.findById(admin.id).select("+passwordHash");
  if (!doc || !(await bcrypt.compare(parsed.data.currentPassword, doc.passwordHash))) {
    return fail("Please check the highlighted fields", 422, { fields: { currentPassword: "Current password is incorrect" } });
  }
  doc.passwordHash = await hashPassword(parsed.data.newPassword);
  await doc.save();
  // Sign out every other session, then issue a fresh one for this browser.
  await Session.deleteMany({ adminId: doc._id });
  const token = await createSession(String(doc._id));
  const res = NextResponse.json({ success: true });
  res.cookies.set(sessionCookie(token));
  return res;
});
