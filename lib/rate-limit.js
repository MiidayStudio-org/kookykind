const memoryBuckets = new Map();

/**
 * Sliding-window rate limiter. Uses Upstash Redis REST API when configured,
 * otherwise falls back to an in-memory per-instance bucket.
 */
export async function checkRateLimit(key, limit = 20, windowMs = 60_000) {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (redisUrl && redisToken && !redisUrl.includes("placeholder")) {
    try {
      const windowSec = Math.ceil(windowMs / 1000);
      const res = await fetch(`${redisUrl}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redisToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", `rl:${key}`],
          ["EXPIRE", `rl:${key}`, windowSec, "NX"],
        ]),
      });

      if (res.ok) {
        const data = await res.json();
        const count = Number(data?.[0]?.result ?? 1);
        return { allowed: count <= limit, remaining: Math.max(0, limit - count) };
      }
    } catch {
      // Fall through to memory bucket
    }
  }

  const now = Date.now();
  const bucket = memoryBuckets.get(key) || { count: 0, resetAt: now + windowMs };

  if (now > bucket.resetAt) {
    bucket.count = 1;
    bucket.resetAt = now + windowMs;
  } else {
    bucket.count += 1;
  }

  memoryBuckets.set(key, bucket);
  return {
    allowed: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
  };
}

export function getClientIp(request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}
