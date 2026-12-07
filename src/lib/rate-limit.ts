// Fixed-window, per-instance rate limiter. On Vercel each instance keeps its own
// window, which is enough to blunt form spam and brute-force attempts. For strict
// global limits, swap the store for Redis/Upstash without changing callers.
type Entry = { count: number; reset: number };
const store = new Map<string, Entry>();

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()) {
  if (store.size > 5000) for (const [k, v] of store) if (v.reset < now) store.delete(k);
  const e = store.get(key);
  if (!e || e.reset < now) {
    store.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }
  e.count++;
  return { ok: e.count <= limit, remaining: Math.max(0, limit - e.count), retryAfter: Math.ceil((e.reset - now) / 1000) };
}

export function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] || req.headers.get("x-real-ip") || "unknown").trim();
}

export function resetRateLimits() {
  store.clear();
}
