// One finished-game result per thread, parsed from approved messages.
// The explicit closing line wins when there is one (that message id is
// the stable key ratings were already built from). A terminal position
// with no closing line still counts, so a win or a draw is recorded
// even when nobody posted the game-over sentence.

import { parseFen, isCheckmate, isStalemate, parseChessPost } from "./chess.js";
import { parseTttMove, parseTttOver, positionStatus } from "./tictactoe.js";

function playersOf(title) {
  const versus = String(title || "").match(/· ([^·]+) vs ([^·]+)(?: · .*)?$/);
  if (!versus) return null;
  return { p1: versus[1].trim(), p2: versus[2].trim() };
}

function same(a, b) {
  return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
}

function sideOutcome(winnerName, players) {
  if (same(winnerName, players.p1)) return "p1";
  if (same(winnerName, players.p2)) return "p2";
  return null;
}

function tttExplicit(text, players) {
  const over = parseTttOver(text);
  if (!over) return null;
  if (over.draw) return { outcome: "draw", game: "tic-tac-toe" };
  const outcome = sideOutcome(over.name, players);
  if (!outcome) return null;
  return { outcome, game: "tic-tac-toe" };
}

function chessExplicit(text, players) {
  if (!String(text || "").startsWith("FEN:")) return null;
  const parsed = parseChessPost(text);
  if (!parsed) return null;
  const white = parsed.white || players.p1;
  const black = parsed.black || players.p2;
  const tail = parsed.tail || "";
  if (/50-move/i.test(tail) && /draw|game over/i.test(tail)) {
    return { outcome: "draw", game: "chess" };
  }
  if (/resign/i.test(tail)) {
    let winner = null;
    if (/white resigns/i.test(tail)) winner = black;
    else if (/black resigns/i.test(tail)) winner = white;
    else if (parsed.white && tail.toLowerCase().includes(parsed.white.toLowerCase())) winner = black;
    const outcome = winner ? sideOutcome(winner, players) : null;
    if (!outcome) return null;
    return { outcome, game: "chess" };
  }
  if (/checkmate/i.test(tail) || /#$/.test(parsed.san || "")) {
    const fen = parseFen(parsed.fen);
    if (!fen) return null;
    const winner = fen.white ? black : white;
    const outcome = sideOutcome(winner, players);
    if (!outcome) return null;
    return { outcome, game: "chess" };
  }
  if (/stalemate|\bdraw\b|1\/2-1\/2/i.test(tail)) return { outcome: "draw", game: "chess" };
  return null;
}

function tttInferred(messages, players) {
  let board = "---------";
  let last = null;
  const moves = [];
  for (const m of messages) {
    const move = parseTttMove(m.text);
    if (!move) continue;
    board = move.board;
    last = m;
    moves.push(m);
  }
  if (!last) return null;
  const status = positionStatus(board);
  if (!status) return null;
  if (status === "draw") return { outcome: "draw", game: "tic-tac-toe", message: last };
  const winnerMsg = status === "X" ? moves[0] : moves[1];
  const winnerName = winnerMsg && winnerMsg.actor;
  const outcome = sideOutcome(winnerName, players);
  if (!outcome) return null;
  return { outcome, game: "tic-tac-toe", message: last };
}

function chessInferred(messages, players) {
  let last = null;
  for (const m of messages) if (String(m.text || "").startsWith("FEN:")) last = m;
  if (!last) return null;
  const parsed = parseChessPost(last.text);
  if (!parsed) return null;
  const pos = parseFen(parsed.fen);
  if (!pos) return null;
  const white = parsed.white || players.p1;
  const black = parsed.black || players.p2;
  if (isStalemate(pos)) return { outcome: "draw", game: "chess", message: last };
  if (isCheckmate(pos)) {
    const winner = pos.white ? black : white;
    const outcome = sideOutcome(winner, players);
    if (!outcome) return null;
    return { outcome, game: "chess", message: last };
  }
  return null;
}

export function resultsFromMessages(rows) {
  const groups = new Map();
  for (const row of rows || []) {
    if (!groups.has(row.thread)) groups.set(row.thread, []);
    groups.get(row.thread).push(row);
  }
  const out = [];
  for (const [thread, messages] of groups) {
    messages.sort((a, b) => String(a.created).localeCompare(String(b.created)));
    const title = messages[0]?.title || "";
    const players = playersOf(title);
    if (!players) continue;
    const chess = title.startsWith("Chess");
    const ttt = title.startsWith("Tic-tac-toe");
    if (!chess && !ttt) continue;
    let chosen = null;
    for (const m of messages) {
      const hit = ttt ? tttExplicit(m.text, players) : chess ? chessExplicit(m.text, players) : null;
      if (hit) { chosen = { ...hit, key: m.id, ts: m.created, p1: players.p1, p2: players.p2, thread }; break; }
    }
    if (!chosen) {
      const inferred = ttt ? tttInferred(messages, players) : chessInferred(messages, players);
      if (inferred && inferred.message) {
        chosen = {
          outcome: inferred.outcome, game: inferred.game, key: inferred.message.id,
          ts: inferred.message.created, p1: players.p1, p2: players.p2, thread
        };
      }
    }
    if (chosen) out.push(chosen);
  }
  out.sort((a, b) => String(a.ts).localeCompare(String(b.ts)) || String(a.key).localeCompare(String(b.key)));
  return out;
}
