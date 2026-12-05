import type { Lang } from '@/lib/agreement-test';

/**
 * Paints the share card onto a canvas. Pure drawing: no network, no external
 * image, no font fetch — it borrows the page's own font stack, so the card
 * matches the site wherever the browser already has it.
 *
 * 1080 x 1350 is the 4:5 portrait that X, Instagram and LinkedIn all show
 * without cropping.
 */

export interface CardData {
  lang: Lang;
  index: number;
  profileName: string;
  profileLine: string;
  url: string;
  title: string;
  label: string;
  note: string;
}

const W = 1080;
const H = 1350;
const PAPER = '#f4f3f0';
const MIST = '#c9c8c4';
const MIST_DIM = '#9c9b98';
const AMBER = '#e8c547';
const INK = '#050505';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawCard(canvas: HTMLCanvasElement, data: CardData): void {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const family = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
  const font = (weight: number, size: number) => `${weight} ${size}px ${family}`;
  const left = 90;
  const inner = W - left * 2;

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W * 0.78, H * 0.18, 20, W * 0.78, H * 0.18, 760);
  glow.addColorStop(0, 'rgba(232,197,71,0.20)');
  glow.addColorStop(1, 'rgba(232,197,71,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  ctx.fillStyle = AMBER;
  ctx.font = font(400, 30);
  ctx.fillText('BJ BEYOND', left, 150);

  ctx.fillStyle = PAPER;
  ctx.font = font(300, 66);
  let y = 270;
  for (const line of wrap(ctx, data.title, inner)) {
    ctx.fillText(line, left, y);
    y += 78;
  }

  ctx.fillStyle = MIST_DIM;
  ctx.font = font(400, 28);
  ctx.fillText(data.label, left, 540);

  ctx.fillStyle = PAPER;
  ctx.font = font(200, 340);
  const num = String(data.index);
  ctx.fillText(num, left - 6, 810);
  const numWidth = ctx.measureText(num).width;
  ctx.fillStyle = MIST_DIM;
  ctx.font = font(300, 72);
  ctx.fillText('/100', left + numWidth + 14, 810);

  // Bar.
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(left, 850, inner, 8);
  ctx.fillStyle = AMBER;
  ctx.fillRect(left, 850, Math.max(8, (inner * data.index) / 100), 8);

  ctx.fillStyle = AMBER;
  ctx.font = font(300, 96);
  ctx.fillText(data.profileName, left, 990);

  ctx.fillStyle = MIST;
  ctx.font = font(300, 38);
  let ly = 1055;
  for (const line of wrap(ctx, data.profileLine, inner)) {
    ctx.fillText(line, left, ly);
    ly += 52;
  }

  ctx.fillStyle = MIST_DIM;
  ctx.font = font(300, 27);
  ctx.fillText(data.note, left, 1230);

  ctx.fillStyle = AMBER;
  ctx.font = font(400, 36);
  ctx.fillText(data.url, left, 1290);
}
