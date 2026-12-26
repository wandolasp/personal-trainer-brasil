type RateEntry = { count: number; resetAt: number };

const attempts = new Map<string, RateEntry>();
const windowMs = 10 * 60 * 1000;
const maxRequests = 5;

export function getClientKey(request: Request) {
  if (process.env.TRUST_PROXY !== "true") return "local";
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "proxy";
}

export function isRateLimited(key: string) {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  current.count += 1;
  return current.count > maxRequests;
}
