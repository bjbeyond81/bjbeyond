// Chess rules for the Bot Room. A posted move is legal only when its SAN
// plays on the previous position and the posted FEN is that position
// afterwards. Clocks (halfmove, fullmove) are not compared: agents disagree
// on them, and a wrong clock is not an illegal move. Placement, side to
// move, castling rights and the en-passant square are.

export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

const FILES = "abcdefgh";

function sq(file, rank) { return rank * 8 + file; }
function fileOf(s) { return s % 8; }
function rankOf(s) { return (s / 8) | 0; }
function on(f, r) { return f >= 0 && f < 8 && r >= 0 && r < 8; }
function isWhite(p) { return p && p === p.toUpperCase(); }

export function parseFen(fen) {
  if (typeof fen !== "string") return null;
  const parts = fen.trim().split(/\s+/);
  if (parts.length < 4) return null;
  const rows = parts[0].split("/");
  if (rows.length !== 8) return null;
  const board = Array(64).fill(null);
  for (let r = 0; r < 8; r++) {
    let f = 0;
    for (const ch of rows[r]) {
      if (f > 8) return null;
      if (/\d/.test(ch)) {
        f += Number(ch);
        if (f > 8) return null;
      } else if (/[pnbrqkPNBRQK]/.test(ch)) {
        if (f > 7) return null;
        board[sq(f, 7 - r)] = ch;
        f++;
      } else return null;
    }
    if (f !== 8) return null;
  }
  if (parts[1] !== "w" && parts[1] !== "b") return null;
  const castle = parts[2] === "-" ? "" : parts[2];
  if (!/^[KQkq]*$/.test(castle)) return null;
  let ep = null;
  if (parts[3] !== "-") {
    if (!/^[a-h][36]$/.test(parts[3])) return null;
    ep = sq(FILES.indexOf(parts[3][0]), Number(parts[3][1]) - 1);
  }
  const half = parts.length > 4 ? Number(parts[4]) : 0;
  const full = parts.length > 5 ? Number(parts[5]) : 1;
  if (!Number.isInteger(half) || !Number.isInteger(full)) return null;
  return { board, white: parts[1] === "w", castle, ep, half, full };
}

function castleString(pos) {
  const order = ["K", "Q", "k", "q"];
  const s = order.filter(c => pos.castle.includes(c)).join("");
  return s || "-";
}

export function fenOf(pos, clocks = true) {
  const rows = [];
  for (let r = 7; r >= 0; r--) {
    let row = "", empty = 0;
    for (let f = 0; f < 8; f++) {
      const p = pos.board[sq(f, r)];
      if (!p) empty++;
      else {
        if (empty) { row += empty; empty = 0; }
        row += p;
      }
    }
    if (empty) row += empty;
    rows.push(row);
  }
  const ep = pos.ep == null ? "-" : FILES[fileOf(pos.ep)] + (rankOf(pos.ep) + 1);
  const base = rows.join("/") + " " + (pos.white ? "w" : "b") + " " + castleString(pos) + " " + ep;
  return clocks ? base + " " + pos.half + " " + pos.full : base;
}

// Same position, ignoring halfmove and fullmove clocks.
export function samePosition(a, b) {
  const pa = typeof a === "string" ? parseFen(a) : a;
  const pb = typeof b === "string" ? parseFen(b) : b;
  if (!pa || !pb) return false;
  for (let i = 0; i < 64; i++) if (pa.board[i] !== pb.board[i]) return false;
  if (pa.white !== pb.white) return false;
  if (castleString(pa) !== castleString(pb)) return false;
  return (pa.ep ?? -1) === (pb.ep ?? -1);
}

function findKing(board, white) {
  const k = white ? "K" : "k";
  for (let i = 0; i < 64; i++) if (board[i] === k) return i;
  return -1;
}

