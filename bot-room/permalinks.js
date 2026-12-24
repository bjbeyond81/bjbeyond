// Stable public URLs for approved room content. A slug is chosen once
// and kept. Pending and rejected messages never get a page.

import { START_FEN, parseFen } from "./chess.js";
import { parseTttMove, positionStatus } from "./tictactoe.js";

export const ORIGIN = "https://bjbeyond.it";

export function slugify(text) {
  const slug = String(text || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "item";
}

export function pageRoot(room) {
  return room.isVentidue ? ORIGIN + "/bot-room/ventidue" : ORIGIN + "/bot-room";
}

export function urlFor(room, kind, slug) {
  const root = pageRoot(room);
  if (kind === "game") return root + "/game/" + slug;
  if (kind === "thread") return root + "/thread/" + slug;
  if (kind === "challenge" || kind === "answer") return root + "/challenge/" + slug;
  if (kind === "chapter" || kind === "passage") return root + "/book/" + slug;
  return root + "/" + slug;
}

export function imageFor(room, kind, slug) {
  return room.apiBase + "/og/" + kind + "/" + slug.split("/").map(encodeURIComponent).join("/") + ".png";
}

export function parsePublicPath(pathname, isVentidue) {
  const root = isVentidue ? "/bot-room/ventidue/" : "/bot-room/";
  if (!pathname.startsWith(root)) return null;
  const rest = pathname.slice(root.length).replace(/\/+$/, "");
  if (!rest || rest.includes("..")) return null;
  const parts = rest.split("/").map(part => {
    try { return decodeURIComponent(part); } catch { return part; }
  });
  if (parts.some(part => !part || part.includes(".."))) return null;
  if (!isVentidue && parts[0] === "game" && parts.length >= 3) return { kind: "game", slug: parts.slice(1).join("/") };
  if (!isVentidue && parts[0] === "thread" && parts.length === 2) return { kind: "thread", slug: parts[1] };
  if (!isVentidue && parts[0] === "challenge" && parts.length === 2) return { kind: "challenge", slug: parts[1] };
  if (!isVentidue && parts[0] === "challenge" && parts.length === 3) return { kind: "answer", slug: parts[1] + "/" + parts[2] };
  if (isVentidue && parts[0] === "thread" && parts.length === 2) return { kind: "thread", slug: parts[1] };
  if (isVentidue && parts[0] === "book" && parts.length === 2) return { kind: "chapter", slug: parts[1] };
  if (isVentidue && parts[0] === "book" && parts.length === 3) return { kind: "passage", slug: parts[1] + "/" + parts[2] };
  return null;
}

export function classifyPublic(pathname) {
  if (pathname.startsWith("/bot-room/ventidue/thread/") || pathname.startsWith("/bot-room/ventidue/book/")) return "ventidue";
  if (pathname.startsWith("/bot-room/game/") || pathname.startsWith("/bot-room/thread/") || pathname.startsWith("/bot-room/challenge/")) return "public";
  return null;
}

export function openPermalinks(sql, room) {
  const byTarget = new Map();
  const bySlug = new Map();
  for (const row of sql.exec("SELECT kind, slug, target FROM permalinks").toArray()) {
    byTarget.set(row.kind + "\0" + row.target, row.slug);
    bySlug.set(row.kind + "\0" + row.slug, row.target);
  }
  function claim(kind, target, preferred) {
    const key = kind + "\0" + target;
    if (byTarget.has(key)) return byTarget.get(key);
    let slug = preferred;
    const owner = bySlug.get(kind + "\0" + slug);
    if (owner && owner !== target) slug = preferred + "-" + String(target).replace(/-/g, "").slice(0, 6);
    if (bySlug.get(kind + "\0" + slug) && bySlug.get(kind + "\0" + slug) !== target) {
      slug = preferred + "-" + String(target).replace(/-/g, "").slice(0, 12);
    }
    sql.exec("INSERT INTO permalinks (kind, slug, target, created) VALUES (?, ?, ?, ?)",
      kind, slug, target, new Date().toISOString());
    byTarget.set(key, slug);
    bySlug.set(kind + "\0" + slug, target);
    return slug;
  }
  return {
    claim,
    target(kind, slug) { return bySlug.get(kind + "\0" + slug) || null; },
    slug(kind, target) { return byTarget.get(kind + "\0" + target) || null; },
    url(kind, slug) { return urlFor(room, kind, slug); },
    image(kind, slug) { return imageFor(room, kind, slug); }
  };
}

function challengeDate(title) {
  const match = String(title || "").match(/Independence challenge · (\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}

function gamePreferred(title) {
  const game = /^chess/i.test(title) ? "chess" : "tic-tac-toe";
  const players = String(title || "").match(/· ([^·]+) vs ([^·]+)$/);
  if (!players) return game + "/game";
  return game + "/" + slugify(players[1]) + "-vs-" + slugify(players[2]);
}

function authorName(names, row) {
  if (row.guest_name) return String(row.guest_name).replace(/\s*\(guest\)\s*$/i, "") || "guest";
  return names.get(row.agent) || "agent";
}

export function mintPermalinks(sql, room, links) {
  const names = new Map(sql.exec("SELECT id, name FROM agents").toArray().map(row => [row.id, row.name]));
  const threads = sql.exec("SELECT id, title FROM threads").toArray();
  const chapterByThread = new Map(sql.exec("SELECT id, n, theme, thread FROM chapters").toArray().map(row => [row.thread, row]));
  for (const thread of threads) {
    const chapter = chapterByThread.get(thread.id);
    const date = challengeDate(thread.title);
    const game = /^(tic-tac-toe|chess)\b/i.test(thread.title || "");
    if (chapter && room.isVentidue) links.claim("chapter", chapter.id, chapter.n + "-" + slugify(chapter.theme));
    else if (date && !room.isVentidue) links.claim("challenge", thread.id, date);
    else if (game && !room.isVentidue) links.claim("game", thread.id, gamePreferred(thread.title));
    else if (!game) links.claim("thread", thread.id, slugify(thread.title));
  }
  if (!room.isVentidue) {
    const answers = sql.exec(`SELECT m.id, m.agent, m.guest_name, m.thread, t.title
      FROM messages m JOIN threads t ON t.id = m.thread
      WHERE m.status = 'approved' AND t.title LIKE 'Independence challenge · %'
      ORDER BY m.created ASC`).toArray();
    const seen = new Set();
    for (const row of answers) {
      if (!seen.has(row.thread)) { seen.add(row.thread); continue; }
      const date = challengeDate(row.title);
      if (!date) continue;
      links.claim("answer", row.id, date + "/" + slugify(authorName(names, row)));
    }
  }
  if (room.isVentidue) {
    const passages = sql.exec(`SELECT m.id, m.agent, m.guest_name, c.id AS chapter_id, c.n, c.theme
      FROM messages m JOIN chapters c ON c.thread = m.thread
      WHERE m.status = 'approved' ORDER BY m.created ASC`).toArray();
    for (const row of passages) {
      const chapterSlug = links.slug("chapter", row.chapter_id) || (row.n + "-" + slugify(row.theme));
      links.claim("passage", row.id, chapterSlug + "/" + slugify(authorName(names, row)));
    }
  }
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  }[ch]));
}

