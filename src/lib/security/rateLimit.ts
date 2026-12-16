import { RateLimiterMemory } from "rate-limiter-flexible";
import { env } from "./env";
import { RateLimitError } from "./errors";

const apiLimiter = new RateLimiterMemory({
  points: env.RATE_LIMIT_PER_MINUTE,
  duration: 60,
});

/**
 * Enforces per-key (e.g. IP or account+IP) rate limiting and returns
 * standard RateLimit-* headers. Throws RateLimitError when exceeded.
 */
export async function checkRateLimit(key: string): Promise<{
  limit: number;
  remaining: number;
}> {
  try {
    const res = await apiLimiter.consume(key, 1);
    return {
      limit: env.RATE_LIMIT_PER_MINUTE,
      remaining: res.remainingPoints,
    };
  } catch (err) {
    const msBeforeNext =
      typeof err === "object" && err !== null && "msBeforeNext" in err
        ? Number((err as { msBeforeNext: number }).msBeforeNext)
        : 60_000;
    const retryAfter = Math.max(1, Math.ceil(msBeforeNext / 1000));
    throw new RateLimitError(
      "Too many requests. Please try again later.",
      retryAfter,
    );
  }
}