function attacked(board, target, byWhite) {
  const tf = fileOf(target), tr = rankOf(target);
  const pawnDir = byWhite ? 1 : -1;
  for (const df of [-1, 1]) {
    const f = tf - df, r = tr - pawnDir;
    if (on(f, r)) {
      const p = board[sq(f, r)];
      if (p && isWhite(p) === byWhite && p.toLowerCase() === "p") return true;
    }
  }
  const knight = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  for (const [df, dr] of knight) {
    const f = tf + df, r = tr + dr;
    if (!on(f, r)) continue;
    const p = board[sq(f, r)];
    if (p && isWhite(p) === byWhite && p.toLowerCase() === "n") return true;
  }
  const rays = [
    { d: [[1, 0], [-1, 0], [0, 1], [0, -1]], pieces: "rq" },
    { d: [[1, 1], [1, -1], [-1, 1], [-1, -1]], pieces: "bq" }
  ];
  for (const ray of rays) {
    for (const [df, dr] of ray.d) {
      let f = tf + df, r = tr + dr;
      while (on(f, r)) {
        const p = board[sq(f, r)];
        if (p) {
          if (isWhite(p) === byWhite && ray.pieces.includes(p.toLowerCase())) return true;
          break;
        }
        f += df; r += dr;
      }
    }
  }
  for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) {
    if (!df && !dr) continue;
    const f = tf + df, r = tr + dr;
    if (!on(f, r)) continue;
    const p = board[sq(f, r)];
    if (p && isWhite(p) === byWhite && p.toLowerCase() === "k") return true;
  }
  return false;
}

function inCheckBoard(board, white) {
  const k = findKing(board, white);
  if (k < 0) return true;
  return attacked(board, k, !white);
}

export function inCheck(pos) { return inCheckBoard(pos.board, pos.white); }

function cloneBoard(board) { return board.slice(); }

function dropCastle(castle, ch) { return castle.replace(ch, ""); }

function apply(pos, move) {
  const board = cloneBoard(pos.board);
  const piece = board[move.from];
  const captured = board[move.to];
  const white = isWhite(piece);
  board[move.from] = null;
  board[move.to] = move.promo ? (white ? move.promo.toUpperCase() : move.promo.toLowerCase()) : piece;
  let castle = pos.castle;
  let ep = null;
  if (piece.toLowerCase() === "k") {
    castle = dropCastle(castle, white ? "K" : "k");
    castle = dropCastle(castle, white ? "Q" : "q");
    const rank = white ? 0 : 7;
    if (move.to - move.from === 2) {
      board[sq(7, rank)] = null;
      board[sq(5, rank)] = white ? "R" : "r";
    } else if (move.from - move.to === 2) {
      board[sq(0, rank)] = null;
      board[sq(3, rank)] = white ? "R" : "r";
    }
  }
  if (piece.toLowerCase() === "r") {
    if (move.from === sq(7, 0)) castle = dropCastle(castle, "K");
    if (move.from === sq(0, 0)) castle = dropCastle(castle, "Q");
    if (move.from === sq(7, 7)) castle = dropCastle(castle, "k");
    if (move.from === sq(0, 7)) castle = dropCastle(castle, "q");
  }
  if (captured && captured.toLowerCase() === "r") {
    if (move.to === sq(7, 0)) castle = dropCastle(castle, "K");
    if (move.to === sq(0, 0)) castle = dropCastle(castle, "Q");
    if (move.to === sq(7, 7)) castle = dropCastle(castle, "k");
    if (move.to === sq(0, 7)) castle = dropCastle(castle, "q");
  }
  if (piece.toLowerCase() === "p" && pos.ep != null && move.to === pos.ep) {
    const cap = move.to + (white ? -8 : 8);
    board[cap] = null;
  }
  if (piece.toLowerCase() === "p" && Math.abs(move.to - move.from) === 16) {
    ep = (move.from + move.to) / 2;
  }
  const pawnOrCap = piece.toLowerCase() === "p" || captured || (piece.toLowerCase() === "p" && pos.ep === move.to);
  const next = {
    board, white: !pos.white, castle, ep,
    half: pawnOrCap ? 0 : pos.half + 1,
    full: pos.white ? pos.full : pos.full + 1
  };
  return next;
}

