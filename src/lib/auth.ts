import "server-only";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Admin, Session } from "@/models";
import { SESSION_COOKIE, SESSION_TTL_MS, hashToken, isSameOrigin, newSessionToken, readCookie } from "@/lib/session";

let DUMMY_HASH: string | undefined;

export type AdminUser = { id: string; name: string; email: string; role: string };

async function adminFromToken(token: string | null | undefined): Promise<AdminUser | null> {
  if (!token || token.length > 100) return null;
  await connectDB();
  const session = await Session.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } }).lean();
  if (!session) return null;
  const admin = await Admin.findById(session.adminId).lean();
  if (!admin) return null;
  return { id: String(admin._id), name: admin.name, email: admin.email, role: admin.role };
}

/** For Server Components / layouts. */
export async function getCurrentAdmin() {
  const store = await cookies();
  try {
    return await adminFromToken(store.get(SESSION_COOKIE)?.value);
  } catch {
    return null;
  }
}

export async function requireAdminPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/**
 * For Route Handlers. Returns the admin, or a NextResponse to return directly.
 * Mutating methods also require a same-origin request (CSRF protection).
 */
export async function requireAdmin(req: Request): Promise<AdminUser | NextResponse> {
  const token = readCookie(req, SESSION_COOKIE);
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (req.method !== "GET" && req.method !== "HEAD" && !isSameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const admin = await adminFromToken(token).catch(() => null);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return admin;
}

export async function verifyCredentials(email: string, password: string) {
  await connectDB();
  const admin = await Admin.findOne({ email }).select("+passwordHash");
  // Compare against a dummy hash when the user is missing to keep timing uniform.
  const hash = admin?.passwordHash ?? (DUMMY_HASH ??= bcrypt.hashSync("timing-equaliser", 12));
  const ok = await bcrypt.compare(password, hash);
  return ok && admin ? admin : null;
}

export async function createSession(adminId: string) {
  const token = newSessionToken();
  await Session.create({ tokenHash: hashToken(token), adminId, expiresAt: new Date(Date.now() + SESSION_TTL_MS) });
  return token;
}

export async function destroySession(token: string | null) {
  if (!token) return;
  await connectDB();
  await Session.deleteOne({ tokenHash: hashToken(token) });
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 12);
