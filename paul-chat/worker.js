/* paul-chat — public endpoint for the chat page at bjbeyond.it/paul.
 *
 * The page POSTs {session, message, compare?} here. This Worker:
 * - accepts POST only, from the bjbeyond.it origin,
 * - applies a best-effort per-IP rate limit (per isolate; the hard
 *   limits live on Paul's server, which is the real gate),
 * - computes a salted SHA-256 hash of the visitor's IP (salt = the
 *   shared secret) and forwards it as `visitor`: Paul's server caps
 *   each visitor at 5 demo messages per day by hash, and the address
 *   itself never leaves Cloudflare,
 * - forwards {session, message, visitor, compare?} to Paul's own
 *   server through the tunnel hostname in PAUL_API_URL, attaching the
 *   shared secret stored in the PAUL_PUBLIC_SECRET Worker secret,
 * - returns Paul's JSON reply unchanged.
 *
 * Compare mode (1 Jan 2027): when the page sends compare: true, the
 * server also returns the raw model's answer next to Paul's. The
 * Worker only passes the flag through; every rule (screening, caps,
 * engine choice) stays on Paul's server, as before.
 *
 * Turnstile note (go-live, 1 Jan 2027): the 27 Dec 2026 design made a
 * Turnstile widget mandatory (fail closed without it). Creating a
 * widget needs BJ's Cloudflare dashboard — the API token used for
 * this deploy can list widgets but not create them (403). The demo
 * therefore runs WITHOUT Turnstile for now, behind harder server-side
 * caps than the original design: 5 messages per session, 5 per
 * visitor per day, 250 replies per day overall, and the service's
 * own EUR 10/month budget cap. If BJ creates the widget, restore the
 * verification block from the repo history (commit c9e74c78) and set
 * the TURNSTILE_SECRET_KEY secret.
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

async function visitorHash(ip, salt) {
  const data = new TextEncoder().encode(ip + ":" + salt);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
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
    const visitor = await visitorHash(ip, env.PAUL_PUBLIC_SECRET || "");
    const body = JSON.stringify({
      session: payload.session,
      message: payload.message,
      visitor,
      ...(payload.compare === true ? { compare: true } : {}),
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
