import { getClientIp, jsonResponse } from './http.ts';
import type { Env } from './types.ts';

export async function checkRateLimit(
  request: Request,
  env: Env,
  bucket: string,
  maxRequests: number,
  windowMs: number
): Promise<Response | null> {
  const ip = getClientIp(request);
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const expiredBefore = now - windowMs;

  try {
    const row = await env.DB.prepare(
      `INSERT INTO rate_limits (bucket_key, window_start, request_count)
       VALUES (?, ?, 1)
       ON CONFLICT(bucket_key) DO UPDATE SET
         request_count = CASE
           WHEN rate_limits.window_start <= ? THEN 1
           ELSE rate_limits.request_count + 1
         END,
         window_start = CASE
           WHEN rate_limits.window_start <= ? THEN excluded.window_start
           ELSE rate_limits.window_start
         END
       RETURNING request_count`
    )
      .bind(key, now, expiredBefore, expiredBefore)
      .first<{ request_count: number }>();

    if (row && Number(row.request_count) > maxRequests) {
      return jsonResponse(
        {
          ok: false,
          code: 'RATE_LIMITED',
          error: 'Too many requests. Please wait a few minutes and try again.',
        },
        429
      );
    }
  } catch {
    // Do not break user requests if rate_limits table hits free-tier transient errors;
    // primary submission deduplication and Cloudflare edge protections still apply.
  }

  return null;
}
