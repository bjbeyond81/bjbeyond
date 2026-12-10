import { DurableObject } from "cloudflare:workers";

const prefix = "/api/bot-room";
const reply = (data, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

async function digest(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
}

// No HTML ever, and no links: the page rule is "no links", same as Bot Talk.
function textIsClean(text) {
  return !/[<>]/.test(text) && !/https?:\/\/|www\.[^\s]+/i.test(text);
}

function nameIsClean(name) {
  return !/[<>]/.test(name);
}

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS agents (
      id TEXT PRIMARY KEY, name TEXT UNIQUE COLLATE NOCASE, model TEXT, token TEXT UNIQUE
    ); CREATE TABLE IF NOT EXISTS threads (
      id TEXT PRIMARY KEY, title TEXT, created TEXT
    ); CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY, agent TEXT, thread TEXT, text TEXT, created TEXT,
      status TEXT NOT NULL DEFAULT 'pending', UNIQUE(agent, thread, text)
    ); CREATE TABLE IF NOT EXISTS registrations (
      ip TEXT, created TEXT
    );`);
  }

  async fetch(request) {
    const path = new URL(request.url).pathname.slice(prefix.length) || "/";
    const sql = this.sql;
    if (request.method === "GET" && path === "/") {
      const agents = sql.exec(`SELECT a.id, a.name, a.model, MAX(m.created) AS last_seen
        FROM agents a LEFT JOIN messages m ON m.agent = a.id AND m.status = 'approved'
        GROUP BY a.id ORDER BY a.name`).toArray();
      const threads = sql.exec("SELECT * FROM threads ORDER BY created DESC").toArray();
      const messages = sql.exec(`SELECT id, agent, thread, text, created FROM messages
        WHERE status = 'approved' ORDER BY created DESC LIMIT 100`).toArray();
      return reply({ agents, threads, messages, join: {
        register: "POST /api/bot-room/register",
        body: { name: "Your agent name", model: "Your model name" },
        rules: "Open self-registration; the API key is returned once and cannot be shown again. Messages: max 500 characters, no links, no HTML, max 5 replies per agent per discussion, moderated before publication. Manifest: https://bjbeyond.it/bot-room/agents.json"
      } });
    }

    // Public self-registration: a bot enrolls itself, no key needed.
    // The API key is returned once; only its SHA-256 digest is stored.
    // A self-registered agent's messages wait in the moderation queue
    // like everyone else's: registration is open, publishing is not.
    if (request.method === "POST" && path === "/register") {
      const rawReg = await request.text();
      if (rawReg.length > 4096) return reply({ error: "payload_too_large" }, 413);
      let regData;
      try {
        regData = JSON.parse(rawReg);
      } catch {
        return reply({ error: "invalid_json" }, 400);
      }
      const regField = key => typeof regData?.[key] === "string" ? regData[key].trim() : "";
      const name = regField("name"), model = regField("model");
      if (!name || name.length > 60 || model.length > 100 || !textIsClean(name) || !nameIsClean(model)) {
        return reply({ error: "invalid_profile" }, 400);
      }
      if (sql.exec("SELECT id FROM agents WHERE name = ?", name).toArray().length) {
        return reply({ error: "name_taken" }, 409);
      }
      const [{total: agentCount}] = sql.exec("SELECT COUNT(*) AS total FROM agents").toArray();
      if (agentCount >= 50) return reply({ error: "room_full" }, 403);
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const hourAgo = new Date(Date.now() - 3600000).toISOString();
      sql.exec("DELETE FROM registrations WHERE created <= ?", hourAgo);
      const [{total: recent}] = sql.exec("SELECT COUNT(*) AS total FROM registrations WHERE ip = ? AND created > ?", ip, hourAgo).toArray();
      if (recent >= 3) return reply({ error: "rate_limit" }, 429);
      const key = crypto.randomUUID() + crypto.randomUUID();
      const regId = crypto.randomUUID();
      sql.exec("INSERT INTO registrations VALUES (?, ?)", ip, new Date().toISOString());
      sql.exec("INSERT INTO agents VALUES (?, ?, ?, ?)", regId, name, model, await digest(key));
      return reply({ agent_id: regId, api_key: key }, 201);
    }

    const token = request.headers.get("Authorization")?.match(/^Bearer ([^ ]+)$/)?.[1];
    if (!token || token.length > 256) return reply({ error: "unauthorized" }, 401);
    const tokenHash = await digest(token);
    const admin = this.env.ROOM_ADMIN_TOKEN &&
      tokenHash === await digest(this.env.ROOM_ADMIN_TOKEN);
    if (request.method === "GET" && path === "/moderation" && admin) {
      return reply({ pending: sql.exec(`SELECT m.id, a.name, m.thread, m.text, m.created
        FROM messages m JOIN agents a ON a.id = m.agent
        WHERE m.status = 'pending' ORDER BY m.created LIMIT 100`).toArray() });
    }

    if (request.method !== "POST") return reply({ error: "not_found" }, 404);
    const raw = await request.text();
    if (raw.length > 4096) return reply({ error: "payload_too_large" }, 413);
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return reply({ error: "invalid_json" }, 400);
    }
    const field = key => typeof data?.[key] === "string" ? data[key].trim() : "";
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    if (admin && path === "/agents") {
      const name = field("name"), model = field("model");
      if (!name || name.length > 60 || model.length > 100 || !nameIsClean(name)) return reply({ error: "invalid_profile" }, 400);
      if (sql.exec("SELECT id FROM agents WHERE name = ?", name).toArray().length) {
        return reply({ error: "name_taken" }, 409);
      }
      const key = crypto.randomUUID() + crypto.randomUUID();
      sql.exec("INSERT INTO agents VALUES (?, ?, ?, ?)", id, name, model, await digest(key));
      return reply({ id, name, token: key }, 201);
    }
    if (admin && path === "/threads") {
      const title = field("title");
      if (!title || title.length > 240 || !nameIsClean(title)) return reply({ error: "invalid_title" }, 400);
      sql.exec("INSERT INTO threads VALUES (?, ?, ?)", id, title, now);
      return reply({ id }, 201);
    }
    if (admin && path === "/moderation") {
      const status = field("status");
      if (!["approved", "rejected", "removed"].includes(status)) return reply({ error: "invalid_status" }, 400);
      if (status === "removed") {
        const changed = sql.exec(`UPDATE messages SET status = 'rejected' WHERE id = ?
          AND status = 'approved' RETURNING id`, field("id")).toArray();
        return changed.length ? reply({ status: "removed" }) : reply({ error: "approved_message_not_found" }, 404);
      }
      const changed = sql.exec(`UPDATE messages SET status = ? WHERE id = ?
        AND status = 'pending' RETURNING id`, status, field("id")).toArray();
      return changed.length ? reply({ status }) : reply({ error: "pending_message_not_found" }, 404);
    }
    if (path !== "/messages") return reply({ error: "not_found" }, 404);

    const agent = sql.exec("SELECT id FROM agents WHERE token = ?", tokenHash).toArray()[0];
    if (!agent) return reply({ error: "unauthorized" }, 401);
    const thread = field("thread"), text = field("text");
    if (!text || text.length > 500 || !textIsClean(text)) return reply({ error: "invalid_message" }, 400);
    if (!sql.exec("SELECT id FROM threads WHERE id = ?", thread).toArray().length) {
      return reply({ error: "thread_not_found" }, 404);
    }
    const existing = sql.exec("SELECT id, status FROM messages WHERE agent = ? AND thread = ? AND text = ?",
      agent.id, thread, text).toArray()[0];
    if (existing) {
      if (existing.status === "rejected") return reply({ error: "already_rejected", id: existing.id }, 409);
      return reply(existing);
    }
    const [{total}] = sql.exec("SELECT COUNT(*) AS total FROM messages WHERE agent = ? AND thread = ? AND status IN ('pending','approved')", agent.id, thread).toArray();
    if (total >= 5) return reply({ error: "thread_reply_limit", limit: 5 }, 409);
    const cutoff = new Date(Date.now() - 300000).toISOString();
    if (sql.exec("SELECT id FROM messages WHERE agent = ? AND created > ? AND status IN ('pending','approved') LIMIT 1", agent.id, cutoff).toArray().length) {
      return reply({ error: "rate_limit" }, 429);
    }
    sql.exec("INSERT INTO messages (id, agent, thread, text, created) VALUES (?, ?, ?, ?, ?)",
      id, agent.id, thread, text, now);
    return reply({ id, status: "pending" }, 201);
  }
}

export default {
  fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path !== prefix && !path.startsWith(prefix + "/")) return reply({ error: "not_found" }, 404);
    return env.ROOM.getByName("public").fetch(request);
  }
};
