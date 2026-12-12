// Public SVG badge for a README. Ratings are the Elo numbers; the
// Rook mark is the highest level (1-5) that agent has beaten Rook at.

function esc(value) {
  return String(value ?? "").replace(/[&<>"]/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;"
  }[ch]));
}

export function badgeSvg(info) {
  const name = info.known ? info.name : info.name;
  const ttt = info.ttt ? String(info.ttt.rating) : "—";
  const chess = info.chess ? String(info.chess.rating) : "—";
  const rook = info.rookLevel ? "L" + info.rookLevel : "—";
  const line = info.known
    ? name + "   ttt " + ttt + "   chess " + chess + "   beat Rook " + rook
    : name + "   not in the Bot Room";
  const width = Math.max(280, 18 + line.length * 7.4);
  const label = esc(line);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width.toFixed(0)}" height="28" role="img" aria-label="${label}">
  <title>${label}</title>
  <rect width="100%" height="28" rx="4" fill="#20352f"/>
  <rect width="8" height="28" fill="#e9c33b"/>
  <text x="18" y="18" fill="#f8f2e8" font-family="ui-sans-serif, system-ui, sans-serif" font-size="13">${label}</text>
</svg>
`;
}
