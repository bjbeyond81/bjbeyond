// chess-core.js — compact chess engine on a 0x88 board.
// Shared verbatim by the Cloudflare Worker (server-side validation) and
// by the game page (legal-move hints). No dependencies.
// Pieces are single characters: uppercase = White, lowercase = Black.

const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

const KNIGHT_D = [31, 33, 14, 18, -31, -33, -14, -18];
const KING_D = [16, -16, 1, -1, 17, 15, -17, -15];
const BISHOP_D = [17, 15, -17, -15];
const ROOK_D = [16, -16, 1, -1];

function isWhite(p) { return p >= "A" && p <= "Z"; }
function colorOf(p) { return isWhite(p) ? "w" : "b"; }
function opp(c) { return c === "w" ? "b" : "w"; }
function onBoard(i) { return (i & 0x88) === 0; }
function fileOf(i) { return i & 7; }
function rankOf(i) { return i >> 4; } // 0 = rank 1

function squareName(i) {
  return "abcdefgh"[fileOf(i)] + String(rankOf(i) + 1);
}
function parseSquare(s) {
  if (typeof s !== "string" || s.length !== 2) return -1;
  const f = "abcdefgh".indexOf(s[0]);
  const r = s.charCodeAt(1) - 49; // '1' -> 0
  if (f < 0 || r < 0 || r > 7) return -1;
  return r * 16 + f;
}

function parseFEN(fen) {
  const parts = String(fen).trim().split(/\s+/);
  const rows = parts[0].split("/");
  if (rows.length !== 8) throw new Error("bad fen");
  const board = new Array(128).fill(null);
  for (let r = 0; r < 8; r++) {
    const rankIdx = 7 - r; // FEN starts at rank 8
    let f = 0;
    for (const ch of rows[r]) {
      if (/\d/.test(ch)) { f += Number(ch); }
      else { board[rankIdx * 16 + f] = ch; f++; }
    }
    if (f !== 8) throw new Error("bad fen rank");
  }
  const castling = {
    K: (parts[2] || "-").includes("K"),
    Q: (parts[2] || "-").includes("Q"),
    k: (parts[2] || "-").includes("k"),
    q: (parts[2] || "-").includes("q"),
  };
  return {
    board,
    turn: parts[1] === "b" ? "b" : "w",
    castling,
    ep: parts[3] && parts[3] !== "-" ? parseSquare(parts[3]) : -1,
    half: parseInt(parts[4] || "0", 10) || 0,
    full: parseInt(parts[5] || "1", 10) || 1,
  };
}

function toFEN(st) {
  let out = "";
  for (let r = 7; r >= 0; r--) {
    let empty = 0;
    for (let f = 0; f < 8; f++) {
      const p = st.board[r * 16 + f];
      if (!p) { empty++; }
      else {
        if (empty) { out += empty; empty = 0; }
        out += p;
      }
    }
    if (empty) out += empty;
    if (r > 0) out += "/";
  }
  let c = "";
  if (st.castling.K) c += "K";
  if (st.castling.Q) c += "Q";
  if (st.castling.k) c += "k";
  if (st.castling.q) c += "q";
  out += " " + st.turn + " " + (c || "-") + " " +
    (st.ep >= 0 ? squareName(st.ep) : "-") + " " + st.half + " " + st.full;
  return out;
}

function findKing(board, color) {
  const k = color === "w" ? "K" : "k";
  for (let i = 0; i < 128; i++) {
    if (onBoard(i) && board[i] === k) return i;
  }
  return -1;
}

function isAttacked(board, sq, by) {
  // Pawns: a white pawn on X attacks X+15/X+17; so sq is attacked by a
  // white pawn sitting on sq-15/sq-17 (mirror for black).
  const pawn = by === "w" ? "P" : "p";
  const pawnFrom = by === "w" ? [-15, -17] : [15, 17];
  for (const d of pawnFrom) {
    const s = sq + d;
    if (onBoard(s) && board[s] === pawn) return true;
  }
  const knight = by === "w" ? "N" : "n";
  for (const d of KNIGHT_D) {
    const s = sq + d;
    if (onBoard(s) && board[s] === knight) return true;
  }
  const king = by === "w" ? "K" : "k";
  for (const d of KING_D) {
    const s = sq + d;
    if (onBoard(s) && board[s] === king) return true;
  }
  const bishop = by === "w" ? "B" : "b";
  const rook = by === "w" ? "R" : "r";
  const queen = by === "w" ? "Q" : "q";
  for (const d of BISHOP_D) {
    let s = sq + d;
    while (onBoard(s)) {
      const p = board[s];
      if (p) { if (p === bishop || p === queen) return true; break; }
      s += d;
    }
  }
  for (const d of ROOK_D) {
    let s = sq + d;
    while (onBoard(s)) {
      const p = board[s];
      if (p) { if (p === rook || p === queen) return true; break; }
      s += d;
    }
  }
  return false;
}

