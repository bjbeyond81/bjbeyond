import { SITE } from '@/lib/content';
import { WRITING_LIST } from '@/lib/one-claim';
import { absoluteUrl } from '@/lib/routes';

/* Static export: generated once at build time, like sitemap.ts. */
export const dynamic = 'force-static';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function itemUrl(href: string): string {
  return href.startsWith('http') ? href : absoluteUrl(href);
}

/**
 * `/feed.xml` — RSS 2.0 for the writing shelf. Built from `WRITING_LIST`, the
 * same newest-first list `/writing/` renders, so a new essay appears here on
 * the next deploy without a second list to update. The counted Journal feed
 * remains `/journal/feed.xml`.
 */
export function GET() {
  const items = WRITING_LIST.map((entry) => ({
    title: entry.title.en,
    link: itemUrl(entry.href),
    description: entry.line.en,
    date: entry.published,
  })).sort((a, b) => b.date.localeCompare(a.date));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(SITE.name)} — Writing</title>
<link>${absoluteUrl('/writing/')}</link>
<atom:link href="${absoluteUrl('/feed.xml')}" rel="self" type="application/rss+xml"/>
<description>${esc(SITE.description)}</description>
<language>en</language>
<lastBuildDate>${new Date(`${items[0].date}T00:00:00Z`).toUTCString()}</lastBuildDate>
${items
  .map(
    (i) => `<item>
<title>${esc(i.title)}</title>
<link>${esc(i.link)}</link>
<guid isPermaLink="true">${esc(i.link)}</guid>
<pubDate>${new Date(`${i.date}T00:00:00Z`).toUTCString()}</pubDate>
<description>${esc(i.description)}</description>
</item>`,
  )
  .join('\n')}
</channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