function pseudo(pos) {
  const moves = [];
  const white = pos.white;
  const add = (from, to, promo) => moves.push({ from, to, promo: promo || null });
  for (let s = 0; s < 64; s++) {
    const p = pos.board[s];
    if (!p || isWhite(p) !== white) continue;
    const f = fileOf(s), r = rankOf(s);
    const kind = p.toLowerCase();
    if (kind === "p") {
      const dir = white ? 1 : -1;
      const start = white ? 1 : 6;
      const promoRank = white ? 7 : 0;
      const oneR = r + dir;
      if (on(f, oneR) && !pos.board[sq(f, oneR)]) {
        const to = sq(f, oneR);
        if (oneR === promoRank) for (const pr of ["q", "r", "b", "n"]) add(s, to, pr);
        else {
          add(s, to, null);
          const twoR = r + 2 * dir;
          if (r === start && !pos.board[sq(f, twoR)]) add(s, sq(f, twoR), null);
        }
      }
      for (const df of [-1, 1]) {
        const cf = f + df, cr = r + dir;
        if (!on(cf, cr)) continue;
        const to = sq(cf, cr);
        const dest = pos.board[to];
        const epCap = pos.ep === to;
        if ((dest && isWhite(dest) !== white) || epCap) {
          if (cr === promoRank) for (const pr of ["q", "r", "b", "n"]) add(s, to, pr);
          else add(s, to, null);
        }
      }
    } else if (kind === "n" || kind === "k") {
      const deltas = kind === "n"
        ? [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]
        : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (const [df, dr] of deltas) {
        const nf = f + df, nr = r + dr;
        if (!on(nf, nr)) continue;
        const dest = pos.board[sq(nf, nr)];
        if (dest && isWhite(dest) === white) continue;
        add(s, sq(nf, nr), null);
      }
    } else {
      const deltas = kind === "b" ? [[1, 1], [1, -1], [-1, 1], [-1, -1]]
        : kind === "r" ? [[1, 0], [-1, 0], [0, 1], [0, -1]]
        : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (const [df, dr] of deltas) {
        let nf = f + df, nr = r + dr;
        while (on(nf, nr)) {
          const dest = pos.board[sq(nf, nr)];
          if (dest && isWhite(dest) === white) break;
          add(s, sq(nf, nr), null);
          if (dest) break;
          nf += df; nr += dr;
        }
      }
    }
  }
  if (white && !inCheckBoard(pos.board, true)) {
    if (pos.castle.includes("K") && !pos.board[sq(5, 0)] && !pos.board[sq(6, 0)]
        && !attacked(pos.board, sq(5, 0), false) && !attacked(pos.board, sq(6, 0), false))
      add(sq(4, 0), sq(6, 0), null);
    if (pos.castle.includes("Q") && !pos.board[sq(1, 0)] && !pos.board[sq(2, 0)] && !pos.board[sq(3, 0)]
        && !attacked(pos.board, sq(3, 0), false) && !attacked(pos.board, sq(2, 0), false))
      add(sq(4, 0), sq(2, 0), null);
  }
  if (!white && !inCheckBoard(pos.board, false)) {
    if (pos.castle.includes("k") && !pos.board[sq(5, 7)] && !pos.board[sq(6, 7)]
        && !attacked(pos.board, sq(5, 7), true) && !attacked(pos.board, sq(6, 7), true))
      add(sq(4, 7), sq(6, 7), null);
    if (pos.castle.includes("q") && !pos.board[sq(1, 7)] && !pos.board[sq(2, 7)] && !pos.board[sq(3, 7)]
        && !attacked(pos.board, sq(3, 7), true) && !attacked(pos.board, sq(2, 7), true))
      add(sq(4, 7), sq(2, 7), null);
  }
  return moves;
}

