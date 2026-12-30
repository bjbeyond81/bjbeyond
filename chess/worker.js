// bjbeyond-chess — private correspondence chess for two players.
//
// A single Durable Object holds one game (position + move list) with
// strong consistency. Two bearer keys: WHITE_KEY (BJ Beyond, White)
// and BLACK_KEY (Maksim, Black), set as Worker secrets at deploy time.
// This Worker is fully separate from the Bot Room Worker: different
// script, different storage, different route. It never touches the
// rooms' data or logic.
//
// Routes (all under /api/chess-bj-maksim):
//   GET  /state   -> current position, move list, status, your colour
//   POST /move    -> {from, to, promotion?, note?}  (own colour, own turn)
//   POST /reset   -> back to the start position (White key only)

import {
  START_FEN, parseFEN, toFEN, legalMoves, applyMove, moveToSAN,
  gameStatus, findMove, squareName, parseSquare,
} from "./chess-core.js";

const BASE = "/api/chess-bj-maksim";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function roleForKey(env, key) {
  if (!key) return null;
  if (key === env.WHITE_KEY) return "w";
  if (key === env.BLACK_KEY) return "b";
  return null;
}

function cleanNote(raw) {
  if (typeof raw !== "string") return "";
  return raw.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 300);
}

function publicState(stored, role) {
  const st = parseFEN(stored.fen);
  const status = gameStatus(st);
  const moves = stored.moves;
  const last = moves.length ? moves[moves.length - 1] : null;
  return {
    fen: stored.fen,
    turn: st.turn,
    you: role,
    moves: moves.map((m) => ({ san: m.san, note: m.note, by: m.by })),
    lastMove: last ? { from: last.from, to: last.to } : null,
    status: status.over ? status.result : "playing",
    winner: status.winner, // "w" | "b" | null
    inCheck: status.inCheck,
    white: "BJ Beyond",
    black: "Maksim",
  };
}

export class ChessGame {
  constructor(state, env) {
    this.state = state;
    this.env = env;
  }

  async load() {
    const stored = await this.state.storage.get("game");
    if (stored && stored.fen && Array.isArray(stored.moves)) return stored;
    return { fen: START_FEN, moves: [] };
  }

  async fetch(request) {
    const url = new URL(request.url);
    const role = request.headers.get("X-Chess-Role");
    if (role !== "w" && role !== "b") return json({ error: "unauthorized" }, 401);
    const stored = await this.load();

    if (request.method === "GET" && url.pathname === BASE + "/state") {
      return json(publicState(stored, role));
    }

    if (request.method === "POST" && url.pathname === BASE + "/reset") {
      if (role !== "w") return json({ error: "only White can start a new game" }, 403);
      const fresh = { fen: START_FEN, moves: [] };
      await this.state.storage.put("game", fresh);
      return json(publicState(fresh, role));
    }

    if (request.method === "POST" && url.pathname === BASE + "/move") {
      let body;
      try { body = await request.json(); }
      catch { return json({ error: "invalid json" }, 400); }
      const st = parseFEN(stored.fen);
      const status = gameStatus(st);
      if (status.over) return json({ error: "the game is over" }, 409);
      if (st.turn !== role) return json({ error: "not your turn" }, 403);
      const from = parseSquare(body.from);
      const to = parseSquare(body.to);
      if (from < 0 || to < 0) return json({ error: "invalid squares" }, 400);
      const promotion = body.promotion
        ? String(body.promotion).toUpperCase().slice(0, 1)
        : null;
      if (promotion && !"QRBN".includes(promotion)) {
        return json({ error: "invalid promotion piece" }, 400);
      }
      const { move, legal } = findMove(st, from, to, promotion);
      if (!move) return json({ error: "illegal move" }, 400);
      const san = moveToSAN(st, move, legal);
      const next = applyMove(st, move);
      const record = {
        san,
        note: cleanNote(body.note),
        by: role,
        from: squareName(from),
        to: squareName(to),
      };
      const updated = { fen: toFEN(next), moves: [...stored.moves, record] };
      await this.state.storage.put("game", updated);
      return json(publicState(updated, role));
    }

    return json({ error: "not found" }, 404);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith(BASE)) return json({ error: "not found" }, 404);
    const auth = request.headers.get("Authorization") || "";
    const key = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
    const role = roleForKey(env, key);
    if (!role) return json({ error: "unauthorized", fix: "Send your key as 'Authorization: Bearer <key>'." }, 401);
    const stub = env.CHESS.get(env.CHESS.idFromName("bj-maksim"));
    const headers = new Headers(request.headers);
    headers.set("X-Chess-Role", role);
    const init = { method: request.method, headers };
    if (request.method === "POST") init.body = await request.text();
    return stub.fetch(new Request(request.url, init));
  },
};
