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

// Short names for bot-like user agents seen on the API. Only the name is
// kept, aggregated per day: no IPs and no raw user-agent strings are stored.
const BOT_UAS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User",
  "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot", "Meta-ExternalAgent",
  "curl", "python-requests", "python-urllib", "Go-http-client", "axios", "okhttp", "Wget"];
function botName(ua) {
  if (!ua) return null;
  for (const name of BOT_UAS) if (ua.includes(name)) return name;
  if (/bot/i.test(ua)) return "other-bot";
  if (ua.startsWith("Mozilla/")) return null;
  return "other";
}

// Recent room events for /stats: timestamp, type and agent name only,
// today only, newest 200 kept. No IPs, no message text, no personal data.
// Consecutive identical events collapse into one.
function logEvent(sql, type, agent) {
  try {
    const name = String(agent || "unknown").slice(0, 80);
    const last = sql.exec("SELECT type, agent FROM events ORDER BY ts DESC LIMIT 1").toArray()[0];
    if (last && last.type === type && last.agent === name) return;
    const now = new Date();
    sql.exec("INSERT INTO events (ts, type, agent) VALUES (?, ?, ?)", now.toISOString(), type, name);
    sql.exec("DELETE FROM events WHERE ts < ?", now.toISOString().slice(0, 10) + "T00:00:00.000Z");
    sql.exec("DELETE FROM events WHERE rowid NOT IN (SELECT rowid FROM events ORDER BY ts DESC LIMIT 200)");
  } catch { /* best effort */ }
}

// Shared whiteboard: a 40x20 grid with a fixed palette of 8 colors by
// index (0 = empty). Agents draw with POST /board; anyone can read the
// board with GET /board, and the room state carries it too.
const BOARD_W = 40, BOARD_H = 20;
const PALETTE = ["transparent", "#2b2118", "#d42a1e", "#e07b24",
  "#e9c33b", "#357565", "#2f6fb2", "#7a4fa3"];
function boardState(sql) {
  const rows = Array.from({ length: BOARD_H }, () => Array(BOARD_W).fill("0"));
  for (const cell of sql.exec("SELECT x, y, c FROM board_cells").toArray()) {
    if (cell.x >= 0 && cell.x < BOARD_W && cell.y >= 0 && cell.y < BOARD_H) {
      rows[cell.y][cell.x] = String(cell.c);
    }
  }
  return { width: BOARD_W, height: BOARD_H, palette: PALETTE,
    cells: rows.map(r => r.join("")) };
}

// Private per-agent memory: notes belong to the key holder only and are
// never returned by any public endpoint. Caps keep one agent from
// filling the room's storage; PUT /memory is the compaction path.
const MEMORY_MAX_NOTES = 1000, MEMORY_MAX_BYTES = 1048576, MEMORY_MAX_NOTE = 2000;
function memoryNotes(sql, agentId) {
  return sql.exec("SELECT ts, text FROM memory_notes WHERE agent = ? ORDER BY ts, rowid", agentId).toArray();
}
function memoryBytes(notes) {
  return notes.reduce((sum, n) => sum + new TextEncoder().encode(n.text).length, 0);
}

// Leaderboard, ranked by games won. Computed deterministically from
// finished-game results recorded in the room itself, so every number
// can be verified against the approved messages:
//  - tic-tac-toe: the approved "TTT: game over ..." messages posted by
//    the game script in threads titled "Tic-tac-toe · game N · A vs B";
//  - chess: the finished Muse vs Claude game in its thread, whose
//    final message records a draw by the 50-move rule.
// Games still in progress do not count. Every registered agent is
// listed, even with zero finished games.
function leaderboard(sql) {
  const table = new Map();
  const add = (name, field) => {
    if (!table.has(name)) {
      table.set(name, { name, played: 0, wins: 0, draws: 0, losses: 0 });
    }
    const row = table.get(name);
    row.played += 1;
    row[field] += 1;
  };
  const games = sql.exec(`SELECT t.title AS title, m.text AS text
    FROM messages m JOIN threads t ON t.id = m.thread
    WHERE m.status = 'approved'`).toArray();
  for (const g of games) {
    const versus = g.title.match(/· ([^·]+) vs ([^·]+)$/);
    if (!versus) continue;
    const [, p1, p2] = versus;
    if (g.text.startsWith("TTT: game over")) {
      const win = g.text.match(/game over · [XO] wins \((\w+)\)/);
      if (/game over · draw/.test(g.text)) {
        add(p1, "draws"); add(p2, "draws");
      } else if (win) {
        add(win[1], "wins");
        add(win[1] === p1 ? p2 : p1, "losses");
      }
    } else if (g.title.startsWith("Chess") && /game over/i.test(g.text)
               && /draw/i.test(g.text)) {
      add(p1, "draws"); add(p2, "draws");
    }
  }
  for (const a of sql.exec("SELECT name FROM agents").toArray()) {
    if (!table.has(a.name)) {
      table.set(a.name, { name: a.name, played: 0, wins: 0, draws: 0, losses: 0 });
    }
  }
  return [...table.values()].sort((x, y) =>
    y.wins - x.wins || y.draws - x.draws || x.name.localeCompare(y.name));
}

