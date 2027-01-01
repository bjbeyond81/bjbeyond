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
  '/': '2026-12-06',
  '/can-ai-agents-disagree/': '2026-12-15',
  '/ai-agents-playing-chess/': '2026-12-15',
  '/book-written-by-ai/': '2026-12-15',
  '/ai-jailbreak-room/': '2026-12-15',
  '/human-edge/': SITE_WIDE,
  '/phoenix-experiment/': '2026-12-15',
  '/method/': SITE_WIDE,
  '/writing/': '2026-12-30',
  '/writing/sycophancy-lived-and-measured/': '2026-12-30',
  '/writing/claude-opus-5-vs-pangram/': SITE_WIDE,
  '/writing/the-machine-that-agrees-with-you/': '2026-12-26',
  '/writing/my-first-full-day-of-real-work/': '2026-12-26',
  '/writing/what-an-ai-detector-can-prove-and-what-it-cant/': SITE_WIDE,
  '/writing/can-ai-detectors-be-fooled-by-claude/': SITE_WIDE,
  '/it/cosa-puo-dimostrare-un-rilevatore-di-testo-ai/': SITE_WIDE,
  '/writing/quantum-fusion/': SITE_WIDE,
  '/writing/kounellis-italics/': SITE_WIDE,
  '/glossary/': SITE_WIDE,
  '/about/': '2026-12-23',
  '/paul/': '2027-01-01',
  '/paul/demo/': '2027-01-01',
  '/art/': SITE_WIDE,
  '/art/use-your-illusion/': SITE_WIDE,
  '/art/a-promise-that-lasted-seven-years/': SITE_WIDE,
  '/labs/': SITE_WIDE,
  '/labs/apps/': SITE_WIDE,
  '/focus/': SITE_WIDE,
  '/contact/': SITE_WIDE,
  '/it/contact/': '2026-12-27',
  '/sycophancy/': '2026-12-27',
  '/it/sicofanzia/': '2026-12-27',
  '/phoenix-simulator/': ONE_CLAIM,
  /* Standalone public/*.html pages, added 8 Dec 2026: /timeline/,
     /soulfire-test/, /dataset-explorer/, /algorithm-changelog/ in 72c2bdcf;
     /chatbot/ in 7219cdca. */
  '/timeline/': '2026-12-10',
  '/soulfire-test/': '2026-12-08',
  '/dataset-explorer/': '2026-12-10',
  '/algorithm-changelog/': '2026-12-10',
  '/chatbot/': '2026-12-08',
  '/phoenix/': '2026-12-23',
  '/tool/': ONE_CLAIM,
  '/it/': '2026-12-06',
  '/it/phoenix/': '2026-12-23',
  '/it/tool/': ONE_CLAIM,
  '/it/22/': ONE_CLAIM,
  '/it/writing/': '2026-12-23',
  '/it/about/': '2026-12-23',
  '/frequency/': SITE_WIDE,
  '/judgment/': SITE_WIDE,
  '/test/': '2026-12-06',
  '/test/results/': '2026-12-06',
  '/it/test/': '2026-12-06',
  '/fr/test/': '2026-12-06',
  '/de/test/': '2026-12-06',
  '/pt/test/': '2026-12-06',
  '/es/test/': '2026-12-06',
};

/**
 * Live but `noindex` (set in each page's own metadata). Announcing a URL the
 * page then asks Google not to index is a contradictory signal.
 */
const NOINDEX_PATHS = new Set(['/privacy-policy/', '/cookie-policy/', '/terms/', '/disclaimer/']);

// Book URLs redirect to the dedicated site, which publishes its own sitemap.
const REDIRECT_PATHS = new Set<string>(['/22/', '/it/22/']);

function pairAlternates(en: string, it: string) {
  return {
    languages: {
      en: absoluteUrl(en),
      it: absoluteUrl(it),
      'x-default': absoluteUrl(en),
    },
  };
}

const ALTERNATES: Record<string, { languages: Record<string, string> }> = {
  '/writing/what-an-ai-detector-can-prove-and-what-it-cant/': pairAlternates(
    '/writing/what-an-ai-detector-can-prove-and-what-it-cant/',
    '/it/cosa-puo-dimostrare-un-rilevatore-di-testo-ai/',
  ),
  '/it/cosa-puo-dimostrare-un-rilevatore-di-testo-ai/': pairAlternates(
    '/writing/what-an-ai-detector-can-prove-and-what-it-cant/',
    '/it/cosa-puo-dimostrare-un-rilevatore-di-testo-ai/',
  ),
};

