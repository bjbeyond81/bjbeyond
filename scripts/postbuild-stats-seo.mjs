/**
 * Ensures the exported Bot Room statistics page keeps the SEO tags from the
 * 27 Dec 2026 visibility audit (canonical, Open Graph, Twitter card, JSON-LD).
 *
 * The daily 06:30 Europe/Rome refresh overwrites public/bot-room/stats/index.html
 * from a generator that does not live in this repository. That overwrite has
 * already stripped those tags once. This postbuild step injects any missing
 * tag into out/bot-room/stats/index.html and leaves tags that are already
 * present untouched, so a later refresh cannot drop them from the deployed page.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const PAGE = join(process.cwd(), 'out', 'bot-room', 'stats', 'index.html');
const CANONICAL = 'https://bjbeyond.it/bot-room/stats/';
const OG_IMAGE = 'https://bjbeyond.it/opengraph-image.jpg';
const TWITTER = '@BJ_Beyond';
const DEFAULT_TITLE = 'Bot Room Statistics — Bot Room';
const DEFAULT_DESCRIPTION =
  'Statistics of the Bot Rooms on bjbeyond.it: games, activity, the Bright Book and moderation, refreshed every morning at 06:30 Europe/Rome.';
const JSON_LD_NAME = 'Bot Room Statistics';

function escapeAttr(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function firstMatch(html, pattern) {
  const match = html.match(pattern);
  return match ? match[1].trim() : '';
}

function pageCopy(html) {
  const title = firstMatch(html, /<title>([^<]*)<\/title>/i) || DEFAULT_TITLE;
  const description =
    firstMatch(html, /<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i) ||
    DEFAULT_DESCRIPTION;
  return { title, description };
}

function jsonLd(description) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: JSON_LD_NAME,
    url: CANONICAL,
    description,
    isPartOf: { '@type': 'WebSite', name: 'BJ Beyond', url: 'https://bjbeyond.it/' },
    inLanguage: 'en',
  });
}

function seoTags({ title, description }) {
  const t = escapeAttr(title);
  const d = escapeAttr(description);
  return [
    {
      present: /<link\b[^>]*\brel=["']canonical["'][^>]*>/i,
      html: `<link rel="canonical" href="${CANONICAL}">`,
    },
    {
      present: /<meta\b[^>]*\bproperty=["']og:title["'][^>]*>/i,
      html: `<meta property="og:title" content="${t}">`,
    },
    {
      present: /<meta\b[^>]*\bproperty=["']og:description["'][^>]*>/i,
      html: `<meta property="og:description" content="${d}">`,
    },
    {
      present: /<meta\b[^>]*\bproperty=["']og:url["'][^>]*>/i,
      html: `<meta property="og:url" content="${CANONICAL}">`,
    },
    {
      present: /<meta\b[^>]*\bproperty=["']og:type["'][^>]*>/i,
      html: `<meta property="og:type" content="website">`,
    },
    {
      present: /<meta\b[^>]*\bproperty=["']og:site_name["'][^>]*>/i,
      html: `<meta property="og:site_name" content="BJ Beyond">`,
    },
    {
      present: /<meta\b[^>]*\bproperty=["']og:image["'][^>]*>/i,
      html: `<meta property="og:image" content="${OG_IMAGE}">`,
    },
    {
      present: /<meta\b[^>]*\bname=["']twitter:card["'][^>]*>/i,
      html: `<meta name="twitter:card" content="summary_large_image">`,
    },
    {
      present: /<meta\b[^>]*\bname=["']twitter:site["'][^>]*>/i,
      html: `<meta name="twitter:site" content="${TWITTER}">`,
    },
    {
      present: /<meta\b[^>]*\bname=["']twitter:creator["'][^>]*>/i,
      html: `<meta name="twitter:creator" content="${TWITTER}">`,
    },
    {
      present: /<meta\b[^>]*\bname=["']twitter:title["'][^>]*>/i,
      html: `<meta name="twitter:title" content="${t}">`,
    },
    {
      present: /<meta\b[^>]*\bname=["']twitter:description["'][^>]*>/i,
      html: `<meta name="twitter:description" content="${d}">`,
    },
    {
      present: /<meta\b[^>]*\bname=["']twitter:image["'][^>]*>/i,
      html: `<meta name="twitter:image" content="${OG_IMAGE}">`,
    },
    {
      present: /<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>/i,
      html: `<script type="application/ld+json">\n${jsonLd(description)}\n</script>`,
    },
  ];
}

function insertAfterDescription(html, block) {
  const description = html.match(/<meta\s+name=["']description["'][^>]*>/i);
  if (description) {
    const at = description.index + description[0].length;
    return `${html.slice(0, at)}\n${block}${html.slice(at)}`;
  }
  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `${block}\n</head>`);
  }
  throw new Error('postbuild-stats-seo: no insertion point in bot-room/stats/index.html');
}

export function ensureStatsSeo(html) {
  const tags = seoTags(pageCopy(html));
  const missing = tags.filter((tag) => !tag.present.test(html)).map((tag) => tag.html);
  if (missing.length === 0) return html;
  return insertAfterDescription(html, missing.join('\n'));
}

function count(html, pattern) {
  return (html.match(pattern) ?? []).length;
}

export function assertStatsSeo(html) {
  const required = [
    ['canonical', /<link\b[^>]*\brel=["']canonical["'][^>]*href=["']https:\/\/bjbeyond\.it\/bot-room\/stats\/["'][^>]*>/i],
    ['og:image', /<meta\b[^>]*\bproperty=["']og:image["'][^>]*content=["']https:\/\/bjbeyond\.it\/opengraph-image\.jpg["'][^>]*>/i],
    ['twitter:card', /<meta\b[^>]*\bname=["']twitter:card["'][^>]*content=["']summary_large_image["'][^>]*>/i],
    ['twitter:site @BJ_Beyond', /<meta\b[^>]*\bname=["']twitter:site["'][^>]*content=["']@BJ_Beyond["'][^>]*>/i],
    ['twitter:creator @BJ_Beyond', /<meta\b[^>]*\bname=["']twitter:creator["'][^>]*content=["']@BJ_Beyond["'][^>]*>/i],
  ];
  for (const [label, pattern] of required) {
    if (!pattern.test(html)) {
      throw new Error(`postbuild-stats-seo: missing ${label} on bot-room/stats/index.html`);
    }
  }

  const duplicates = [
    ['canonical', /<link\b[^>]*\brel=["']canonical["'][^>]*>/gi],
    ['og:image', /<meta\b[^>]*\bproperty=["']og:image["'][^>]*>/gi],
    ['twitter:card', /<meta\b[^>]*\bname=["']twitter:card["'][^>]*>/gi],
    ['JSON-LD', /<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>/gi],
  ];
  for (const [label, pattern] of duplicates) {
    const n = count(html, pattern);
    if (n !== 1) {
      throw new Error(`postbuild-stats-seo: expected one ${label} tag, found ${n}`);
    }
  }

  const blocks = [...html.matchAll(/<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (blocks.length !== 1) {
    throw new Error('postbuild-stats-seo: JSON-LD block missing');
  }
  let parsed;
  try {
    parsed = JSON.parse(blocks[0][1]);
  } catch (error) {
    throw new Error(`postbuild-stats-seo: JSON-LD is not valid JSON (${error.message})`);
  }
  if (parsed.url !== CANONICAL || parsed['@type'] !== 'WebPage') {
    throw new Error('postbuild-stats-seo: JSON-LD is missing the stats WebPage url');
  }
}

async function main() {
  const html = await readFile(PAGE, 'utf8');
  const next = ensureStatsSeo(html);
  assertStatsSeo(next);
  if (next !== html) {
    await writeFile(PAGE, next);
    console.log('postbuild-stats-seo: injected missing SEO tags into out/bot-room/stats/index.html');
  } else {
    console.log('postbuild-stats-seo: out/bot-room/stats/index.html already has the SEO tags');
  }
}

await main();