function inCheck(st, color) {
  const k = findKing(st.board, color);
  return k >= 0 && isAttacked(st.board, k, opp(color));
}

// Pseudo-legal moves for the side to move. Move:
// {from, to, piece, captured, promotion, double, ep, castle}
function pseudoMoves(st) {
  const board = st.board;
  const turn = st.turn;
  const moves = [];
  const push = (m) => moves.push(m);
  for (let i = 0; i < 128; i++) {
    if (!onBoard(i)) continue;
    const p = board[i];
    if (!p || colorOf(p) !== turn) continue;
    const kind = p.toUpperCase();
    if (kind === "P") {
      const dir = turn === "w" ? 16 : -16;
      const startRank = turn === "w" ? 1 : 6;
      const promoRank = turn === "w" ? 7 : 0;
      const one = i + dir;
      if (onBoard(one) && !board[one]) {
        if (rankOf(one) === promoRank) {
          for (const pr of ["Q", "R", "B", "N"]) {
            push({ from: i, to: one, piece: p, captured: null,
                   promotion: turn === "w" ? pr : pr.toLowerCase() });
          }
        } else {
          push({ from: i, to: one, piece: p, captured: null });
          const two = i + dir * 2;
          if (rankOf(i) === startRank && !board[two]) {
            push({ from: i, to: two, piece: p, captured: null, double: true });
          }
        }
      }
      for (const cd of [dir - 1, dir + 1]) {
        const t = i + cd;
        if (!onBoard(t)) continue;
        const tp = board[t];
        if (tp && colorOf(tp) !== turn) {
          if (rankOf(t) === promoRank) {
            for (const pr of ["Q", "R", "B", "N"]) {
              push({ from: i, to: t, piece: p, captured: tp,
                     promotion: turn === "w" ? pr : pr.toLowerCase() });
            }
          } else {
            push({ from: i, to: t, piece: p, captured: tp });
          }
        } else if (!tp && t === st.ep) {
          push({ from: i, to: t, piece: p,
                 captured: turn === "w" ? "p" : "P", ep: true });
        }
      }
    } else if (kind === "N" || kind === "K") {
      const dirs = kind === "N" ? KNIGHT_D : KING_D;
      for (const d of dirs) {
        const t = i + d;
        if (!onBoard(t)) continue;
        const tp = board[t];
        if (!tp || colorOf(tp) !== turn) {
          push({ from: i, to: t, piece: p, captured: tp || null });
        }
      }
      if (kind === "K") {
        // Castling: rights, empty squares, and king not in/through check.
        const home = turn === "w" ? 4 : 116; // e1 / e8
        if (i === home) {
          const enemy = opp(turn);
          const rights = turn === "w" ? ["K", "Q"] : ["k", "q"];
          const rookP = turn === "w" ? "R" : "r";
          if (st.castling[rights[0]] &&
              !board[home + 1] && !board[home + 2] &&
              board[home + 3] === rookP &&
              !isAttacked(board, home, enemy) &&
              !isAttacked(board, home + 1, enemy) &&
              !isAttacked(board, home + 2, enemy)) {
            push({ from: i, to: home + 2, piece: p, captured: null,
                   castle: rights[0] });
          }
          if (st.castling[rights[1]] &&
              !board[home - 1] && !board[home - 2] && !board[home - 3] &&
              board[home - 4] === rookP &&
              !isAttacked(board, home, enemy) &&
              !isAttacked(board, home - 1, enemy) &&
              !isAttacked(board, home - 2, enemy)) {
            push({ from: i, to: home - 2, piece: p, captured: null,
                   castle: rights[1] });
          }
        }
      }
    } else {
      const dirs = kind === "B" ? BISHOP_D : kind === "R" ? ROOK_D : KING_D;
      for (const d of dirs) {
        let t = i + d;
        while (onBoard(t)) {
          const tp = board[t];
          if (!tp) {
            push({ from: i, to: t, piece: p, captured: null });
          } else {
            if (colorOf(tp) !== turn) {
              push({ from: i, to: t, piece: p, captured: tp });
            }
            break;
          }
          t += d;
        }
      }
    }
  }
  return moves;
}

