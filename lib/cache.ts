import crypto from "crypto";
import { redis } from "@/lib/redis";

const CACHE_PREFIX = "ghostspace:v3";

function hashUserId(userId: string): string {
  return crypto.createHash("sha256").update(userId).digest("hex").slice(0, 24);
}

export function buildUserCacheKey(userId: string, scope: string): string {
  return `${CACHE_PREFIX}:${hashUserId(userId)}:${scope}`;
}

export async function getCached<T>(
  userId: string,
  scope: string
): Promise<T | null> {
  if (!redis) return null;
  try {
    const key = buildUserCacheKey(userId, scope);
    const cached = await redis.get<T>(key);
    return cached ?? null;
  } catch (error) {
    console.error(`[cache] Failed to read ${scope}:`, error);
    return null;
  }
}

export async function setCached<T>(
  userId: string,
  scope: string,
  value: T,
  ttlSeconds: number
): Promise<void> {
  if (!redis) return;
  try {
    const key = buildUserCacheKey(userId, scope);
    await redis.set(key, value, { ex: ttlSeconds });
  } catch (error) {
    console.error(`[cache] Failed to write ${scope}:`, error);
  }
}

export async function invalidateUserCache(
  userId: string,
  scopes: string[]
): Promise<void> {
  if (!redis || scopes.length === 0) return;
  try {
    const keys = scopes.map((scope) => buildUserCacheKey(userId, scope));
    await redis.del(...keys);
  } catch (error) {
    console.error(`[cache] Failed to invalidate cache:`, error);
  }
}

// In-memory fallback limiter for local dev without Redis
const localRateLimits = new Map<string, { count: number; resetAt: number }>();

export async function checkRateLimit(
  userId: string,
  bucket: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number; resetInSeconds: number }> {
  const key = buildUserCacheKey(userId, `ratelimit:${bucket}`);

  if (redis) {
    try {
      const count = await redis.incr(key);
      if (count === 1) {
        await redis.expire(key, windowSeconds);
      }
      const ttl = await redis.ttl(key);
      return {
        allowed: count <= limit,
        remaining: Math.max(0, limit - count),
        resetInSeconds: ttl > 0 ? ttl : windowSeconds,
      };
    } catch (error) {
      console.error("[ratelimit] Redis error, falling back to allow:", error);
      return { allowed: true, remaining: limit, resetInSeconds: windowSeconds };
    }
  }

  const now = Date.now();
  const entry = localRateLimits.get(key);
  if (!entry || entry.resetAt <= now) {
    localRateLimits.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return {
      allowed: true,
      remaining: limit - 1,
      resetInSeconds: windowSeconds,
    };
  }

  entry.count += 1;
  return {
    allowed: entry.count <= limit,
    remaining: Math.max(0, limit - entry.count),
    resetInSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
  };
}
