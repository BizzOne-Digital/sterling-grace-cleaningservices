import crypto from "node:crypto";

export const SESSION_COOKIE = "sg_session";
export const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

export function newSessionToken() {
  return crypto.randomBytes(32).toString("base64url");
}

/** Only the HMAC of the token is stored, so a database leak cannot be replayed. */
export function hashToken(token: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must be set (32+ characters)");
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
}

export function readCookie(req: Request, name: string) {
  const header = req.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export function sessionCookie(token: string, maxAgeMs = SESSION_TTL_MS) {
  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: Math.floor(maxAgeMs / 1000),
  };
}

/**
 * CSRF defence for authenticated mutations: SameSite=strict cookies plus an
 * Origin/Referer check against the request host.
 */
export function isSameOrigin(req: Request) {
  const origin = req.headers.get("origin") || req.headers.get("referer");
  if (!origin) return false;
  try {
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
