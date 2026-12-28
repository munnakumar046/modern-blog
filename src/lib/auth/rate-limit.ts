import "server-only";

/**
 * Minimal in-memory login rate limiter (best effort).
 *
 * It slows down password guessing against a single server instance. In a
 * multi-instance deployment, put a shared limiter (Redis, WAF, etc.) in front
 * of the login action as well.
 */

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

interface AttemptRecord {
  count: number;
  resetAt: number;
}

const attempts = new Map<string, AttemptRecord>();

function pruneExpired(now: number): void {
  if (attempts.size < 500) return;

  for (const [key, record] of attempts) {
    if (record.resetAt <= now) attempts.delete(key);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export function checkLoginRateLimit(
  key: string,
  now: number = Date.now(),
): RateLimitResult {
  const record = attempts.get(key);

  if (!record || record.resetAt <= now) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (record.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLogin(key: string, now: number = Date.now()): void {
  pruneExpired(now);

  const record = attempts.get(key);

  if (!record || record.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }

  record.count += 1;
}

export function clearLoginAttempts(key: string): void {
  attempts.delete(key);
}
