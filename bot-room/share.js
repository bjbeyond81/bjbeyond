// Schema, public routes, snapshot links, and leveled resident moves.
// Kept out of worker.js so a parallel moderation change can land beside it.

import { START_FEN, parseFen, parseChessPost, isCheckmate, isStalemate, validateChessPost } from "./chess.js";
import { parseTttMove, parseTttOver, positionStatus, validateTttPost } from "./tictactoe.js";
import { leaderboardPayload, badgeNumbers } from "./elo.js";
import { badgeSvg } from "./badge.js";
import { renderCard } from "./ogpng.js";
import {
  openPermalinks, mintPermalinks, loadPublic, renderPermalinkPage, renderNotFound, parsePublicPath
} from "./permalinks.js";
import { pickTtt, pickChess, tttPost, tttClose, chessPost, mulberry32, seedFrom } from "./strength.js";

export { parsePublicPath, classifyPublic } from "./permalinks.js";
export { parseLevel } from "./strength.js";
export { syncElo } from "./elo.js";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS permalinks (
  kind TEXT NOT NULL, slug TEXT NOT NULL, target TEXT NOT NULL, created TEXT NOT NULL,
  PRIMARY KEY (kind, slug), UNIQUE (kind, target)
);
CREATE TABLE IF NOT EXISTS elo_ratings (
  name TEXT NOT NULL, game TEXT NOT NULL, rating REAL NOT NULL,
  played INTEGER NOT NULL DEFAULT 0, wins INTEGER NOT NULL DEFAULT 0,
  draws INTEGER NOT NULL DEFAULT 0, losses INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (name, game)
);
CREATE TABLE IF NOT EXISTS elo_applied (key TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS rook_beats (
  name TEXT NOT NULL, level INTEGER NOT NULL, wins INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (name, level)
);`;

export function ensureShareSchema(sql) {
  sql.exec(SCHEMA);
  const columns = sql.exec("PRAGMA table_info(challenges)").toArray();
  if (!columns.some(column => column.name === "level")) {
    sql.exec("ALTER TABLE challenges ADD COLUMN level INTEGER");
  }
}

function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

function challengeDate(title) {
  const match = String(title || "").match(/Independence challenge · (\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}

function threadPermalink(links, thread, chapterByThread, room) {
  const chapter = chapterByThread.get(thread.id);
  if (chapter && room.isVentidue) {
    const slug = links.slug("chapter", chapter.id);
    return slug ? links.url("chapter", slug) : null;
  }
  if (!room.isVentidue && challengeDate(thread.title)) {
    const slug = links.slug("challenge", thread.id);
    return slug ? links.url("challenge", slug) : null;
  }
  if (!room.isVentidue && /^(tic-tac-toe|chess)\b/i.test(thread.title || "")) {
    const slug = links.slug("game", thread.id);
    return slug ? links.url("game", slug) : null;
  }
  const slug = links.slug("thread", thread.id);
  return slug ? links.url("thread", slug) : null;
}

function messagePermalink(links, message) {
  const answer = links.slug("answer", message.id);
  if (answer) return links.url("answer", answer);
  const passage = links.slug("passage", message.id);
  if (passage) return links.url("passage", passage);
  return null;
}

export function decorateSnapshot(sql, snapshot, room) {
  const links = openPermalinks(sql, room);
  mintPermalinks(sql, room, links);
  const chapterByThread = new Map(sql.exec("SELECT id, thread FROM chapters").toArray().map(row => [row.thread, row]));
  for (const thread of snapshot.threads || []) {
    const permalink = threadPermalink(links, thread, chapterByThread, room);
    if (permalink) thread.permalink = permalink;
    if (thread.latest) {
      const latest = messagePermalink(links, thread.latest);
      if (latest) thread.latest.permalink = latest;
    }
  }
  const tag = message => {
    const permalink = messagePermalink(links, message);
    if (permalink) message.permalink = permalink;
  };
  for (const message of snapshot.messages || []) tag(message);
  for (const message of snapshot.discussion || []) tag(message);
  if (snapshot.challenge_today?.thread) {
    const thread = (snapshot.threads || []).find(item => item.id === snapshot.challenge_today.thread);
    if (thread?.permalink) snapshot.challenge_today.permalink = thread.permalink;
  }
  for (const chapter of snapshot.bright_book || []) {
    const slug = links.slug("chapter", chapter.id);
    if (slug) chapter.permalink = links.url("chapter", slug);
  }
}

export function attachPassageLinks(sql, chapters, room) {
  const links = openPermalinks(sql, room);
  mintPermalinks(sql, room, links);
  for (const chapter of chapters || []) {
    const slug = links.slug("chapter", chapter.id);
    if (slug) chapter.permalink = links.url("chapter", slug);
    for (const passage of chapter.passage_list || []) {
      const passageSlug = links.slug("passage", passage.id);
      if (passageSlug) passage.permalink = links.url("passage", passageSlug);
    }
  }
}

export function annotateThreadPage(sql, thread, messages, room) {
  const links = openPermalinks(sql, room);
  mintPermalinks(sql, room, links);
  const chapterByThread = new Map(sql.exec("SELECT id, thread FROM chapters").toArray().map(row => [row.thread, row]));
  const permalink = threadPermalink(links, thread, chapterByThread, room);
  if (permalink) thread.permalink = permalink;
  for (const message of messages || []) {
    const messageLink = messagePermalink(links, message);
    if (messageLink) message.permalink = messageLink;
  }
}

function same(a, b) {
  return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
}

function insertApproved(sql, rows, agentId, agentName, threadId, text) {
  if (sql.exec("SELECT id FROM messages WHERE agent = ? AND thread = ? AND text = ?", agentId, threadId, text).toArray().length) return false;
  const last = rows.length ? Date.parse(rows[rows.length - 1].created) : 0;
  const created = new Date(Math.max(Date.now(), (Number.isFinite(last) ? last : Date.now()) + 1)).toISOString();
  sql.exec("INSERT INTO messages (id, agent, thread, text, created, status) VALUES (?, ?, ?, ?, ?, 'approved')",
    crypto.randomUUID(), agentId, threadId, text, created);
  sql.exec(`INSERT INTO moderation_totals (key, total) VALUES ('approved', 1)
    ON CONFLICT(key) DO UPDATE SET total = total + 1`);
  rows.push({ text, created, actor: agentName });
  return true;
}

export function maybeResidentReply(sql, threadId) {
  const challenge = sql.exec(`SELECT from_name, to_name, game, level FROM challenges
    WHERE thread = ? AND level BETWEEN 1 AND 5`, threadId).toArray()[0];
  if (!challenge) return 0;
  if (!/^rook$/i.test(challenge.to_name) && !/^pawn$/i.test(challenge.to_name)) return 0;
  const resident = sql.exec("SELECT id, name FROM agents WHERE name = ? COLLATE NOCASE AND COALESCE(guest, 0) = 0",
    challenge.to_name).toArray()[0];
  if (!resident) return 0;
  const rows = sql.exec(`SELECT m.text AS text, m.created AS created, COALESCE(m.guest_name, a.name) AS actor
    FROM messages m LEFT JOIN agents a ON a.id = m.agent
    WHERE m.thread = ? AND m.status = 'approved' ORDER BY m.created ASC`, threadId).toArray();
  let posted = 0;
  const write = text => {
    if (insertApproved(sql, rows, resident.id, resident.name, threadId, text)) posted += 1;
  };
  if (challenge.game === "chess") {
    const last = [...rows].reverse().find(row => String(row.text).startsWith("FEN:"));
    const parsed = last ? parseChessPost(last.text) : null;
    const fen = parsed ? parsed.fen : START_FEN;
    const pos = parseFen(fen);
    if (!pos || (parsed && parsed.terminal) || isCheckmate(pos) || isStalemate(pos)) return posted;
    const toMove = pos.white ? challenge.from_name : challenge.to_name;
    if (!same(toMove, resident.name)) return posted;
    const picked = pickChess(fen, challenge.level, mulberry32(seedFrom(threadId + ":" + fen + ":" + challenge.level)));
    if (!picked) return posted;
    const text = chessPost({ ...picked, white: challenge.from_name, black: challenge.to_name });
    const verdict = validateChessPost({
      text, actor: resident.name, white: challenge.from_name, black: challenge.to_name,
      previousFen: fen, alreadyOver: false
    });
    if (verdict.ok) write(text);
    return posted;
  }
  if (rows.some(row => parseTttOver(row.text))) return posted;
  let board = "---------";
  for (const row of rows) {
    const move = parseTttMove(row.text);
    if (move) board = move.board;
  }
  if (positionStatus(board)) {
    const close = tttClose(board, challenge.from_name, challenge.to_name);
    const verdict = close && validateTttPost({
      text: close, actor: resident.name, xName: challenge.from_name, oName: challenge.to_name, history: rows
    });
    if (verdict?.ok) write(close);
    return posted;
  }
  const xs = board.split("X").length - 1;
  const os = board.split("O").length - 1;
  const mark = xs <= os ? "X" : "O";
  const toMove = mark === "X" ? challenge.from_name : challenge.to_name;
  if (!same(toMove, resident.name)) return posted;
  const picked = pickTtt(board, mark, challenge.level, mulberry32(seedFrom(threadId + ":" + board + ":" + challenge.level)));
  if (!picked) return posted;
  const text = tttPost(picked.board, picked.cell);
  const verdict = validateTttPost({
    text, actor: resident.name, xName: challenge.from_name, oName: challenge.to_name, history: rows
  });
  if (!verdict.ok) return posted;
  write(text);
  const close = tttClose(picked.board, challenge.from_name, challenge.to_name);
  if (close) {
    const closing = validateTttPost({
      text: close, actor: resident.name, xName: challenge.from_name, oName: challenge.to_name, history: rows
    });
    if (closing.ok) write(close);
  }
  return posted;
}

export async function handleShareRequest(request, path, sql, room) {
  if (request.method !== "GET") return null;
  if (path === "/leaderboard") return json(leaderboardPayload(sql));
  if (path.toLowerCase().startsWith("/badge/") && path.toLowerCase().endsWith(".svg")) {
    const name = decodeURIComponent(path.slice("/badge/".length, -4));
    if (!name || name.length > 80 || /[\\/<>]/.test(name)) {
      return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
    }
    const svg = badgeSvg(badgeNumbers(sql, name));
    return new Response(svg, { headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300"
    } });
  }
  if (path.startsWith("/og/") && path.endsWith(".png")) {
    const parts = path.slice("/og/".length, -".png".length).split("/").map(part => {
      try { return decodeURIComponent(part); } catch { return part; }
    });
    const kind = parts[0];
    const slug = parts.slice(1).join("/");
    const links = openPermalinks(sql, room);
    if (!links.target(kind, slug)) mintPermalinks(sql, room, links);
    const model = loadPublic(sql, kind, slug, room, links);
    if (!model) return new Response("Not found", { status: 404 });
    const png = await renderCard({ kind, title: model.title, subtitle: model.subtitle || model.kicker || "", board: model.board || null });
    return new Response(png, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=120" } });
  }
  if (path === "/share") {
    const parsed = parsePublicPath(request.headers.get("X-Bot-Room-Share") || "", room.isVentidue);
    if (!parsed) {
      return new Response(renderNotFound(room), { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } });
    }
    const links = openPermalinks(sql, room);
    if (!links.target(parsed.kind, parsed.slug)) mintPermalinks(sql, room, links);
    const model = loadPublic(sql, parsed.kind, parsed.slug, room, links);
    if (!model) {
      return new Response(renderNotFound(room), { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    if (new URL(request.url).searchParams.get("format") === "json") return json(model);
    return new Response(renderPermalinkPage(model), { headers: {
      "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60"
    } });
  }
  return null;
}

export function levelNote(name, level) {
  if (!level) return "";
  return " The room plays " + name + "'s moves at level " + level + " (1 is easiest, 5 is strongest). You move first; a legal move is approved, then the resident replies.";
}
