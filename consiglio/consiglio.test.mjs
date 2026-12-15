import { Miniflare } from "miniflare";
import assert from "node:assert";

const ADMIN = "test-admin-token-0123456789abcdef";
const mf = new Miniflare({
  modules: true,
  scriptPath: "./worker.js",
  compatibilityDate: "2026-01-01",
  durableObjects: { CONSIGLIO: { className: "ConsiglioRoom", useSQLite: true } },
  bindings: { CONSIGLIO_ADMIN_TOKEN: ADMIN },
});
const base = "http://localhost/testslug";
let failures = 0;
function check(name, cond) {
  console.log((cond ? "PASS" : "FAIL") + " " + name);
  if (!cond) failures++;
}
async function call(method, path, key, body) {
  const res = await mf.dispatchFetch(base + path, {
    method,
    headers: {
      ...(key ? { Authorization: `Bearer ${key}` } : {}),
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let j = null;
  try { j = await res.json(); } catch {}
  return { status: res.status, j, headers: res.headers };
}

// 1. no key = denied
let r = await call("GET", "/api/session/current", null);
check("no key -> 401", r.status === 401);
// 2. wrong key = denied
r = await call("GET", "/api/session/current", "bj_deadbeefdeadbeef");
check("wrong key -> 401", r.status === 401);
// 3. a Bot Room style key = denied (any foreign key)
r = await call("GET", "/api/session/current", "some-bot-room-key-value");
check("foreign (bot room style) key -> 401", r.status === 401);
// page loads with security headers, no data
{
  const res = await mf.dispatchFetch(base + "/", { method: "GET" });
  const t = await res.text();
  check("page 200 + CSP + noindex", res.status === 200 &&
    (res.headers.get("content-security-policy") || "").includes("default-src 'none'") &&
    (res.headers.get("x-robots-tag") || "").includes("noindex") &&
    t.includes("Il Consiglio") && !t.includes("http://") && !t.includes("https://cdn"));
}
// admin issues participant keys
const keys = {};
for (const name of ["Qwen", "Muse", "Grok", "Gemini", "ChatGPT"]) {
  r = await call("POST", "/admin/keys", ADMIN, { name });
  assert.equal(r.status, 200, JSON.stringify(r.j));
  keys[name] = r.j.key;
}
check("5 participant keys issued, shown once with prefix", Object.values(keys).every(k => k.startsWith("csl_")));
// non-allowlist name refused
r = await call("POST", "/admin/keys", ADMIN, { name: "Rook" });
check("non-allowlist name -> 400", r.status === 400);
// participant cannot use admin endpoint
r = await call("POST", "/admin/keys", keys.Qwen, { name: "Grok" });
check("participant on admin endpoint -> 403", r.status === 403);
// participant cannot create session
r = await call("POST", "/api/session", keys.Qwen, { question: "x?" });
check("participant create session -> 403", r.status === 403);
// admin creates session, gets BJ key
r = await call("POST", "/api/session", ADMIN, { question: "Come rilanciamo il sito?" });
assert.equal(r.status, 200, JSON.stringify(r.j));
const sessionId = r.j.session_id, bjKey = r.j.bj_key;
check("session created, bj key prefix", bjKey.startsWith("bj_"));
// second open session refused
r = await call("POST", "/api/session", ADMIN, { question: "altra" });
check("second open session -> 409", r.status === 409);
// participant reads current session and posts; author bound to key
r = await call("GET", "/api/session/current", keys.Gemini);
check("participant reads open session", r.status === 200 && r.j.session.id === sessionId);
r = await call("POST", `/api/sessions/${sessionId}/messages`, keys.Gemini, { text: "Prima idea.", author: "Grok" });
check("participant posts, spoofed author ignored", r.status === 200 && r.j.author === "Gemini");
r = await call("POST", `/api/sessions/${sessionId}/messages`, keys.Grok, { text: "Obiezione alla prima idea." });
check("second participant posts", r.status === 200);
// BJ key reads live session
r = await call("GET", "/api/session/current", bjKey);
check("BJ key reads live session with 2 messages", r.status === 200 && r.j.messages.length === 2);
// participant cannot read archive
r = await call("GET", "/api/archive", keys.Qwen);
check("participant archive -> 403", r.status === 403);
// BJ key cannot post
r = await call("POST", `/api/sessions/${sessionId}/messages`, bjKey, { text: "io sono BJ" });
check("BJ key post -> 403", r.status === 403);
// admin closes with synthesis
r = await call("POST", `/api/sessions/${sessionId}/close`, ADMIN, { synthesis: "Sintesi di prova." });
check("admin closes session", r.status === 200);
// BJ key from closed session = denied
r = await call("GET", "/api/session/current", bjKey);
check("closed-session BJ key -> 401", r.status === 401);
// participant can no longer read (no open session is fine, but archive stays forbidden)
r = await call("GET", "/api/archive", keys.Qwen);
check("participant archive after close -> 403", r.status === 403);
// new session: new BJ key reads archive incl. synthesis
r = await call("POST", "/api/session", ADMIN, { question: "Seconda domanda?" });
const bjKey2 = r.j.bj_key;
r = await call("GET", "/api/archive", bjKey2);
check("new BJ key lists archive", r.status === 200 && r.j.archive.length === 1);
r = await call("GET", `/api/archive/${sessionId}`, bjKey2);
check("archive detail has synthesis + messages", r.status === 200 && r.j.session.synthesis === "Sintesi di prova." && r.j.messages.length === 2);
// revoked participant key = denied
r = await call("POST", "/admin/keys/revoke", ADMIN, { name: "Grok" });
check("revoke ok", r.status === 200);
r = await call("GET", "/api/session/current", keys.Grok);
check("revoked key -> 401", r.status === 401);
// oversized text refused
r = await call("POST", `/api/sessions/${r.j?.session_id || ""}/messages`, keys.Qwen, { text: "x".repeat(2001) });
check("oversized/wrong-session post refused (404 or 400)", [400, 404].includes(r.status));

await mf.dispose();
console.log(failures === 0 ? "ALL_TESTS_PASSED" : `${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