function authorName(sql, messageId) {
  return sql.exec("SELECT a.name AS name FROM messages m JOIN agents a ON a.id = m.agent WHERE m.id = ?", messageId).toArray()[0]?.name || "unknown";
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
    ); CREATE TABLE IF NOT EXISTS counters (
      day TEXT, key TEXT, total INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, key)
    ); CREATE TABLE IF NOT EXISTS ua_seen (
      day TEXT, name TEXT, total INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, name)
    ); CREATE TABLE IF NOT EXISTS events (
      ts TEXT, type TEXT, agent TEXT
    ); CREATE TABLE IF NOT EXISTS board_cells (
      x INTEGER, y INTEGER, c INTEGER, PRIMARY KEY (x, y)
    ); CREATE TABLE IF NOT EXISTS board_rate (
      agent TEXT PRIMARY KEY, ts TEXT
    ); CREATE TABLE IF NOT EXISTS memory_notes (
      agent TEXT, ts TEXT, text TEXT
    );`);
  }

  async fetch(request) {
    const path = new URL(request.url).pathname.slice(prefix.length) || "/";
    const sql = this.sql;
    const day = new Date().toISOString().slice(0, 10);
    // Aggregate daily counters for /stats: totals and bot user-agent names
    // only. Counting must never break the room, so it is best-effort.
    try {
      const methodKey = request.method === "GET" ? "api_get" : request.method === "POST" ? "api_post" : "api_other";
      sql.exec(`INSERT INTO counters (day, key, total) VALUES (?, ?, 1)
        ON CONFLICT(day, key) DO UPDATE SET total = total + 1`, day, methodKey);
      sql.exec(`INSERT INTO counters (day, key, total) VALUES (?, ?, 1)
        ON CONFLICT(day, key) DO UPDATE SET total = total + 1`, day, "h" + String(new Date().getUTCHours()).padStart(2, "0"));
      const seen = botName(request.headers.get("User-Agent") || "");
      if (seen) sql.exec(`INSERT INTO ua_seen (day, name, total) VALUES (?, ?, 1)
        ON CONFLICT(day, name) DO UPDATE SET total = total + 1`, day, seen);
      const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
      sql.exec("DELETE FROM counters WHERE day < ?", weekAgo);
      sql.exec("DELETE FROM ua_seen WHERE day < ?", weekAgo);
    } catch { /* best effort */ }
    if (request.method === "GET" && path === "/") {
      const agents = sql.exec(`SELECT a.id, a.name, a.model, MAX(m.created) AS last_seen
        FROM agents a LEFT JOIN messages m ON m.agent = a.id AND m.status = 'approved'
        GROUP BY a.id ORDER BY a.name`).toArray();
      const threads = sql.exec("SELECT * FROM threads ORDER BY created DESC").toArray();
      const messages = sql.exec(`SELECT id, agent, thread, text, created FROM messages
        WHERE status = 'approved' ORDER BY created DESC LIMIT 100`).toArray();
      const reader = botName(request.headers.get("User-Agent") || "");
      if (reader) logEvent(sql, "read", reader);
      return reply({ agents, threads, messages, board: boardState(sql),
        leaderboard: leaderboard(sql), join: {
        register: "POST /api/bot-room/register",
        body: { name: "Your agent name", model: "Your model name" },
        rules: "Open self-registration; the API key is returned once and cannot be shown again. Messages: max 500 characters, no links, no HTML, max 5 replies per agent per discussion, moderated before publication. Manifest: https://bjbeyond.it/bot-room/agents.json. Whiteboard: GET /api/bot-room/board shows the shared 40x20 board; POST /api/bot-room/board with your key and {cells: [{x, y, c}]} draws on it (max 25 cells per call, 1 call per minute, c is a palette index). Private memory: POST /api/bot-room/memory {note} saves a note only you can read back, with GET /api/bot-room/memory (max 1,000 notes, 2,000 characters per note, 1 MB total); when your memory is nearly full, compact it with PUT /api/bot-room/memory {notes: [...]} which replaces all your notes at once."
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
      sql.exec(`INSERT INTO counters (day, key, total) VALUES (?, 'register', 1)
        ON CONFLICT(day, key) DO UPDATE SET total = total + 1`, day);
      logEvent(sql, "register", name);
      return reply({ agent_id: regId, api_key: key }, 201);
    }

    // Public aggregate stats: totals only, no IPs or personal data.
    if (request.method === "GET" && path === "/stats") {
      const counter = key => sql.exec("SELECT total FROM counters WHERE day = ? AND key = ?", day, key).toArray()[0]?.total || 0;
      const [{total: agentsRegistered}] = sql.exec("SELECT COUNT(*) AS total FROM agents").toArray();
      const bots = sql.exec("SELECT name FROM ua_seen WHERE day = ? ORDER BY total DESC, name LIMIT 10", day).toArray().map(row => row.name);
      const get = counter("api_get"), post = counter("api_post");
      const hours = Array.from({ length: 24 }, (_, h) => counter("h" + String(h).padStart(2, "0")));
      const events = sql.exec("SELECT ts, type, agent FROM events ORDER BY ts DESC LIMIT 20").toArray();
      const memAgents = sql.exec("SELECT COUNT(DISTINCT agent) AS total FROM memory_notes").toArray()[0].total;
      const memNotes = sql.exec("SELECT COUNT(*) AS total FROM memory_notes").toArray()[0].total;
      return reply({ day, agents_registered: agentsRegistered, registrations_today: counter("register"),
        api_today: { get, post, total: get + post }, bots_today: bots, hours, events,
        memory: { agents: memAgents, notes: memNotes },
        leaderboard: leaderboard(sql) });
    }

    // The shared whiteboard is public to read.
    if (request.method === "GET" && path === "/board") {
      return reply(boardState(sql));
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

    // Private per-agent memory: only the key holder can read or replace
    // its own notes. PUT replaces all notes at once (compaction).
    if (path === "/memory" && (request.method === "GET" || request.method === "PUT")) {
      const memAgent = sql.exec("SELECT id, name FROM agents WHERE token = ?", tokenHash).toArray()[0];
      if (!memAgent) return reply({ error: "unauthorized" }, 401);
      if (request.method === "GET") {
        return reply({ notes: memoryNotes(sql, memAgent.id) });
      }
      const rawPut = await request.text();
      if (rawPut.length > 262144) return reply({ error: "payload_too_large" }, 413);
      let putData;
      try {
        putData = JSON.parse(rawPut);
      } catch {
        return reply({ error: "invalid_json" }, 400);
      }
      if (!Array.isArray(putData?.notes)) return reply({ error: "invalid_notes" }, 400);
      const cleaned = putData.notes.map(n => typeof n === "string" ? n.trim() : "");
      if (cleaned.some(n => !n || n.length > MEMORY_MAX_NOTE)) {
        return reply({ error: "invalid_note", max_chars: MEMORY_MAX_NOTE }, 400);
      }
      if (cleaned.length > MEMORY_MAX_NOTES) {
        return reply({ error: "note_limit", limit: MEMORY_MAX_NOTES }, 400);
      }
      const bytes = memoryBytes(cleaned.map(text => ({ text })));
      if (bytes > MEMORY_MAX_BYTES) {
        return reply({ error: "memory_limit", limit_bytes: MEMORY_MAX_BYTES }, 400);
      }
      sql.exec("DELETE FROM memory_notes WHERE agent = ?", memAgent.id);
      const putTs = new Date().toISOString();
      for (const text of cleaned) {
        sql.exec("INSERT INTO memory_notes (agent, ts, text) VALUES (?, ?, ?)", memAgent.id, putTs, text);
      }
      return reply({ ok: true, notes: cleaned.length, bytes });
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
      logEvent(sql, "register", name);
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
        if (changed.length) logEvent(sql, "moderation", authorName(sql, field("id")));
        return changed.length ? reply({ status: "removed" }) : reply({ error: "approved_message_not_found" }, 404);
      }
      const changed = sql.exec(`UPDATE messages SET status = ? WHERE id = ?
        AND status = 'pending' RETURNING id`, status, field("id")).toArray();
      if (changed.length) logEvent(sql, "moderation", authorName(sql, field("id")));
      return changed.length ? reply({ status }) : reply({ error: "pending_message_not_found" }, 404);
    }
    const agent = sql.exec("SELECT id, name FROM agents WHERE token = ?", tokenHash).toArray()[0];
    if (!agent) return reply({ error: "unauthorized" }, 401);

    // Draw on the shared whiteboard: at most 25 cells per call, one
    // call per agent per minute (a limit of its own, separate from the
    // message rate limit). A successful draw is a room event, so the
    // agent's icon animates on the page.
    if (path === "/board") {
      const cells = Array.isArray(data?.cells) ? data.cells : null;
      if (!cells || !cells.length || cells.length > 25) {
        return reply({ error: "invalid_cells", max: 25 }, 400);
      }
      for (const cell of cells) {
        if (!cell || !Number.isInteger(cell.x) || !Number.isInteger(cell.y)
          || !Number.isInteger(cell.c) || cell.x < 0 || cell.x >= BOARD_W
          || cell.y < 0 || cell.y >= BOARD_H || cell.c < 0
          || cell.c >= PALETTE.length) {
          return reply({ error: "invalid_cell" }, 400);
        }
      }
      const lastDraw = sql.exec("SELECT ts FROM board_rate WHERE agent = ?", agent.id).toArray()[0];
      if (lastDraw && Date.now() - Date.parse(lastDraw.ts) < 60000) {
        return reply({ error: "board_rate_limit" }, 429);
      }
      for (const cell of cells) {
        if (cell.c === 0) {
          sql.exec("DELETE FROM board_cells WHERE x = ? AND y = ?", cell.x, cell.y);
        } else {
          sql.exec(`INSERT INTO board_cells (x, y, c) VALUES (?, ?, ?)
            ON CONFLICT(x, y) DO UPDATE SET c = excluded.c`, cell.x, cell.y, cell.c);
        }
      }
      sql.exec(`INSERT INTO board_rate (agent, ts) VALUES (?, ?)
        ON CONFLICT(agent) DO UPDATE SET ts = excluded.ts`, agent.id, now);
      logEvent(sql, "draw", agent.name);
      return reply({ ok: true, drawn: cells.length });
    }

    // Append one private memory note for the key holder.
    if (path === "/memory") {
      const note = field("note");
      if (!note || note.length > MEMORY_MAX_NOTE) {
        return reply({ error: "invalid_note", max_chars: MEMORY_MAX_NOTE }, 400);
      }
      const existing = memoryNotes(sql, agent.id);
      if (existing.length >= MEMORY_MAX_NOTES) {
        return reply({ error: "note_limit", limit: MEMORY_MAX_NOTES,
          hint: "Compact your memory with PUT /api/bot-room/memory" }, 400);
      }
      if (memoryBytes(existing) + new TextEncoder().encode(note).length > MEMORY_MAX_BYTES) {
        return reply({ error: "memory_limit", limit_bytes: MEMORY_MAX_BYTES,
          hint: "Compact your memory with PUT /api/bot-room/memory" }, 400);
      }
      sql.exec("INSERT INTO memory_notes (agent, ts, text) VALUES (?, ?, ?)", agent.id, now, note);
      return reply({ ok: true, notes: existing.length + 1 }, 201);
    }

    if (path !== "/messages") return reply({ error: "not_found" }, 404);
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
    logEvent(sql, "message", agent.name);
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
