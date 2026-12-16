import "server-only";

/**
 * Best-effort burst limiter (per server instance). Monthly quotas are enforced in the database;
 * this only stops rapid-fire abuse. Swap for a shared store (e.g. Upstash) if abuse appears.
 */
const buckets = new Map<string, { tokens: number; updated: number }>();

export function allow(key: string, perMinute: number) {
  const now = Date.now();
  const b = buckets.get(key) ?? { tokens: perMinute, updated: now };
  b.tokens = Math.min(perMinute, b.tokens + ((now - b.updated) / 60_000) * perMinute);
  b.updated = now;
  if (b.tokens < 1) {
    buckets.set(key, b);
    return false;
  }
  b.tokens -= 1;
  buckets.set(key, b);
  if (buckets.size > 10_000) buckets.clear();
  return true;
}

export function tooMany() {
  return Response.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
}
