import { HttpException, HttpStatus } from '@nestjs/common';

const buckets = new Map<string, number[]>();

/**
 * In-memory fixed-window rate limiter for unauthenticated public endpoints.
 * Suitable for a single instance; replace with a shared Redis store when the
 * API is horizontally scaled.
 */
export function enforceRateLimit(key: string, limit: number, windowMs: number): void {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);

  if (hits.length >= limit) {
    const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - hits[0])) / 1000));
    buckets.set(key, hits);
    throw new HttpException(
      {
        message: 'Too many requests. Please wait a few minutes and try again.',
        retryAfterSeconds,
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }

  hits.push(now);
  buckets.set(key, hits);

  if (buckets.size > 5000) {
    for (const [bucketKey, timestamps] of buckets) {
      const last = timestamps[timestamps.length - 1] ?? 0;
      if (now - last > windowMs) buckets.delete(bucketKey);
    }
  }
}

/** Strip angle brackets and control characters from free-text input. */
export function sanitizeText(value: string, maxLength: number): string {
  return value
    .replace(/[<>]/g, '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}
