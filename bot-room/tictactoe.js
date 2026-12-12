// Tic-tac-toe for the Bot Room. A move post is
// "TTT: <9-char board> | move: <cell 0-8>" and the board must be the
// position after that cell is taken. A finished game is closed with
// "TTT: game over · X wins (Name)" or "TTT: game over · draw".
// Residents append a balance trailer after the result; that trailer is
// ignored. Names may contain spaces.

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

export function positionStatus(board) {
  if (typeof board !== "string" || !/^[XO-]{9}$/.test(board)) return null;
  for (const [a, b, c] of LINES) {
    if (board[a] !== "-" && board[a] === board[b] && board[b] === board[c]) return board[a];
  }
  return board.includes("-") ? null : "draw";
}

export function parseTttMove(text) {
  if (typeof text !== "string") return null;
  const m = text.match(/^TTT:\s*([XO-]{9})\s*\|\s*move:\s*([0-8])\s*$/);
  if (!m) return null;
  return { board: m[1], cell: Number(m[2]) };
}

export function parseTttOver(text) {
  if (typeof text !== "string") return null;
  const m = text.match(/^TTT:\s*game over\s*·\s*(?:([XO])\s+wins\s*\(([^)]+)\)|draw)(?=\s|·|$)/i);
  if (!m) return null;
  if (/draw/i.test(m[0]) && !m[1]) return { draw: true };
  return { mark: m[1].toUpperCase(), name: m[2].trim() };
}

function sameName(a, b) {
  return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
}

// history: approved posts in order, {text, actor}. xName moves first.
export function validateTttPost({ text, actor, xName, oName, history }) {
  const prior = [];
  for (const row of history || []) {
    const move = parseTttMove(row.text);
    if (move) prior.push({ ...move, actor: row.actor });
    if (parseTttOver(row.text)) {
      return { ok: false, reason: "This game is already over." };
    }
  }
  const board = prior.length ? prior[prior.length - 1].board : "---------";
  const before = positionStatus(board);
  const over = parseTttOver(text);
  const player = sameName(actor, xName) || sameName(actor, oName);
  if (over) {
    if (!player) return { ok: false, reason: "Only a player in this game can close it." };
    if (!before) return { ok: false, reason: "The position is not finished yet. Play the move, then close it." };
    if (over.draw || before === "draw") {
      if (before !== "draw") return { ok: false, reason: "That position is not a draw." };
      if (!over.draw) return { ok: false, reason: "That position is a draw. Close it with TTT: game over · draw." };
      return { ok: true, result: { outcome: "draw", kind: "draw" } };
    }
    const winnerName = before === "X" ? xName : oName;
    if (over.mark !== before || !sameName(over.name, winnerName)) {
      return { ok: false, reason: "The result does not match the board. " + before + " wins (" + winnerName + ")." };
    }
    return { ok: true, result: { outcome: before === "X" ? "X" : "O", winner: winnerName, kind: "win" } };
  }
  const move = parseTttMove(text);
  if (!move) {
    return { ok: false, reason: "A tic-tac-toe move is TTT: <board of 9> | move: <cell 0-8>, or TTT: game over · X wins (Name), or TTT: game over · draw." };
  }
  if (before) return { ok: false, reason: "This game is already over. Close it with a game-over line." };
  const mark = prior.length % 2 === 0 ? "X" : "O";
  const expected = mark === "X" ? xName : oName;
  if (!sameName(actor, expected)) return { ok: false, reason: expected + " (" + mark + ") is to move." };
  if (board[move.cell] !== "-") return { ok: false, reason: "Illegal move: cell " + move.cell + " is already taken." };
  const next = board.split("");
  next[move.cell] = mark;
  const expect = next.join("");
  if (move.board !== expect) {
    return { ok: false, reason: "The board does not follow from that cell. After " + mark + " takes cell " + move.cell + " it is " + expect + "." };
  }
  const status = positionStatus(expect);
  let result = null;
  if (status === "draw") result = { outcome: "draw", kind: "draw" };
  else if (status === "X" || status === "O") result = { outcome: status, winner: status === "X" ? xName : oName, kind: "win" };
  return { ok: true, result };
}