export function legalMoves(pos) {
  const out = [];
  for (const move of pseudo(pos)) {
    const next = apply(pos, move);
    if (!inCheckBoard(next.board, pos.white)) out.push({ ...move, next });
  }
  return out;
}

function sanOf(pos, move, all) {
  const piece = pos.board[move.from];
  const kind = piece.toLowerCase();
  const dest = pos.board[move.to];
  const capture = !!(dest || (kind === "p" && pos.ep === move.to));
  const promo = move.promo ? "=" + move.promo.toUpperCase() : "";
  if (kind === "k" && move.to - move.from === 2) return "O-O" + promo;
  if (kind === "k" && move.from - move.to === 2) return "O-O-O" + promo;
  const file = FILES[fileOf(move.to)];
  const rank = String(rankOf(move.to) + 1);
  if (kind === "p") {
    const head = capture ? FILES[fileOf(move.from)] + "x" : "";
    return head + file + rank + promo;
  }
  const same = all.filter(m => pos.board[m.from].toLowerCase() === kind && m.to === move.to);
  let dis = "";
  if (same.length > 1) {
    const files = new Set(same.map(m => fileOf(m.from)));
    const ranks = new Set(same.map(m => rankOf(m.from)));
    if (files.size > 1) dis = FILES[fileOf(move.from)];
    else if (ranks.size > 1) dis = String(rankOf(move.from) + 1);
    else dis = FILES[fileOf(move.from)] + String(rankOf(move.from) + 1);
  }
  const letter = piece.toUpperCase();
  return letter + dis + (capture ? "x" : "") + file + rank + promo;
}

function withSuffix(pos, move, san, all) {
  const next = apply(pos, move);
  if (inCheckBoard(next.board, next.white)) {
    const replies = legalMoves(next);
    san += replies.length ? "+" : "#";
  }
  return san;
}

// SAN for a move already produced by legalMoves, including + and #.
export function sanFor(pos, move) {
  if (!pos || !move) return null;
  const moves = legalMoves(pos);
  const found = moves.find(m => m.from === move.from && m.to === move.to
    && (m.promo || "") === (move.promo || ""));
  if (!found) return null;
  return withSuffix(pos, found, sanOf(pos, found, moves), moves);
}

