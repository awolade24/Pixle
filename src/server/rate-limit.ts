type WindowEntry = { count: number; resetAt: number };

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

export function createRateLimiter() {
  const entries = new Map<string, WindowEntry>();

  return {
    consume(
      key: string,
      limit: number,
      windowMs: number,
      now = Date.now(),
    ): RateLimitResult {
      for (const [entryKey, entry] of entries) {
        if (entry.resetAt <= now) entries.delete(entryKey);
      }

      const current = entries.get(key);
      if (!current || current.resetAt <= now) {
        entries.set(key, { count: 1, resetAt: now + windowMs });
        return { allowed: true, retryAfterSeconds: 0 };
      }
      if (current.count >= limit) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(
            1,
            Math.ceil((current.resetAt - now) / 1000),
          ),
        };
      }
      current.count += 1;
      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}

export function getRateLimitIdentity(request: Request) {
  const trustedAddress =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0];
  return trustedAddress?.trim() || "unknown";
}

export const checkoutRateLimiter = createRateLimiter();
