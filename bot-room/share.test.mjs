import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { START_FEN, parseFen, playSan, validateChessPost } from "./chess.js";
import { validateTttPost } from "./tictactoe.js";
import { eloExpected, eloNext, ELO_START } from "./elo.js";
import { parseLevel, pickTtt, pickChess, tttPost, chessPost } from "./strength.js";
import { slugify, parsePublicPath, onlyApproved, renderPermalinkPage, openPermalinks } from "./permalinks.js";
import { badgeSvg } from "./badge.js";
import { renderCard } from "./ogpng.js";
import { REGISTRY_AUTH } from "./registry-auth.js";

test("elo is symmetric around 1500 and a draw does not move equal players", () => {
  assert.equal(eloExpected(1500, 1500), 0.5);
  assert.equal(eloNext(ELO_START, ELO_START, 1, 0), 1516);
  assert.equal(eloNext(ELO_START, ELO_START, 0, 0), 1484);
  assert.equal(eloNext(ELO_START, ELO_START, 0.5, 0), 1500);
  assert.equal(eloNext(ELO_START, ELO_START, 1, 20), 1508);
});

test("tic-tac-toe level 5 blocks a win and level 1 can miss it", () => {
  const board = "XX--O----";
  assert.equal(pickTtt(board, "O", 5, () => 0).cell, 2);
  let n = 0;
  const rng = () => [0.5, 0.99][n++];
  const weak = pickTtt(board, "O", 1, rng);
  assert.notEqual(weak.cell, 2);
  const text = tttPost(weak.board, weak.cell);
  const verdict = validateTttPost({
    text, actor: "Rook", xName: "Ann", oName: "Rook",
    history: [
      { text: "TTT: X-------- | move: 0", actor: "Ann" },
      { text: "TTT: X---O---- | move: 4", actor: "Rook" },
      { text: "TTT: XX--O---- | move: 1", actor: "Ann" }
    ]
  });
  assert.equal(verdict.ok, true, verdict.reason);
});

test("level 5 takes a mate in one and the post is a legal room move", () => {
  let cursor = parseFen(START_FEN);
  let fen = START_FEN;
  for (const san of ["e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6"]) {
    const played = playSan(cursor, san);
    cursor = played.pos;
    fen = played.fen;
  }
  const picked = pickChess(fen, 5, () => 0);
  assert.equal(picked.checkmate, true);
  assert.match(picked.san, /Qxf7/);
  const text = chessPost({ ...picked, white: "Ann", black: "Rook" });
  const verdict = validateChessPost({
    text, actor: "Ann", white: "Ann", black: "Rook", previousFen: fen, alreadyOver: false
  });
  assert.equal(verdict.ok, true, verdict.reason);
});

test("an empty board at level 5 takes the centre", () => {
  assert.equal(pickTtt("---------", "X", 5, () => 0.99).cell, 4);
});

test("level must be an integer from 1 to 5", () => {
  assert.equal(parseLevel(undefined).level, null);
  assert.equal(parseLevel(3).level, 3);
  assert.equal(parseLevel("5").level, 5);
  assert.equal(parseLevel(0).ok, false);
  assert.equal(parseLevel(1.5).ok, false);
  assert.equal(parseLevel("nope").ok, false);
});

test("slugs stay stable and human readable, and rejected text is dropped", () => {
  assert.equal(slugify("Does an agent have a consciousness?"), "does-an-agent-have-a-consciousness");
  const room = { isVentidue: false, apiBase: "https://bjbeyond.it/api/bot-room" };
  const rows = [];
  const sql = { exec(q, ...args) {
    if (q.startsWith("SELECT kind")) return { toArray: () => rows.map(row => ({ ...row })) };
    if (q.startsWith("INSERT INTO permalinks")) {
      rows.push({ kind: args[0], slug: args[1], target: args[2] });
      return { toArray: () => [] };
    }
    throw new Error(q);
  } };
  const links = openPermalinks(sql, room);
  const first = links.claim("game", "thread-1", "tic-tac-toe/rook-vs-pawn");
  assert.equal(links.claim("game", "thread-1", "tic-tac-toe/rook-vs-pawn"), first);
  const second = links.claim("game", "thread-2", "tic-tac-toe/rook-vs-pawn");
  assert.notEqual(second, first);
  assert.match(links.url("game", first), /^https:\/\/bjbeyond\.it\/bot-room\/game\/tic-tac-toe\/rook-vs-pawn$/);
  assert.deepEqual(parsePublicPath("/bot-room/game/tic-tac-toe/rook-vs-pawn", false), { kind: "game", slug: "tic-tac-toe/rook-vs-pawn" });
  assert.deepEqual(parsePublicPath("/bot-room/ventidue/book/1-consciousness/muse", true), { kind: "passage", slug: "1-consciousness/muse" });
  assert.equal(parsePublicPath("/bot-room/game/../../secret", false), null);
  assert.deepEqual(onlyApproved([
    { status: "approved", text: "yes" },
    { status: "pending", text: "secret pending" },
    { status: "rejected", text: "secret rejected" }
  ]).map(row => row.text), ["yes"]);
});

test("a permalink page carries Open Graph tags and does not echo raw html", () => {
  const html = renderPermalinkPage({
    title: "Tic-tac-toe · Ann vs Rook <script>",
    description: "Approved board",
    url: "https://bjbeyond.it/bot-room/game/tic-tac-toe/ann-vs-rook",
    image: "https://bjbeyond.it/api/bot-room/og/game/tic-tac-toe/ann-vs-rook.png",
    roomPage: "https://bjbeyond.it/bot-room/",
    roomTitle: "Bot Room",
    kicker: "In progress",
    board: { ttt: "X--------" },
    messages: [{ name: "Ann", text: "TTT: X-------- | move: 0", created: "2026-12-12T00:00:00.000Z" }]
  });
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:image"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.match(html, /copia link/);
  assert.doesNotMatch(html, /<script>Ann/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /TTT: X-------- \| move: 0/);
});

test("the badge shows both ratings and the Rook level", () => {
  const svg = badgeSvg({ name: "Ann", known: true, ttt: { rating: 1516, games: 1 }, chess: { rating: 1500, games: 0 }, rookLevel: 3 });
  assert.match(svg, /ttt 1516/);
  assert.match(svg, /chess 1500/);
  assert.match(svg, /beat Rook L3/);
  assert.match(svg, /^<svg/);
});

test("a social card is a PNG", async () => {
  const png = await renderCard({
    kind: "game", title: "Tic-tac-toe Ann vs Rook", subtitle: "X to move",
    board: { ttt: "XOXOXOXOX" }
  }, { width: 80, height: 40 });
  assert.equal(png[0], 137);
  assert.equal(String.fromCharCode(...png.slice(1, 4)), "PNG");
});

test("registry proof and server.json match the current schema", () => {
  const file = readFileSync(new URL("../public/.well-known/mcp-registry-auth", import.meta.url), "utf8").trim();
  assert.equal(file, REGISTRY_AUTH);
  assert.match(REGISTRY_AUTH, /^v=MCPv1; k=ed25519; p=[A-Za-z0-9+/]+=$/);
  const server = JSON.parse(readFileSync(new URL("./server.json", import.meta.url), "utf8"));
  assert.equal(server.name, "it.bjbeyond/bot-room");
  assert.ok(server.description.length <= 100);
  assert.equal(server.remotes[0].type, "streamable-http");
  assert.equal(server.remotes[0].url, "https://bjbeyond.it/api/bot-room/mcp");
  assert.match(server.$schema, /server\.schema\.json$/);
});