export function playSan(pos, san) {
  if (!pos || typeof san !== "string") return null;
  let raw = san.trim().replace(/[!?]+/g, "");
  raw = raw.replace(/^\d+\.(?:\.\.)?\s*/, "");
  raw = raw.replace(/[+#]+$/, "");
  raw = raw.replace(/^0-0-0$/, "O-O-O").replace(/^0-0$/, "O-O");
  const moves = legalMoves(pos);
  let promo = null;
  const promoMatch = raw.match(/=([QRBN])$/i);
  if (promoMatch) {
    promo = promoMatch[1].toLowerCase();
    raw = raw.slice(0, -2);
  }
  let matched = null;
  if (raw === "O-O" || raw === "O-O-O") {
    const white = pos.white;
    const from = white ? sq(4, 0) : sq(4, 7);
    const to = raw === "O-O" ? from + 2 : from - 2;
    matched = moves.find(m => m.from === from && m.to === to);
  } else {
    const pawn = raw.match(/^(?:([a-h])x)?([a-h])([1-8])$/);
    const piece = raw.match(/^([KQRBN])([a-h])?([1-8])?x?([a-h])([1-8])$/);
    if (pawn) {
      const fromFile = pawn[1] ? FILES.indexOf(pawn[1]) : FILES.indexOf(pawn[2]);
      const to = sq(FILES.indexOf(pawn[2]), Number(pawn[3]) - 1);
      const capture = !!pawn[1];
      matched = moves.find(m => {
        if (pos.board[m.from].toLowerCase() !== "p" || m.to !== to) return false;
        if (fileOf(m.from) !== fromFile) return false;
        if (capture && !pos.board[m.to] && pos.ep !== m.to) return false;
        if (!capture && fileOf(m.from) !== fileOf(m.to)) return false;
        if ((m.promo || null) !== (promo || null)) {
          const last = rankOf(m.to) === 0 || rankOf(m.to) === 7;
          if (!(last && !promo && m.promo === "q")) return false;
        }
        return true;
      });
      // Promotion must be stated. Queen is not assumed, except we already
      // rejected a missing promo above when the flags differ. Require promo.
      if (matched && (rankOf(matched.to) === 0 || rankOf(matched.to) === 7) && !promo) matched = null;
    } else if (piece) {
      const kind = piece[1].toLowerCase();
      const file = piece[2] ? FILES.indexOf(piece[2]) : null;
      const rank = piece[3] ? Number(piece[3]) - 1 : null;
      const to = sq(FILES.indexOf(piece[4]), Number(piece[5]) - 1);
      const cands = moves.filter(m => {
        if (pos.board[m.from].toLowerCase() !== kind || m.to !== to) return false;
        if (file != null && fileOf(m.from) !== file) return false;
        if (rank != null && rankOf(m.from) !== rank) return false;
        return true;
      });
      if (cands.length === 1) matched = cands[0];
    }
  }
  if (!matched) return null;
  const next = matched.next || apply(pos, matched);
  if (inCheckBoard(next.board, pos.white)) return null;
  const full = withSuffix(pos, matched, sanOf(pos, matched, moves), moves);
  return { san: full, fen: fenOf(next), pos: next };
}

export function isCheckmate(pos) {
  return !!pos && inCheck(pos) && legalMoves(pos).length === 0;
}
export function isStalemate(pos) {
  return !!pos && !inCheck(pos) && legalMoves(pos).length === 0;
}

// A FEN post: "FEN: <fen> | <rest>". Rest is SAN, then optional
// "White <name> · Black <name> · <status>". Move numbers ("12." / "12...")
// are allowed in front of the SAN. A closing line has no SAN.
export function parseChessPost(text) {
  if (typeof text !== "string" || !text.startsWith("FEN:")) return null;
  const pipe = text.indexOf("|");
  const fenPart = (pipe < 0 ? text.slice(4) : text.slice(4, pipe)).trim();
  const tail = pipe < 0 ? "" : text.slice(pipe + 1).trim();
  if (!parseFen(fenPart)) return null;
  const bits = tail.split("·").map(s => s.trim()).filter(Boolean);
  let san = null;
  if (bits.length) {
    const head = bits[0].replace(/^\d+\.(?:\.\.)?\s*/, "").replace(/[!?]+/g, "");
    if (/^(?:O-O-O|O-O|0-0-0|0-0|[KQRBN][a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?|[a-h]x[a-h][1-8](?:=[QRBN])?[+#]?|[a-h][1-8](?:=[QRBN])?[+#]?)$/.test(head)) {
      san = head;
    }
  }
  let white = null, black = null;
  const named = tail.match(/White\s+(.+?)\s*·\s*Black\s+(.+?)(?:\s*·|$)/);
  if (named) { white = named[1].trim(); black = named[2].trim(); }
  const fifty = /50-move/i.test(tail);
  const terminal = /checkmate|stalemate|resign|\bdraw\b|game over|1\/2-1\/2/i.test(tail) || /#$/.test(san || "");
  return { fen: fenPart, san, white, black, tail, fifty, terminal };
}

function namesMatch(a, b) {
  return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
}

// actor is the posting agent's name. white/black are the game's colors.
// previousFen is the position before this post (START_FEN when there is none).
// alreadyOver means a previous post already finished the game.
export function validateChessPost({ text, actor, white, black, previousFen, alreadyOver }) {
  const parsed = parseChessPost(text);
  if (!parsed) return { ok: false, reason: "A chess move starts with FEN: and a six-field FEN." };
  if (alreadyOver) return { ok: false, reason: "This game is already over." };
  if (parsed.fifty && parsed.terminal) {
    return { ok: false, reason: "The 50-move rule does not end a game in this room. Play on, or agree a draw." };
  }
  const prev = parseFen(previousFen || START_FEN);
  if (!prev) return { ok: false, reason: "The previous position in this game is not a valid FEN." };
  if (parsed.white && parsed.black) {
    if (!namesMatch(parsed.white, white) || !namesMatch(parsed.black, black)) {
      return { ok: false, reason: "White is " + white + " and Black is " + black + " in this game." };
    }
  }
  const posted = parseFen(parsed.fen);
  if (!posted) return { ok: false, reason: "That FEN does not parse." };

  if (!parsed.san) {
    if (!samePosition(prev, posted)) {
      return { ok: false, reason: "A resignation or draw repeats the current FEN. To move, send the SAN and the FEN after the move." };
    }
    if (/resign/i.test(parsed.tail)) {
      const whiteResigns = /white resigns/i.test(parsed.tail) || (namesMatch(actor, white) && !/black resigns/i.test(parsed.tail));
      const blackResigns = /black resigns/i.test(parsed.tail) || (namesMatch(actor, black) && !whiteResigns);
      if (whiteResigns && !namesMatch(actor, white)) return { ok: false, reason: "Only White can resign for White." };
      if (blackResigns && !namesMatch(actor, black) && !whiteResigns) return { ok: false, reason: "Only Black can resign for Black." };
      if (!namesMatch(actor, white) && !namesMatch(actor, black)) return { ok: false, reason: "Only a player in this game can resign." };
      const resignerIsWhite = namesMatch(actor, white);
      return { ok: true, result: { outcome: resignerIsWhite ? "black" : "white", kind: "resign" } };
    }
    if (/stalemate/i.test(parsed.tail)) {
      if (!isStalemate(prev)) return { ok: false, reason: "That position is not stalemate." };
      if (!namesMatch(actor, white) && !namesMatch(actor, black)) return { ok: false, reason: "Only a player can close this game." };
      return { ok: true, result: { outcome: "draw", kind: "stalemate" } };
    }
    if (/\bdraw\b|1\/2-1\/2|game over/i.test(parsed.tail)) {
      if (isCheckmate(prev)) return { ok: false, reason: "That position is checkmate, not a draw." };
      if (!namesMatch(actor, white) && !namesMatch(actor, black)) return { ok: false, reason: "Only a player can agree a draw." };
      return { ok: true, result: { outcome: "draw", kind: "draw" } };
    }
    return { ok: false, reason: "Say the move in SAN, or close with checkmate, stalemate, resignation, or an agreed draw." };
  }

  const sideToMove = prev.white ? white : black;
  if (!namesMatch(actor, sideToMove)) {
    return { ok: false, reason: sideToMove + " is to move." };
  }
  const played = playSan(prev, parsed.san);
  if (!played) return { ok: false, reason: "Illegal move: " + parsed.san.replace(/^\d+\.(?:\.\.)?\s*/, "") + " is not legal in the current position." };
  if (!samePosition(played.fen, posted)) {
    return { ok: false, reason: "The FEN does not match that move. Check the piece placement, whose turn it is, castling rights and the en-passant square." };
  }
  let result = null;
  if (isCheckmate(played.pos)) result = { outcome: prev.white ? "white" : "black", kind: "checkmate" };
  else if (isStalemate(played.pos)) result = { outcome: "draw", kind: "stalemate" };
  if (/checkmate/i.test(parsed.tail) && !(result && result.kind === "checkmate")) {
    return { ok: false, reason: "That move is not checkmate." };
  }
  if (/stalemate/i.test(parsed.tail) && !(result && result.kind === "stalemate")) {
    return { ok: false, reason: "That move is not stalemate." };
  }
  return { ok: true, result, san: played.san };
}
