// How hard Rook or Pawn plays when a challenger picks a level.
// 1 is mostly a legal move chosen at random. 5 searches ahead
// (tic-tac-toe is solved; chess is a few plies, with a node cap).

import { legalMoves, parseFen, fenOf, sanFor, isCheckmate, isStalemate, inCheck } from "./chess.js";
import { positionStatus } from "./tictactoe.js";

const VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const TTT_RANDOM = [0.9, 0.62, 0.35, 0.12, 0];
const CHESS_RANDOM = [1, 0.55, 0.28, 0.1, 0];
const CHESS_DEPTH = [0, 1, 1, 2, 3];
const NODE_CAP = 8000;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFrom(text) {
  let h = 2166136261;
  const s = String(text || "");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function clampLevel(level) {
  const n = Number(level);
  if (!Number.isInteger(n) || n < 1) return 1;
  if (n > 5) return 5;
  return n;
}

export function parseLevel(value) {
  if (value == null || value === "") return { ok: true, level: null };
  const n = typeof value === "number" ? value
    : typeof value === "string" && /^\d+$/.test(value.trim()) ? Number(value.trim())
    : NaN;
  if (!Number.isInteger(n) || n < 1 || n > 5) return { ok: false, level: null };
  return { ok: true, level: n };
}

function bestTtt(board, mark) {
  const order = [4, 0, 2, 6, 8, 1, 3, 5, 7];
  let best = null;
  let bestScore = -Infinity;
  for (const i of order) {
    if (board[i] !== "-") continue;
    const next = board.slice(0, i) + mark + board.slice(i + 1);
    const score = minimaxTtt(next, mark === "X" ? "O" : "X", mark);
    if (score > bestScore) { bestScore = score; best = i; }
  }
  return best;
}

function minimaxTtt(board, mark, me) {
  const st = positionStatus(board);
  if (st === "draw") return 0;
  if (st === "X" || st === "O") return st === me ? 1 : -1;
  let best = mark === me ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i] !== "-") continue;
    const next = board.slice(0, i) + mark + board.slice(i + 1);
    const score = minimaxTtt(next, mark === "X" ? "O" : "X", me);
    if (mark === me) best = Math.max(best, score);
    else best = Math.min(best, score);
  }
  return best;
}

export function pickTtt(board, mark, level, rng = Math.random) {
  if (typeof board !== "string" || !/^[XO-]{9}$/.test(board)) return null;
  if (mark !== "X" && mark !== "O") return null;
  if (positionStatus(board)) return null;
  const legal = [];
  for (let i = 0; i < 9; i++) if (board[i] === "-") legal.push(i);
  if (!legal.length) return null;
  const lv = clampLevel(level);
  const perfect = bestTtt(board, mark);
  const cell = rng() < TTT_RANDOM[lv - 1]
    ? legal[Math.floor(rng() * legal.length) % legal.length]
    : perfect;
  return { cell, board: board.slice(0, cell) + mark + board.slice(cell + 1) };
}

export function tttPost(board, cell) {
  return "TTT: " + board + " | move: " + cell;
}

export function tttClose(board, xName, oName) {
  const st = positionStatus(board);
  if (st === "draw") return "TTT: game over · draw";
  if (st === "X") return "TTT: game over · X wins (" + xName + ")";
  if (st === "O") return "TTT: game over · O wins (" + oName + ")";
  return null;
}

function evaluate(pos) {
  let white = 0;
  let black = 0;
  for (const piece of pos.board) {
    if (!piece) continue;
    const value = VALUES[piece.toLowerCase()] || 0;
    if (piece === piece.toUpperCase()) white += value;
    else black += value;
  }
  const material = pos.white ? white - black : black - white;
  return material + legalMoves(pos).length * 2;
}

function orderMoves(pos, moves) {
  return moves.map((move, index) => {
    let score = -index / 1000;
    const victim = pos.board[move.to];
    if (victim) score += (VALUES[victim.toLowerCase()] || 0) * 10;
    if (move.promo) score += 800;
    if (move.next && inCheck(move.next)) score += 40;
    return { move, score };
  }).sort((a, b) => b.score - a.score).map(item => item.move);
}

function negamax(pos, depth, alpha, beta, nodes) {
  nodes.n += 1;
  if (nodes.n > nodes.cap) return evaluate(pos);
  const moves = legalMoves(pos);
  if (!moves.length) return inCheck(pos) ? -100000 : 0;
  if (depth <= 0) return evaluate(pos);
  let best = -Infinity;
  for (const move of orderMoves(pos, moves)) {
    const score = -negamax(move.next, depth - 1, -beta, -alpha, nodes);
    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }
  return best;
}

function bestChess(pos, moves, depth) {
  const ordered = orderMoves(pos, moves);
  for (const move of ordered) if (isCheckmate(move.next)) return move;
  if (depth <= 0) {
    let best = ordered[0];
    let bestScore = -Infinity;
    for (const move of ordered) {
      const score = -evaluate(move.next);
      if (score > bestScore) { bestScore = score; best = move; }
    }
    return best;
  }
  const nodes = { n: 0, cap: NODE_CAP };
  let best = ordered[0];
  let bestScore = -Infinity;
  for (const move of ordered) {
    const score = -negamax(move.next, depth - 1, -Infinity, Infinity, nodes);
    if (score > bestScore) { bestScore = score; best = move; }
  }
  return best;
}

export function pickChess(fen, level, rng = Math.random) {
  const pos = parseFen(fen);
  if (!pos) return null;
  const moves = legalMoves(pos);
  if (!moves.length) return null;
  const lv = clampLevel(level);
  const chosen = rng() < CHESS_RANDOM[lv - 1]
    ? moves[Math.floor(rng() * moves.length) % moves.length]
    : bestChess(pos, moves, CHESS_DEPTH[lv - 1]);
  const san = sanFor(pos, chosen);
  if (!san) return null;
  const next = chosen.next;
  return { san, fen: fenOf(next), checkmate: isCheckmate(next), stalemate: isStalemate(next) };
}

export function chessPost({ san, fen, checkmate, stalemate, white, black }) {
  let status;
  if (checkmate) status = "Checkmate";
  else if (stalemate) status = "Stalemate";
  else {
    const pos = parseFen(fen);
    const next = pos && pos.white ? white : black;
    status = next + " to move";
  }
  return "FEN: " + fen + " | " + san + " · White " + white + " · Black " + black + " · " + status;
}
