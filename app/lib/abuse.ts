// Shared abuse-protection helpers for public, unauthenticated form endpoints
// (newsletter signup, contact form). Two cheap layers that together stop the
// overwhelming majority of bot/spam traffic without a KV store or CAPTCHA:
//
//  1. Honeypot — a hidden field real users never fill but auto-filling bots do.
//  2. Per-IP cooldown — best-effort throttle via the Oxygen cache (regional and
//     evictable, so it fails open, which is acceptable for these forms).

// Name of the hidden honeypot field the forms render.
export const HONEYPOT_FIELD = 'company';

/** True when the honeypot field has a value — i.e. the submitter is a bot. */
export function isHoneypotFilled(formData: FormData): boolean {
  return String(formData.get(HONEYPOT_FIELD) || '').trim() !== '';
}

/** Best-effort client IP from the edge/proxy headers Oxygen forwards. */
export function getClientIp(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return (
    request.headers.get('oxygen-buyer-ip') ||
    request.headers.get('cf-connecting-ip') ||
    null
  );
}

/**
 * Returns true if this IP has submitted to `bucket` within `windowSeconds`, and
 * otherwise records the attempt. Best-effort: a missing IP or cache miss fails
 * open. `bucket` namespaces the counter so different forms don't share a limit.
 */
export async function isRateLimited(
  request: Request,
  {bucket, windowSeconds}: {bucket: string; windowSeconds: number},
): Promise<boolean> {
  const ip = getClientIp(request);
  if (!ip) return false;
  const cache = await caches.open('hydrogen');
  const key = new Request(
    `https://abuse.internal/${bucket}/${encodeURIComponent(ip)}`,
  );
  if (await cache.match(key)) return true;
  await cache.put(
    key,
    new Response('1', {headers: {'Cache-Control': `max-age=${windowSeconds}`}}),
  );
  return false;
}
