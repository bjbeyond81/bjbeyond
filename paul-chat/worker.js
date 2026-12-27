/* paul-chat — public endpoint for the chat page at bjbeyond.it/paul.
 *
 * The page POSTs {session, message, turnstileToken} here. This Worker:
 * - accepts POST only, from the bjbeyond.it origin,
 * - verifies the Cloudflare Turnstile token with the
 *   TURNSTILE_SECRET_KEY Worker secret BEFORE anything is forwarded
 *   (security review, 27 Dec 2026: per-IP rate limiting alone is not
 *   enough; without Turnstile the daily cap would be burned by bots
 *   in under a minute). If the secret is not configured, the Worker
 *   fails closed and forwards nothing,
 * - applies a best-effort per-IP rate limit (per isolate; the hard
 *   limits live on Paul's server, which is the real gate),
 * - forwards {session, message} (token stripped) to Paul's own
 *   server through the tunnel hostname in PAUL_API_URL, attaching
 *   the shared secret stored in the PAUL_PUBLIC_SECRET Worker secret,
 * - returns Paul's JSON reply unchanged.
 *
 * Deploy (from this directory, with BJ's Cloudflare token):
 *   wrangler secret put PAUL_PUBLIC_SECRET   (same value as
 *     PAUL_PUBLIC_SECRET in /etc/paul-public/paul-public.env on the server)
 *   wrangler secret put TURNSTILE_SECRET_KEY (from the Turnstile
 *     widget created in BJ's Cloudflare dashboard for bjbeyond.it)
 *   wrangler deploy
 * PAUL_API_URL is a plain var in wrangler.toml.
 */

const WINDOWS = [
  { limit: 10, ms: 60 * 1000 },        // 10 requests / minute / IP
  { limit: 60, ms: 60 * 60 * 1000 },   // 60 requests / hour / IP
];
const hits = new Map(); // ip -> [timestamps]

function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < WINDOWS[1].ms);
  for (const w of WINDOWS) {
    if (arr.filter((t) => now - t < w.ms).length >= w.limit) {
      hits.set(ip, arr);
      return true;
    }
  }
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear(); // crude memory guard
  return false;
}

function corsHeaders(origin) {
  const allowed = origin === "https://bjbeyond.it" ? origin : "https://bjbeyond.it";
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}

function json(obj, status, origin) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(origin) },
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== "POST") {
      return json({ error: "method_not_allowed" }, 405, origin);
    }
    if (origin && origin !== "https://bjbeyond.it") {
      return json({ error: "origin_not_allowed" }, 403, origin);
    }
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (rateLimited(ip)) {
      return json(
        { reply: "Too many messages in a short time. Please wait a little and try again." },
        429, origin);
    }
    const raw = await request.text();
    if (raw.length > 20000) {
      return json({ error: "too_large" }, 413, origin);
    }
    let payload;
    try {
      payload = JSON.parse(raw);
    } catch (e) {
      return json({ error: "bad_json" }, 400, origin);
    }
    // Turnstile first, fail closed: no secret configured, no service.
    if (!env.TURNSTILE_SECRET_KEY) {
      return json(
        { reply: "This chat is not active yet." },
        503, origin);
    }
    const token = payload.turnstileToken;
    if (!token || typeof token !== "string") {
      return json(
        { reply: "Please complete the verification check and try again." },
        403, origin);
    }
    const verifyBody = new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: token,
      remoteip: ip,
    });
    let verified = false;
    try {
      const v = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        { method: "POST", body: verifyBody });
      const vj = await v.json();
      verified = vj.success === true;
    } catch (e) {
      verified = false;
    }
    if (!verified) {
      return json(
        { reply: "Verification failed. Please try again." },
        403, origin);
    }
    const body = JSON.stringify({
      session: payload.session,
      message: payload.message,
    });
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 75000);
    try {
      const upstream = await fetch(env.PAUL_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Paul-Secret": env.PAUL_PUBLIC_SECRET,
        },
        body,
        signal: ctrl.signal,
      });
      const text = await upstream.text();
      return new Response(text, {
        status: upstream.status,
        headers: { "Content-Type": "application/json", ...corsHeaders(origin) },
      });
    } catch (e) {
      return json(
        { reply: "Paul could not answer just now. Please try again in a moment." },
        502, origin);
    } finally {
      clearTimeout(timer);
    }
  },
};
