import type { MetadataRoute } from 'next';
import { INDEXABLE_ROUTES, absoluteUrl } from '@/lib/routes';
import { LANGS, TEST_PATH } from '@/lib/agreement-test';
import { GUIDES, GUIDES_MODIFIED, GUIDE_HUB, guideAlternates, guidePath } from '@/lib/guides';

/**
 * Required by `output: 'export'`. A `sitemap.ts` / `robots.ts` is a Route
 * Handler, and a handler is dynamic until it says otherwise — which a build
 * with no server cannot honour, so it fails the export outright rather than
 * shipping a route that could never run. Both files are pure functions over a
 * constant, so declaring them static is a statement of fact, not a workaround.
 */
export const dynamic = 'force-static';

/**
 * `out/sitemap.xml`, generated at build time from `lib/routes.ts`.
 *
 * The site had none. Nothing was blocking the crawler — with no `robots.txt`
 * either, everything was allowed by default — but nothing was inviting it
 * past the homepage: `/phoenix/`, `/frequency/` and the two legal routes were
 * reachable only by following links, and the standalone apps are linked from a
 * section most crawls never scroll to.
 *
 * NO blanket `lastModified`. A build-clock date would restamp every URL on
 * every deploy, including routes the deploy did not touch. Google discounts
 * `lastmod` it learns not to trust. Every date below is the real date of the
 * last commit that changed the page's rendered HTML — update the entry by hand
 * when a page changes. (CI checks out with depth 1, so the date cannot be read
 * from git at build time.)
 *
 * 2026-10-07 is e9ca717: it changed the root layout's metadata and the shared
 * navigation, so every App Router page's HTML changed that day, as did the
 * standalone /phoenix/, /frequency/ and /judgment/ pages it edited directly.
 *
 * 2026-12-05: the shared footer gained the book-campaign signup line, so every
 * App Router page's HTML changed that day; /phoenix/, /frequency/ and
 * /judgment/ were edited directly (main landmark, skip link, titles).
 */
const SITE_WIDE = '2026-12-05';
/* The one-claim redesign: home, record, tool, book, writing, about, EN + IT.
   Set to the merge date when the branch ships. */
const ONE_CLAIM = '2026-12-05';
const LASTMOD: Record<string, string> = {
  '/': ONE_CLAIM,
  '/human-edge/': SITE_WIDE,
  '/phoenix-experiment/': SITE_WIDE,
  '/method/': SITE_WIDE,
  '/writing/': ONE_CLAIM,
  '/writing/claude-opus-5-vs-pangram/': SITE_WIDE,
  '/writing/what-an-ai-detector-can-prove-and-what-it-cant/': SITE_WIDE,
  '/writing/can-ai-detectors-be-fooled-by-claude/': SITE_WIDE,
  '/it/cosa-puo-dimostrare-un-rilevatore-di-testo-ai/': SITE_WIDE,
  '/writing/quantum-fusion/': SITE_WIDE,
  '/writing/kounellis-italics/': SITE_WIDE,
  '/glossary/': SITE_WIDE,
  '/about/': ONE_CLAIM,
  '/art/': SITE_WIDE,
  '/art/use-your-illusion/': SITE_WIDE,
  '/art/a-promise-that-lasted-seven-years/': SITE_WIDE,
  '/labs/': SITE_WIDE,
  '/labs/apps/': SITE_WIDE,
  '/focus/': SITE_WIDE,
  '/contact/': SITE_WIDE,
  '/phoenix-simulator/': ONE_CLAIM,
  '/phoenix/': ONE_CLAIM,
  '/tool/': ONE_CLAIM,
  '/it/': ONE_CLAIM,
  '/it/phoenix/': ONE_CLAIM,
  '/it/tool/': ONE_CLAIM,
  '/it/22/': ONE_CLAIM,
  '/it/writing/': ONE_CLAIM,
  '/it/about/': ONE_CLAIM,
  '/frequency/': SITE_WIDE,
  '/judgment/': SITE_WIDE,
  '/test/': SITE_WIDE,
  '/it/test/': SITE_WIDE,
  '/fr/test/': SITE_WIDE,
  '/de/test/': SITE_WIDE,
  '/pt/test/': SITE_WIDE,
  '/es/test/': SITE_WIDE,
};