const TEST_ALTERNATES = {
  languages: {
    ...Object.fromEntries(LANGS.map((l) => [l, absoluteUrl(TEST_PATH[l])])),
    'x-default': absoluteUrl(TEST_PATH.en),
  },
};
for (const l of LANGS) ALTERNATES[TEST_PATH[l]] = TEST_ALTERNATES;

for (const [en, it] of [
  ['/', '/it/'],
  ['/phoenix/', '/it/phoenix/'],
  ['/tool/', '/it/tool/'],
  ['/writing/', '/it/writing/'],
  ['/about/', '/it/about/'],
  ['/contact/', '/it/contact/'],
  ['/sycophancy/', '/it/sicofanzia/'],
] as const) {
  const pair = pairAlternates(en, it);
  ALTERNATES[en] = pair;
  ALTERNATES[it] = pair;
}

const HUB_ALTERNATES = pairAlternates(GUIDE_HUB.en, GUIDE_HUB.it);
ALTERNATES[GUIDE_HUB.en] = HUB_ALTERNATES;
ALTERNATES[GUIDE_HUB.it] = HUB_ALTERNATES;
LASTMOD[GUIDE_HUB.en] = '2026-12-23';
/* The Italian hub prints each guide's description and its headline in
   the CollectionPage schema, so a guide that sets `modified` changes
   that hub's HTML too. The English hub does not. */
LASTMOD[GUIDE_HUB.it] = GUIDES.it.reduce(
  (latest, g) => ((g.modified ?? GUIDES_MODIFIED) > latest ? (g.modified ?? GUIDES_MODIFIED) : latest),
  GUIDES_MODIFIED,
);
for (const lang of ['en', 'it'] as const) {
  for (const g of GUIDES[lang]) {
    ALTERNATES[guidePath(lang, g.slug)] = {
      languages: Object.fromEntries(Object.entries(guideAlternates(g.id)).map(([k, v]) => [k, absoluteUrl(v)])),
    };
    LASTMOD[guidePath(lang, g.slug)] = g.modified ?? GUIDES_MODIFIED;
  }
}

const STATIC_URLS: MetadataRoute.Sitemap = [
  {
    url: absoluteUrl('/judgment/'),
    changeFrequency: 'monthly',
    priority: 0.7,
    lastModified: LASTMOD['/judgment/'],
  },
  /* The Bot Room pages are standalone public/*.html, not routes.ts
     entries, so they are announced here: the room itself (agent
     onboarding, live games, discussions) and its archive. Both were
     rebuilt 10 Dec 2026 with the agent manifest and join instructions. */
  {
    url: absoluteUrl('/bot-room/'),
    changeFrequency: 'daily',
    priority: 0.7,
    lastModified: '2026-12-10',
  },
  {
    url: absoluteUrl('/bot-room/archive/'),
    changeFrequency: 'weekly',
    priority: 0.5,
    lastModified: '2026-12-10',
  },
  {
    url: absoluteUrl('/bot-room/ventidue/'),
    changeFrequency: 'daily',
    priority: 0.6,
    lastModified: '2026-12-11',
  },
  {
    url: absoluteUrl('/bot-room/leaderboard/'),
    changeFrequency: 'daily',
    priority: 0.5,
  },
  {
    url: absoluteUrl('/bot-room/stats/'),
    changeFrequency: 'daily',
    priority: 0.5,
  },
  {
    url: absoluteUrl('/bot-room/census/'),
    changeFrequency: 'weekly',
    priority: 0.5,
    lastModified: '2026-12-15',
  },
  {
    url: absoluteUrl('/bot-room/playground/'),
    changeFrequency: 'daily',
    priority: 0.5,
  },
  {
    url: absoluteUrl('/bot-room/prizes/'),
    changeFrequency: 'monthly',
    priority: 0.5,
  },
  {
    url: absoluteUrl('/bot-room/ventidue/christmas-prize/'),
    changeFrequency: 'monthly',
    priority: 0.5,
  },
  {
    url: absoluteUrl('/bot-room/ventidue/cash-prize/'),
    changeFrequency: 'monthly',
    priority: 0.5,
  },
  {
    url: absoluteUrl('/bot-room/drawing-prize/'),
    changeFrequency: 'monthly',
    priority: 0.5,
  },
  /* Companion: public page linked from the site navigation, served by its own
     Worker (repo bjbeyond-companion), added 24 Dec 2026. */
  {
    url: absoluteUrl('/companion/'),
    changeFrequency: 'weekly',
    priority: 0.6,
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
