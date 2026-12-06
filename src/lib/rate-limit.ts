/**
 * Jednostavan rate limit u memoriji (sliding window po ključu, npr. IP).
 * Radi samo unutar jednog server procesa — u produkciji (Vercel, više instanci)
 * prebaciti na Upstash Redis (@upstash/ratelimit).
 */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false as const, retryAfterMs: windowMs - (now - hits[0]) };
  }
  hits.push(now);
  buckets.set(key, hits);
  // povremeno čišćenje da mapa ne raste beskonačno
  if (buckets.size > 5000)
    for (const [k, v] of buckets) if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
  return { ok: true as const, remaining: limit - hits.length };
}

export async function clientIp() {
  const { headers } = await import("next/headers");
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}
