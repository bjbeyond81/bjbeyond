/* paul-chat — public endpoint for the chat page at bjbeyond.it/paul.
 *
 * The page POSTs {session, message} here. This Worker:
 * - accepts POST only, from the bjbeyond.it origin,
 * - applies a best-effort per-IP rate limit (per isolate; the hard
 *   limits live on Paul's server, which is the real gate),
 * - forwards the body to Paul's own server through the tunnel
 *   hostname in PAUL_API_URL, attaching the shared secret stored in
 *   the PAUL_PUBLIC_SECRET Worker secret,
 * - returns Paul's JSON reply unchanged.
 *
 * Deploy (from this directory, with BJ's Cloudflare token):
 *   wrangler secret put PAUL_PUBLIC_SECRET   (same value as
 *     /etc/agente/paul-public.env on the server)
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
    const body = await request.text();
    if (body.length > 20000) {
      return json({ error: "too_large" }, 413, origin);
    }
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
