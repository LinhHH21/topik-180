/**
 * Best-effort abuse protection for API routes that call paid or third-party services.
 *
 * - Same-origin check: browsers always send `Sec-Fetch-Site` (modern) or `Origin` (POST) on
 *   cross-origin requests, so a third-party page cannot spend our Gemini/TTS quota through a
 *   visitor's browser. Non-browser clients that send neither header are let through here and
 *   are only bounded by the rate limit (they can forge any header anyway).
 * - Rate limit: in-memory sliding window per client IP. It lives in one serverless instance, so
 *   it is a speed bump, not a guarantee — pair it with Vercel Firewall rate-limit rules and a
 *   Google Cloud budget/quota cap on the Gemini key.
 */

type Window = { limit: number; windowMs: number };

const MAX_TRACKED_KEYS = 5000;
const hits = new Map<string, number[]>();

function noStoreJson(body: unknown, status: number, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export function clientIp(req: Request): string {
  const real = req.headers.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || "unknown";
}

/** True when the request comes from this app's own pages (or a non-browser client). */
export function isSameOrigin(req: Request, { allowDirect = false } = {}): boolean {
  const site = req.headers.get("sec-fetch-site");
  if (site) return site === "same-origin" || (allowDirect && site === "none");
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return Boolean(host) && new URL(origin).host === host;
  } catch {
    return false;
  }
}

function prune(now: number, maxWindowMs: number) {
  for (const [key, stamps] of hits) {
    if (!stamps.length || now - stamps[stamps.length - 1] > maxWindowMs) hits.delete(key);
  }
  // Still too many distinct clients: drop the oldest-inserted keys.
  for (const key of hits.keys()) {
    if (hits.size <= MAX_TRACKED_KEYS) break;
    hits.delete(key);
  }
}

/**
 * Sliding-window log limiter. Returns seconds to wait when any window is exceeded, else 0.
 * Only successful (allowed) hits are recorded.
 */
export function rateLimit(key: string, windows: Window[], now = Date.now()): number {
  const longest = Math.max(...windows.map((w) => w.windowMs));
  const stamps = (hits.get(key) ?? []).filter((t) => now - t < longest);
  let retryAfterMs = 0;
  for (const { limit, windowMs } of windows) {
    const inWindow = stamps.filter((t) => now - t < windowMs);
    if (inWindow.length >= limit) {
      retryAfterMs = Math.max(retryAfterMs, inWindow[inWindow.length - limit] + windowMs - now);
    }
  }
  if (retryAfterMs > 0) {
    hits.set(key, stamps);
    return Math.max(1, Math.ceil(retryAfterMs / 1000));
  }
  stamps.push(now);
  hits.delete(key); // re-insert so Map order approximates recency
  hits.set(key, stamps);
  if (hits.size > MAX_TRACKED_KEYS) prune(now, longest);
  return 0;
}

export function guardApiRequest(
  req: Request,
  options: { name: string; windows: Window[]; allowDirect?: boolean },
): Response | null {
  if (!isSameOrigin(req, { allowDirect: options.allowDirect })) {
    return noStoreJson({ error: "Yêu cầu bị từ chối: chỉ chấp nhận từ ứng dụng TOPIK 180." }, 403);
  }
  const wait = rateLimit(options.name + ":" + clientIp(req), options.windows);
  if (wait) {
    return noStoreJson(
      { error: `Bạn gửi yêu cầu quá nhanh. Vui lòng thử lại sau ${wait} giây.` },
      429,
      { "Retry-After": String(wait) },
    );
  }
  return null;
}

/** Reads a JSON body without buffering more than `maxBytes` (413 when larger, 400 when not JSON). */
export async function readJsonBody(
  req: Request,
  maxBytes: number,
): Promise<{ ok: true; data: unknown } | { ok: false; response: Response }> {
  const tooLarge = () => ({
    ok: false as const,
    response: noStoreJson({ error: "Dữ liệu gửi lên quá lớn." }, 413),
  });
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) return tooLarge();
  if (!req.body) return { ok: false, response: noStoreJson({ error: "Thiếu dữ liệu." }, 400) };

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel().catch(() => undefined);
      return tooLarge();
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return { ok: true, data: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    return { ok: false, response: noStoreJson({ error: "Dữ liệu không hợp lệ." }, 400) };
  }
}
