export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

interface BucketEntry {
  timestamps: number[];
}

const globalForRateLimit = globalThis as unknown as {
  __swiggyRateLimitBuckets?: Map<string, BucketEntry>;
};

const buckets =
  globalForRateLimit.__swiggyRateLimitBuckets ??
  new Map<string, BucketEntry>();

if (!globalForRateLimit.__swiggyRateLimitBuckets) {
  globalForRateLimit.__swiggyRateLimitBuckets = buckets;
}

function pruneOldBuckets(nowMs: number, maxWindowMs: number): void {
  if (buckets.size < 500) return;
  for (const [key, entry] of buckets.entries()) {
    const active = entry.timestamps.filter((ts) => nowMs - ts < maxWindowMs);
    if (active.length === 0) {
      buckets.delete(key);
    } else {
      entry.timestamps = active;
    }
  }
}

/**
 * Sliding-window in-memory rate limiter keyed by route + client IP.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs = 60_000
): RateLimitResult {
  const nowMs = Date.now();
  pruneOldBuckets(nowMs, windowMs);

  const entry = buckets.get(key) ?? { timestamps: [] };
  const windowStart = nowMs - windowMs;
  const recent = entry.timestamps.filter((ts) => ts > windowStart);

  if (recent.length >= limit) {
    const oldestInWindow = recent[0] ?? nowMs;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestInWindow + windowMs - nowMs) / 1000)
    );
    entry.timestamps = recent;
    buckets.set(key, entry);
    return {
      allowed: false,
      limit,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recent.push(nowMs);
  entry.timestamps = recent;
  buckets.set(key, entry);

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - recent.length),
    retryAfterSeconds: 0,
  };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "127.0.0.1";
}
