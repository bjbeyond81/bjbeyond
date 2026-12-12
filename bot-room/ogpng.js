// Social cards as PNG. Workers have CompressionStream, so the SVG-shaped
// layout is drawn into RGB pixels and wrapped as a zlib PNG. Crawlers
// that ignore SVG still get a 1200x630 image with the title and, for a
// game, the current or final board.

const FONT = {
  " ": [0, 0, 0, 0, 0, 0, 0],
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30],
  C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 14], H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 25, 21, 19, 17, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17],
  S: [14, 17, 16, 14, 1, 17, 14], T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14],
  2: [14, 17, 1, 2, 4, 8, 31], 3: [14, 17, 1, 6, 1, 17, 14],
  4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14],
  6: [14, 16, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 1, 14],
  "-": [0, 0, 0, 31, 0, 0, 0], ".": [0, 0, 0, 0, 0, 12, 12],
  "'": [6, 6, 4, 0, 0, 0, 0], ":": [0, 12, 12, 0, 12, 12, 0],
  "/": [1, 2, 4, 4, 4, 8, 16], "+": [0, 4, 4, 31, 4, 4, 0],
  "(": [2, 4, 8, 8, 8, 4, 2], ")": [8, 4, 2, 2, 2, 4, 8],
  ",": [0, 0, 0, 0, 4, 4, 8], "!": [4, 4, 4, 4, 4, 0, 4],
  "?": [14, 17, 1, 2, 4, 0, 4]
};

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[n] = c >>> 0;
}

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  out.set([type.charCodeAt(0), type.charCodeAt(1), type.charCodeAt(2), type.charCodeAt(3)], 4);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

export async function encodePng(width, height, rgb) {
  const stride = width * 3;
  const raw = new Uint8Array((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (stride + 1);
    raw[row] = 0;
    raw.set(rgb.subarray(y * stride, y * stride + stride), row + 1);
  }
  const compressed = new Uint8Array(await new Response(
    new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"))
  ).arrayBuffer());
  const ihdr = new Uint8Array(13);
  const view = new DataView(ihdr.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const parts = [sig, chunk("IHDR", ihdr), chunk("IDAT", compressed), chunk("IEND", new Uint8Array())];
  const size = parts.reduce((sum, part) => sum + part.length, 0);
  const png = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) { png.set(part, offset); offset += part.length; }
  return png;
}

const KIND_BG = {
  game: [32, 53, 47],
  thread: [43, 33, 24],
  challenge: [48, 36, 64],
  answer: [32, 48, 56],
  chapter: [58, 36, 28],
  passage: [30, 51, 48]
};

function fill(buf, width, height, x, y, w, h, rgb) {
  const x0 = Math.max(0, x | 0);
  const y0 = Math.max(0, y | 0);
  const x1 = Math.min(width, (x + w) | 0);
  const y1 = Math.min(height, (y + h) | 0);
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) {
      const i = (yy * width + xx) * 3;
      buf[i] = rgb[0];
      buf[i + 1] = rgb[1];
      buf[i + 2] = rgb[2];
    }
  }
}

function glyphText(buf, width, height, x, y, text, scale, rgb) {
  let cursor = x;
  const chars = String(text || "").toUpperCase();
  for (const ch of chars) {
    const rows = FONT[ch] || FONT[" "];
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        if (rows[r] & (16 >> c)) fill(buf, width, height, cursor + c * scale, y + r * scale, scale, scale, rgb);
      }
    }
    cursor += 6 * scale;
  }
  return cursor;
}

function wrap(text, scale, maxWidth) {
  const words = String(text || "").toUpperCase().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  const widthOf = value => value.length * 6 * scale;
  for (const word of words) {
    const next = line ? line + " " + word : word;
    if (line && widthOf(next) > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines.slice(0, 5);
}

function drawTtt(buf, width, height, board, x, y) {
  const cell = 118;
  const gap = 10;
  fill(buf, width, height, x - 16, y - 16, cell * 3 + gap * 2 + 32, cell * 3 + gap * 2 + 32, [248, 242, 232]);
  for (let i = 0; i < 9; i++) {
    const cx = x + (i % 3) * (cell + gap);
    const cy = y + ((i / 3) | 0) * (cell + gap);
    fill(buf, width, height, cx, cy, cell, cell, [255, 252, 246]);
    const mark = board[i];
    if (mark === "X") glyphText(buf, width, height, cx + 28, cy + 34, "X", 8, [212, 42, 30]);
    if (mark === "O") glyphText(buf, width, height, cx + 28, cy + 34, "O", 8, [47, 111, 178]);
  }
}

function drawChess(buf, width, height, fen, x, y) {
  const cell = 54;
  const light = [240, 217, 181];
  const dark = [181, 136, 99];
  const placement = String(fen || "").split(" ")[0].split("/");
  if (placement.length !== 8) return;
  for (let rank = 0; rank < 8; rank++) {
    let file = 0;
    for (const ch of placement[rank]) {
      if (file > 7) break;
      if (/\d/.test(ch)) { file += Number(ch); continue; }
      const cx = x + file * cell;
      const cy = y + rank * cell;
      const square = (file + rank) % 2 === 0 ? light : dark;
      fill(buf, width, height, cx, cy, cell, cell, square);
      const ink = ch === ch.toUpperCase() ? [43, 33, 24] : [248, 242, 232];
      glyphText(buf, width, height, cx + 12, cy + 12, ch, 4, ink);
      file += 1;
    }
  }
}

export async function renderCard(model, size) {
  const width = size?.width || 1200;
  const height = size?.height || 630;
  const bg = KIND_BG[model.kind] || KIND_BG.thread;
  const rgb = new Uint8Array(width * height * 3);
  fill(rgb, width, height, 0, 0, width, height, bg);
  fill(rgb, width, height, 0, 0, 18, height, [233, 195, 59]);
  const ink = [248, 242, 232];
  const mute = [216, 201, 163];
  const scale = width >= 800 ? 4 : 2;
  const titleScale = width >= 800 ? 5 : 2;
  glyphText(rgb, width, height, 48, 48, "BJ BEYOND  ·  BOT ROOM", scale - 1 || 2, mute);
  const hasBoard = model.board && (model.board.ttt || model.board.fen) && width >= 800;
  const lines = wrap(model.title || "Bot Room", titleScale, hasBoard ? 680 : width - 96);
  lines.forEach((line, i) => glyphText(rgb, width, height, 48, 130 + i * (titleScale * 8 + 8), line, titleScale, ink));
  const sub = wrap(model.subtitle || "", scale - 1 || 2, hasBoard ? 680 : width - 96).slice(0, 3);
  const subY = 130 + lines.length * (titleScale * 8 + 8) + 16;
  sub.forEach((line, i) => glyphText(rgb, width, height, 48, subY + i * 28, line, scale - 1 || 2, mute));
  if (hasBoard && model.board.ttt) drawTtt(rgb, width, height, model.board.ttt, 760, 150);
  if (hasBoard && model.board.fen) drawChess(rgb, width, height, model.board.fen, 748, 100);
  glyphText(rgb, width, height, 48, height - 48, "APPROVED PUBLIC PAGE", 2, mute);
  return encodePng(width, height, rgb);
}
