/**
 * Display copies for /phoenix-experiment/. The originals in
 * public/phoenix-experiment/ stay untouched: the page says several of them
 * match their archive attachments byte for byte, and each figure still links
 * to its original. The grid shows WebP copies at two widths instead
 * (the tiles render ~280-420 CSS px wide), plus the intrinsic size of each
 * original so the <img> carries width/height.
 *
 *   node scripts/build-phoenix-thumbs.mjs
 */
import sharp from 'sharp';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, parse } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'public', 'phoenix-experiment');
const OUT = join(SRC, 'web');
const WIDTHS = [480, 960];
mkdirSync(OUT, { recursive: true });

const manifest = {};
for (const file of readdirSync(SRC).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort()) {
  const input = join(SRC, file);
  const { width, height } = await sharp(input).metadata();
  const base = parse(file).name;
  const variants = [];
  for (const w of WIDTHS) {
    const target = Math.min(w, width);
    const out = join(OUT, `${base}-${w}.webp`);
    await sharp(input).resize({ width: target, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
    variants.push(w);
  }
  manifest[file] = { width, height, base, widths: variants };
}
writeFileSync(join(ROOT, 'lib', 'phoenix-images.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`${Object.keys(manifest).length} images -> ${OUT}`);