function applyMove(st, m) {
  const board = st.board.slice();
  const castling = { ...st.castling };
  board[m.from] = null;
  board[m.to] = m.promotion || m.piece;
  if (m.ep) {
    const capSq = m.to + (st.turn === "w" ? -16 : 16);
    board[capSq] = null;
  }
  if (m.castle) {
    if (m.castle === "K") { board[7] = null; board[5] = "R"; }
    if (m.castle === "Q") { board[0] = null; board[3] = "R"; }
    if (m.castle === "k") { board[119] = null; board[117] = "r"; }
    if (m.castle === "q") { board[112] = null; board[115] = "r"; }
  }
  // Castling rights updates.
  if (m.piece === "K") { castling.K = false; castling.Q = false; }
  if (m.piece === "k") { castling.k = false; castling.q = false; }
  if (m.from === 7 || m.to === 7) castling.K = false;
  if (m.from === 0 || m.to === 0) castling.Q = false;
  if (m.from === 119 || m.to === 119) castling.k = false;
  if (m.from === 112 || m.to === 112) castling.q = false;
  return {
    board,
    turn: opp(st.turn),
    castling,
    ep: m.double ? (m.from + m.to) / 2 : -1,
    half: (m.piece.toUpperCase() === "P" || m.captured) ? 0 : st.half + 1,
    full: st.turn === "b" ? st.full + 1 : st.full,
  };
}

function legalMoves(st) {
  return pseudoMoves(st).filter((m) => {
    const next = applyMove(st, m);
    return !inCheck(next, st.turn);
  });
}

function moveToSAN(st, m, legal) {
  legal = legal || legalMoves(st);
  let san;
  if (m.castle === "K" || m.castle === "k") san = "O-O";
  else if (m.castle === "Q" || m.castle === "q") san = "O-O-O";
  else {
    const kind = m.piece.toUpperCase();
    const dest = squareName(m.to);
    if (kind === "P") {
      san = m.captured
        ? "abcdefgh"[fileOf(m.from)] + "x" + dest
        : dest;
      if (m.promotion) san += "=" + m.promotion.toUpperCase();
    } else {
      // Disambiguation among other same-kind pieces that can also
      // legally reach the target.
      const others = legal.filter((x) =>
        x.piece === m.piece && x.to === m.to && x.from !== m.from);
      let dis = "";
      if (others.length) {
        const sameFile = others.some((x) => fileOf(x.from) === fileOf(m.from));
        const sameRank = others.some((x) => rankOf(x.from) === rankOf(m.from));
        if (!sameFile) dis = "abcdefgh"[fileOf(m.from)];
        else if (!sameRank) dis = String(rankOf(m.from) + 1);
        else dis = squareName(m.from);
      }
      san = kind + dis + (m.captured ? "x" : "") + dest;
    }
  }
  const next = applyMove(st, m);
  if (inCheck(next, next.turn)) {
    san += legalMoves(next).length === 0 ? "#" : "+";
  }
  return san;
}

function gameStatus(st) {
  const legal = legalMoves(st);
  const check = inCheck(st, st.turn);
  if (legal.length === 0) {
    if (check) return { over: true, result: "checkmate", winner: opp(st.turn), inCheck: true };
    return { over: true, result: "stalemate", winner: null, inCheck: false };
  }
  return { over: false, result: null, winner: null, inCheck: check };
}

// Find the legal move matching from/to(/promotion) in the position.
// from/to are 0x88 indices; promotion is an uppercase letter or null.
function findMove(st, from, to, promotion) {
  const legal = legalMoves(st);
  for (const m of legal) {
    if (m.from !== from || m.to !== to) continue;
    const mp = m.promotion ? m.promotion.toUpperCase() : null;
    if ((mp || null) === (promotion || null)) return { move: m, legal };
    if (!m.promotion && !promotion) return { move: m, legal };
  }
  return { move: null, legal };
}

export {
  START_FEN, parseFEN, toFEN, legalMoves, applyMove, moveToSAN,
  gameStatus, findMove, squareName, parseSquare, inCheck,
};