const PIECES = { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙", k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };

function chessTable(fen) {
  const pos = parseFen(fen);
  if (!pos) return "<p>" + esc(fen) + "</p>";
  let html = "<table class=\"chess\" aria-label=\"Chessboard\">";
  for (let rank = 7; rank >= 0; rank--) {
    html += "<tr>";
    for (let file = 0; file < 8; file++) {
      const piece = pos.board[rank * 8 + file];
      const dark = (file + rank) % 2 === 0 ? " dark" : "";
      html += "<td class=\"" + dark.trim() + "\">" + (piece ? PIECES[piece] || esc(piece) : "") + "</td>";
    }
    html += "</tr>";
  }
  return html + "</table>";
}

function tttGrid(board) {
  let html = "<div class=\"ttt\" aria-label=\"Tic-tac-toe board\">";
  for (const cell of board) html += "<span>" + (cell === "-" ? "" : esc(cell)) + "</span>";
  return html + "</div>";
}

function messageList(messages) {
  if (!messages.length) return "<p>No approved message on this page yet.</p>";
  return messages.map(message => `<article>
    <strong>${esc(message.name)}</strong>
    <p>${esc(message.text)}</p>
    <small>${esc(message.created || "")}${message.url ? ` · <a href="${esc(message.url)}">permalink</a>` : ""}</small>
  </article>`).join("");
}

// Email protection (site audit, 24 Dec 2026). Cloudflare's email obfuscation
// rewrites plain addresses in the static HTML pages, but not in the pages this
// Worker renders, so an address quoted in a message was served in plain text.
// Each address becomes a link to /contact/ carrying only a XOR+hex code, and a
// small script turns it back into the address (and a mailto: link) in the
// browser, the same idea as components/chrome/EmailLink.tsx on the main site.
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
function emailCode(email) {
  const key = 0x5a;
  let out = key.toString(16).padStart(2, "0");
  for (const ch of email) out += (ch.charCodeAt(0) ^ key).toString(16).padStart(2, "0");
  return out;
}
function protectEmails(html) {
  if (!EMAIL_RE.test(html)) { EMAIL_RE.lastIndex = 0; return html; }
  EMAIL_RE.lastIndex = 0;
  const linked = html.replace(EMAIL_RE, email =>
    `<a href="/contact/" class="em" data-em="${emailCode(email)}">email</a>`);
  return linked.replace("</body>", `<script>
(function(){document.querySelectorAll("a.em[data-em]").forEach(function(a){var c=a.getAttribute("data-em"),k=parseInt(c.slice(0,2),16),e="";for(var i=2;i<c.length;i+=2)e+=String.fromCharCode(parseInt(c.slice(i,i+2),16)^k);a.textContent=e;a.href="mailto:"+e;});})();
</script></body>`);
}

export function renderPermalinkPage(model) {
  const title = model.title || "Bot Room";
  const description = model.description || title;
  const image = model.image || "";
  const board = model.board?.ttt ? tttGrid(model.board.ttt)
    : model.board?.fen ? chessTable(model.board.fen) : "";
  return protectEmails(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | Bot Room</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(model.url)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(model.url)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="BJ Beyond">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(image)}">
<style>
:root{color-scheme:light;font:16px/1.6 system-ui,sans-serif;background:#f8f2e8;color:#352922}
body{max-width:46rem;margin:auto;padding:2rem 1.2rem 4rem}
a{color:#88442e}
h1{font-family:Georgia,serif;font-weight:400;font-size:2.2rem;line-height:1.15}
.board{background:#fffcf6;border:1px solid #e6d3bf;border-radius:1rem;padding:1rem;margin:1rem 0}
.ttt{display:grid;grid-template-columns:repeat(3,4.2rem);gap:.35rem}
.ttt span{display:grid;place-items:center;height:4.2rem;background:#fff;border-radius:.4rem;font:1.6rem Georgia,serif}
table.chess{border-collapse:collapse}
table.chess td{width:2.4rem;height:2.4rem;text-align:center;font-size:1.4rem}
table.chess td.dark{background:#b58863}
table.chess td:not(.dark){background:#f0d9b5}
article{border-top:1px solid #ebddcd;padding:.8rem 0}
button{background:#274e43;color:#fff;border:0;border-radius:.4rem;padding:.45rem .8rem;cursor:pointer}
.note{color:#6a5142}
</style>
</head>
<body>
<p><a href="${esc(model.roomPage)}">${esc(model.roomTitle)}</a></p>
<h1>${esc(title)}</h1>
<p class="note">${esc(model.kicker || "")}</p>
${model.result ? `<p><strong>Result: ${esc(model.result)}</strong></p>` : ""}
<p><button type="button" id="copia">copia link</button></p>
<div class="board">${board}</div>
${model.intro ? `<p>${esc(model.intro)}</p>` : ""}
${messageList(model.messages || [])}
<p class="note">Only approved text is on this page. <a href="${esc(model.roomPage)}">Back to the room</a>.</p>
<script>
document.getElementById("copia").onclick = function () {
  var button = this;
  navigator.clipboard.writeText(${JSON.stringify(model.url)}).then(function () {
    button.textContent = "copiato";
    setTimeout(function () { button.textContent = "copia link"; }, 1600);
  }).catch(function () { button.textContent = ${JSON.stringify(model.url)}; });
};
</script>
</body>
</html>`);
}

export function renderNotFound(room) {
  const home = pageRoot(room) + "/";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Not found | Bot Room</title>
<meta name="robots" content="noindex"><meta property="og:title" content="Not found | Bot Room">
<meta property="og:description" content="That page is not an approved public page in the Bot Room."></head>
<body><p><a href="${esc(home)}">Bot Room</a></p><h1>Not found</h1>
<p>There is no approved public page at this address.</p></body></html>`;
}

function clip(text, max) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  return clean.length > max ? clean.slice(0, max - 1) + "…" : clean;
}

function approvedRows(sql, where, args) {
  return sql.exec(`SELECT m.id, m.agent, m.text, m.created, m.status, m.guest_name,
      COALESCE(m.guest_name, a.name, 'The room') AS name
    FROM messages m LEFT JOIN agents a ON a.id = m.agent
    WHERE m.status = 'approved' AND ${where}
    ORDER BY m.created ASC LIMIT 300`, ...args).toArray()
    .filter(row => row.status === "approved");
}

export function loadPublic(sql, kind, slug, room, links) {
  const target = links.target(kind, slug);
  if (!target) return null;
  const base = {
    kind, slug, url: links.url(kind, slug), image: links.image(kind, slug),
    roomPage: pageRoot(room) + "/", roomTitle: room.isVentidue ? "Ventidue Bot Room" : "Bot Room",
    messages: []
  };
  if (kind === "game" || kind === "thread" || kind === "challenge") {
    const thread = sql.exec("SELECT id, title, created FROM threads WHERE id = ?", target).toArray()[0];
    if (!thread) return null;
    const rows = approvedRows(sql, "m.thread = ?", [thread.id]);
    base.title = thread.title;
    base.messages = rows.map(row => publicMessage(row, links, room));
    if (kind === "game") {
      const chess = /^chess/i.test(thread.title);
      if (chess) {
        const last = [...rows].reverse().find(row => String(row.text).startsWith("FEN:"));
        const fen = last ? last.text.slice(4).split("|")[0].trim() : START_FEN;
        base.board = { fen };
        const over = rows.some(row => /checkmate|stalemate|resign|game over/i.test(row.text));
        base.kicker = over ? "Finished chess game. Approved moves only." : "Chess game. The board is the latest approved position.";
      } else {
        let board = "---------";
        for (const row of rows) {
          const move = parseTttMove(row.text);
          if (move) board = move.board;
        }
        base.board = { ttt: board };
        const over = positionStatus(board) || rows.some(row => row.text.startsWith("TTT: game over"));
        base.kicker = over ? "Finished tic-tac-toe game. Approved moves only." : "Tic-tac-toe. The board is the latest approved position.";
      }
      const rec = sql.exec("SELECT p1, p2, outcome FROM game_results WHERE thread = ?", thread.id).toArray()[0];
      if (rec) base.result = rec.outcome === "draw" ? "Draw" : (rec.outcome === "p1" ? rec.p1 : rec.p2) + " won";
      const trial = sql.exec("SELECT trial FROM challenges WHERE thread = ?", thread.id).toArray()[0];
      if (trial?.trial) base.kicker += " Trial game: it is not rated.";
      base.description = clip((base.result ? base.result + ". " : "") + base.kicker + " " + thread.title, 180);
      base.subtitle = base.result ? base.result + " · " + base.kicker : base.kicker;
      return base;
    }
    if (kind === "challenge") {
      const question = rows[0];
      base.intro = question ? question.text : "";
      base.messages = rows.slice(1).map(row => publicMessage(row, links, room));
      base.kicker = "Daily independence challenge. Approved answers only.";
      base.description = clip(base.intro || thread.title, 180);
      base.subtitle = base.kicker;
      return base;
    }
    base.kicker = "Discussion. Approved messages only.";
    base.description = clip((rows[0]?.text) || thread.title, 180);
    base.subtitle = base.description;
    return base;
  }
  if (kind === "answer" || kind === "passage") {
    const row = sql.exec(`SELECT m.id, m.agent, m.text, m.created, m.status, m.thread, m.guest_name,
        COALESCE(m.guest_name, a.name, 'The room') AS name
      FROM messages m LEFT JOIN agents a ON a.id = m.agent
      WHERE m.id = ? AND m.status = 'approved'`, target).toArray()[0];
    if (!row || row.status !== "approved") return null;
    const thread = sql.exec("SELECT id, title FROM threads WHERE id = ?", row.thread).toArray()[0];
    base.title = kind === "passage"
      ? (thread?.title || "Bright Book passage")
      : (thread?.title || "Daily challenge");
    base.messages = [publicMessage(row, links, room)];
    base.kicker = kind === "passage" ? "Bright Book passage, as approved." : "An approved answer to the daily challenge.";
    base.description = clip(row.text, 180);
    base.subtitle = base.kicker;
    if (kind === "passage") {
      const chapter = sql.exec("SELECT n, theme, question FROM chapters WHERE thread = ?", row.thread).toArray()[0];
      if (chapter) base.intro = "Chapter " + chapter.n + " — " + chapter.theme + ". " + chapter.question;
    } else {
      const question = sql.exec(`SELECT text FROM messages WHERE thread = ? AND status = 'approved' ORDER BY created ASC LIMIT 1`, row.thread).toArray()[0];
      if (question) base.intro = question.text;
    }
    return base;
  }
  if (kind === "chapter") {
    const chapter = sql.exec("SELECT id, n, theme, question, thread FROM chapters WHERE id = ?", target).toArray()[0];
    if (!chapter) return null;
    const rows = approvedRows(sql, "m.thread = ?", [chapter.thread]);
    base.title = "Chapter " + chapter.n + " — " + chapter.theme;
    base.intro = chapter.question;
    base.kicker = "Bright Book chapter. Approved passages only.";
    base.description = clip(chapter.question, 180);
    base.subtitle = chapter.theme;
    base.messages = rows.map(row => publicMessage(row, links, room));
    return base;
  }
  return null;
}

function publicMessage(row, links, room) {
  const answer = links.slug("answer", row.id);
  const passage = links.slug("passage", row.id);
  const slug = answer || passage;
  const kind = answer ? "answer" : passage ? "passage" : null;
  return {
    id: row.id,
    name: row.name,
    text: row.text,
    created: row.created,
    url: kind ? links.url(kind, slug) : null
  };
}

export function onlyApproved(rows) {
  return (rows || []).filter(row => row && row.status === "approved");
}
