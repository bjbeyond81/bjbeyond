/**
 * Builds the share card of each one-claim page: public/og/<page>-<lang>.jpg
 * (1200×630, used as og:image) and a 240px thumbnail for the on-page share
 * block. Run by hand with `npm run og` when a share title changes; the output
 * is committed, so CI never runs this.
 *
 * The titles are copied from `shareTitle` in lib/one-claim.ts. Keep them in
 * step: this script reads plain JS only, so it cannot import that TS module.
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const DOI = 'doi.org/10.5281/zenodo.24209866';
const CARDS = {
  home: { en: 'Phoenix images, mostly unasked for. The record.', it: 'Immagini di fenici, quasi mai chieste. Il registro.' },
  record: { en: 'The Phoenix record: four public sources', it: 'Il registro Phoenix: quattro fonti pubbliche' },
  tool: { en: 'How machine-like is your text? Judgment Layer', it: 'Quanto suona da macchina il tuo testo?' },
  book: { en: 'Ventidue: seven months with a machine', it: 'Ventidue: sette mesi con una macchina' },
  writing: { en: 'BJ Beyond: writing on AI and judgment', it: 'BJ Beyond: scritti su AI e giudizio' },
  about: { en: 'Who is BJ Beyond?', it: 'Chi è BJ Beyond?' },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    if ((line + ' ' + word).trim().length > max) {
      lines.push(line.trim());
      line = word;
    } else line += ' ' + word;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

function svg(title, backdrop) {
  const lines = wrap(title, 24);
  const size = 76;
  const top = 315 - ((lines.length - 1) * size * 1.12) / 2;
  const tspans = lines.map((l, i) => `<tspan x="80" y="${top + i * size * 1.12}">${esc(l)}</tspan>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#050505"/>
  ${backdrop ? `<image href="${backdrop}" x="0" y="0" width="1200" height="630" preserveAspectRatio="xMidYMid slice"/>
  <defs><linearGradient id="fade" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#050505" stop-opacity="0.92"/><stop offset="0.6" stop-color="#050505" stop-opacity="0.72"/><stop offset="1" stop-color="#050505" stop-opacity="0.35"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#fade)"/>` : ''}
  <text x="190" y="118" font-family="Inter, 'DejaVu Sans', sans-serif" font-size="26" letter-spacing="4" fill="#9c9b98">BJ BEYOND</text>
  <text font-family="Inter, 'DejaVu Sans', sans-serif" font-size="${size}" font-weight="300" fill="#f4f3f0">${tspans}</text>
  <text x="80" y="550" font-family="'DejaVu Sans Mono', monospace" font-size="24" fill="#e8c547">${DOI}</text>
  <text x="1120" y="550" text-anchor="end" font-family="Inter, 'DejaVu Sans', sans-serif" font-size="24" fill="#9c9b98">bjbeyond.it</text>
</svg>`;
}

// The BJ monogram is white with alpha (public/media/logo-256.webp): it sits on the dark card as is.
const logo = await sharp(join(process.cwd(), 'public', 'media', 'logo-512.webp')).resize({ height: 72 }).png().toBuffer();
const phoenix = 'data:image/jpeg;base64,' + (await sharp(join(process.cwd(), 'public', 'media', 'labs', 'phoenix-1280.webp')).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80 }).toBuffer()).toString('base64');

const out = join(process.cwd(), 'public', 'og');
await mkdir(out, { recursive: true });
for (const [page, langs] of Object.entries(CARDS)) {
  for (const [lang, title] of Object.entries(langs)) {
    const image = sharp(await sharp(Buffer.from(svg(title, page === 'home' ? phoenix : null))).composite([{ input: logo, left: 80, top: 66 }]).png().toBuffer());
    await image.clone().jpeg({ quality: 82, mozjpeg: true }).toFile(join(out, `${page}-${lang}.jpg`));
    await image.clone().resize(240).jpeg({ quality: 78, mozjpeg: true }).toFile(join(out, `${page}-${lang}-thumb.jpg`));
    console.log(`og: ${page}-${lang}`);
  }
}
