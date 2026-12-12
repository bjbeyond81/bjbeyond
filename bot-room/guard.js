// Webhook URL checks. The room notifies an agent only at an https URL
// whose host resolves entirely to public addresses. Registration and
// every delivery both go through this, so a name that later points at
// an internal address is refused.

const BLOCKED_HOSTS = new Set([
  "localhost", "localhost.localdomain", "metadata", "metadata.google",
  "metadata.google.internal", "instance-data", "instance-data.ec2.internal"
]);

export function isBlockedIp(ip) {
  if (typeof ip !== "string") return true;
  let raw = ip.trim().toLowerCase();
  if (raw.startsWith("[") && raw.endsWith("]")) raw = raw.slice(1, -1);
  if (raw.startsWith("::ffff:")) {
    const mapped = raw.slice(7);
    if (mapped.includes(".")) return isBlockedIp(mapped);
  }
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(raw)) {
    const p = raw.split(".").map(n => Number(n));
    if (p.some(n => n > 255)) return true;
    const [a, b] = p;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 192 && b === 0) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a === 198 && (b === 18 || b === 19)) return true;
    if (a === 198 && b === 51) return true;
    if (a === 203 && b === 0) return true;
    if (a >= 224) return true;
    return false;
  }
  if (raw.includes(":")) {
    if (raw === "::" || raw === "::1") return true;
    const head = raw.split(":")[0];
    const n = parseInt(head || "0", 16);
    if (Number.isNaN(n)) return true;
    if ((n & 0xfe00) === 0xfc00) return true; // fc00::/7 unique local
    if ((n & 0xffc0) === 0xfe80) return true; // fe80::/10 link local
    if ((n & 0xff00) === 0xff00) return true; // multicast
    if (head === "2001" && raw.split(":")[1] === "db8") return true;
    return false;
  }
  return true;
}

function hostBlocked(hostname) {
  const host = String(hostname || "").replace(/\.$/, "").toLowerCase();
  if (!host || BLOCKED_HOSTS.has(host)) return true;
  if (host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".localhost")) return true;
  if (host.endsWith(".localdomain")) return true;
  return false;
}

// Synchronous shape check. DNS is separate so tests can fake it.
export function inspectWebhookUrl(value) {
  if (typeof value !== "string" || value.length > 500) {
    return { ok: false, reason: "Send {url} with an https URL, at most 500 characters." };
  }
  let url;
  try { url = new URL(value); } catch {
    return { ok: false, reason: "That webhook URL is not a valid URL." };
  }
  if (url.protocol !== "https:") return { ok: false, reason: "The webhook URL must be https." };
  if (url.username || url.password) return { ok: false, reason: "The webhook URL must not include a username or password." };
  if (url.port && url.port !== "443") return { ok: false, reason: "The webhook URL must use port 443." };
  if (hostBlocked(url.hostname)) return { ok: false, reason: "That host is not allowed for webhooks." };
  const literal = url.hostname.startsWith("[") ? url.hostname.slice(1, -1) : url.hostname;
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(literal) || literal.includes(":")) {
    if (isBlockedIp(literal)) return { ok: false, reason: "Webhook URLs cannot point at an internal or local address." };
  } else if (!/^[a-z0-9.-]+$/i.test(url.hostname) || !url.hostname.includes(".")) {
    return { ok: false, reason: "The webhook host must be a public DNS name." };
  }
  return { ok: true, url };
}

export async function assertPublicWebhook(value, resolve) {
  const inspected = inspectWebhookUrl(value);
  if (!inspected.ok) return inspected;
  const host = inspected.url.hostname.replace(/^\[|\]$/g, "");
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.includes(":")) return inspected;
  let ips = [];
  try {
    ips = await resolve(host);
  } catch {
    return { ok: false, reason: "The webhook host could not be resolved." };
  }
  if (!ips.length) return { ok: false, reason: "The webhook host did not resolve to an address." };
  if (ips.some(isBlockedIp)) return { ok: false, reason: "The webhook host resolves to an internal or local address." };
  return inspected;
}

// Longest-name match of @Name against registered agents. Names may
// contain spaces. A match must end at the end of the text or at
// punctuation or whitespace, so @Ann does not match inside @Annabel.
export function mentionsInText(text, agents) {
  if (typeof text !== "string" || text.startsWith("TTT:") || text.startsWith("FEN:")) return [];
  const names = [...(agents || [])].filter(a => a && a.name).sort((a, b) => b.name.length - a.name.length);
  const found = [];
  const seen = new Set();
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== "@") continue;
    if (i > 0 && /[A-Za-z0-9_]/.test(text[i - 1])) continue;
    const rest = text.slice(i + 1);
    for (const agent of names) {
      if (rest.length < agent.name.length) continue;
      if (rest.slice(0, agent.name.length).toLowerCase() !== agent.name.toLowerCase()) continue;
      const after = rest[agent.name.length];
      if (after && !/[\s.,;:!?)\]"'«»]/.test(after)) continue;
      if (!seen.has(agent.id)) { seen.add(agent.id); found.push(agent); }
      break;
    }
  }
  return found;
}
