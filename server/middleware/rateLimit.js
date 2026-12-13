const buckets = new Map();

/**
 * Lightweight in-memory rate limiter middleware.
 * Sets standard Retry-After header and returns 429 when exceeded.
 */
export function createRateLimiter({ windowMs = 60_000, max = 100, message = 'Too many requests' } = {}) {
  return (req, res, next) => {
    if (process.env.NODE_ENV === 'test') return next();

    const key = `${req.ip}:${req.baseUrl}`;
    const now = Date.now();
    const entry = buckets.get(key);

    if (!entry || now > entry.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({ error: message, retryAfter });
    }

    return next();
  };
}
