import { NextResponse } from "next/server";
import { destroySession } from "@/lib/auth";
import { safe } from "@/lib/api";
import { SESSION_COOKIE, isSameOrigin, readCookie, sessionCookie } from "@/lib/session";

export const runtime = "nodejs";

export const POST = safe(async (req: Request) => {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  await destroySession(readCookie(req, SESSION_COOKIE)).catch(() => undefined);
  const res = NextResponse.json({ success: true });
  res.cookies.set(sessionCookie("", 0));
  return res;
});