/**
 * Live but `noindex` (set in each page's own metadata). Announcing a URL the
 * page then asks Google not to index is a contradictory signal.
 */
const NOINDEX_PATHS = new Set(['/privacy-policy/', '/cookie-policy/', '/terms/', '/disclaimer/']);

/**
 * Declared routes that are not pages on this host. `/22/` stays in
 * lib/routes.ts (it is the nav item) but Cloudflare answers it with a 301 to
 * https://22.bjbeyond.it/, which has its own sitemap. A sitemap should list
 * only final, 200 URLs.
 */
const REDIRECT_PATHS = new Set(['/22/']);
/* /22/ is now a page in this repo (app/22/), but Cloudflare still answers it
   with the 301 above. Remove '/22/' from this set in the same change that
   removes that Cloudflare redirect rule, or the sitemap lists a redirect. */

const ALTERNATES: Record<string, { languages: Record<string, string> }> = {
  '/writing/what-an-ai-detector-can-prove-and-what-it-cant/': {
    languages: {
      en: absoluteUrl('/writing/what-an-ai-detector-can-prove-and-what-it-cant/'),
      it: absoluteUrl('/it/cosa-puo-dimostrare-un-rilevatore-di-testo-ai/'),
    },
  },
  '/it/cosa-puo-dimostrare-un-rilevatore-di-testo-ai/': {
    languages: {
      en: absoluteUrl('/writing/what-an-ai-detector-can-prove-and-what-it-cant/'),
      it: absoluteUrl('/it/cosa-puo-dimostrare-un-rilevatore-di-testo-ai/'),
    },
  },
};

const TEST_ALTERNATES = {
  languages: Object.fromEntries(LANGS.map((l) => [l, absoluteUrl(TEST_PATH[l])])),
};
for (const l of LANGS) ALTERNATES[TEST_PATH[l]] = TEST_ALTERNATES;

for (const [en, it] of [['/', '/it/'], ['/phoenix/', '/it/phoenix/'], ['/tool/', '/it/tool/'], ['/22/', '/it/22/'], ['/writing/', '/it/writing/'], ['/about/', '/it/about/']]) {
  const pair = { languages: { en: absoluteUrl(en), it: absoluteUrl(it) } };
  ALTERNATES[en] = pair;
  ALTERNATES[it] = pair;
}

const HUB_ALTERNATES = { languages: { en: absoluteUrl(GUIDE_HUB.en), it: absoluteUrl(GUIDE_HUB.it) } };
ALTERNATES[GUIDE_HUB.en] = HUB_ALTERNATES;
ALTERNATES[GUIDE_HUB.it] = HUB_ALTERNATES;
LASTMOD[GUIDE_HUB.en] = GUIDES_MODIFIED;
LASTMOD[GUIDE_HUB.it] = GUIDES_MODIFIED;
for (const lang of ['en', 'it'] as const) {
  for (const g of GUIDES[lang]) {
    const { 'x-default': _xd, ...languages } = guideAlternates(g.id);
    void _xd;
    ALTERNATES[guidePath(lang, g.slug)] = {
      languages: Object.fromEntries(Object.entries(languages).map(([k, v]) => [k, absoluteUrl(v)])),
    };
    LASTMOD[guidePath(lang, g.slug)] = GUIDES_MODIFIED;
  }
}

const STATIC_URLS: MetadataRoute.Sitemap = [
  {
    url: absoluteUrl('/judgment/'),
    changeFrequency: 'monthly',
    priority: 0.7,
    lastModified: LASTMOD['/judgment/'],
  },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...INDEXABLE_ROUTES.filter((route) => !NOINDEX_PATHS.has(route.path) && !REDIRECT_PATHS.has(route.path)).map((route) => ({
      url: absoluteUrl(route.path),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      ...(LASTMOD[route.path] ? { lastModified: LASTMOD[route.path] } : {}),
      ...(ALTERNATES[route.path] ? { alternates: ALTERNATES[route.path] } : {}),
    })),
    ...STATIC_URLS,
  ];
}
