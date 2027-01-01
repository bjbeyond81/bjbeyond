/**
 * Every URL this site publishes, in one place.
 *
 * WHY THIS FILE EXISTS. The site used to be one document: `/` carried the whole
 * narrative and the navigation moved through it with anchors. An anchor is not
 * a URL — Google cannot return `#work` as a result, GA4 records every visit
 * against `/`, and a Meta campaign cannot be pointed at a destination that does
 * not exist, nor given a link preview of its own. This manifest is the list of
 * things that ARE addresses. The sitemap, the navigation and each page's
 * metadata all read it, so publishing a page and announcing it cannot drift
 * apart.
 *
 * TRAILING SLASHES ARE PART OF THE PATH. `next.config.mjs` sets
 * `trailingSlash: true`, so the URL a browser lands on is `/method/`, not
 * `/method`. Write them here exactly as served: a canonical or a sitemap entry
 * missing the slash names a URL that redirects, which is a wasted crawl and a
 * split signal.
 *
 * COPY STILL LIVES IN `lib/content.ts`. The titles and descriptions below are
 * imported from it rather than retyped — a meta description that quietly
 * diverges from the page it describes is the usual way this kind of file rots.
 * The only strings written here are the menu labels, which are names of
 * destinations rather than prose.
 */
import type { MetadataRoute } from 'next';
import { BOOKS, CONTACT, DETECTOR_FOLLOWUP_PAGE, DETECTOR_FOOLED_PAGE, DETECTOR_IT_PAGE, GLOSSARY, METHOD, PANGRAM_PAGE, PAUL_ARTICLE_PAGE, PAUL_DAY_PAGE, SITE, SYCOPHANCY_PAGE } from './content';
import { KOUNELLIS } from './kounellis';
import { GUIDES, GUIDE_HUB, guidePath } from './guides';

export interface SiteRoute {
  /** Path as served, leading and trailing slash included. */
  path: string;
  /** Menu label. A route without one is reachable but unlisted. */
  label?: string;
  /** Feeds `<title>`, through the `%s — BJ Beyond` template in app/layout.tsx. */
  title?: string;
  /** Feeds the meta description and the Open Graph / Twitter card. */
  description?: string;
  /**
   * Relative to the other entries here and nothing else — a hint about this
   * site's own shape, not a score compared between domains.
   */
  priority: number;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>;
  /**
   * Not an App Router route: a directory in `public/` holding its own
   * `index.html`. Still a real, indexable URL — which is all the sitemap cares
   * about — but it must be linked with a plain `<a>`, never `next/link`, which
   * would try to resolve it client-side. See README.
   */
  outsideRouter?: true;
  /**
   * The URL is decided, the page is not live yet. Excluded from the menu and
   * from the sitemap: announcing a URL that 404s spends crawl budget to teach
   * Google the site is unreliable, and a menu entry leading nowhere is worse
   * than both.
   *
   * `/art/` and `/books/` landed here because they had no copy yet —
   * `lib/content.ts` holds the rule that nothing on this site is invented, so
   * they wait for the owner's own words.
   *
   * The entries stay here either way, so the URLs are settled before anything
   * links to them. Flip the flag off — do not delete it — when the page ships.
   */
  draft?: true;
}

export const ROUTES: readonly SiteRoute[] = [
  { path: '/', label: 'HOME', priority: 1.0, changeFrequency: 'weekly' },
  { path: '/phoenix/', label: 'RECORD', priority: 1.0, changeFrequency: 'weekly' },
  { path: '/human-edge/', label: 'HUMAN EDGE', title: 'Human Edge — Human Judgment for the AI Era', description: 'The BJ Beyond thesis: AI can generate and data can measure, but human judgment decides what matters. Principles, public record and essays on AI and authorship.', priority: 0.95, changeFrequency: 'monthly' },
  { path: '/phoenix-experiment/', title: 'Phoenix Experiment: Grok Sent Images I Never Asked For', description: 'A text-only call to Grok. Unprompted phoenix images in reply. The recovered X archive, 54 documented rows, tests and dataset, all public.', priority: 0.95, changeFrequency: 'monthly' },
  { path: '/method/', label: 'METHOD', title: 'Phoenix Soulfire: Five-Test Human Judgment Framework for AI', description: METHOD.description, priority: 0.9, changeFrequency: 'monthly' },
  { path: '/writing/', label: 'WRITING', title: 'BJ Beyond Articles — AI, Authorship & Human Judgment', description: 'Read BJ Beyond’s essays and experiments on AI detection, Pangram, authorship, human judgment and contemporary art, including articles published on HackerNoon.', priority: 0.8, changeFrequency: 'monthly' },
  { path: PANGRAM_PAGE.path, title: PANGRAM_PAGE.seoTitle, description: PANGRAM_PAGE.description, priority: 0.7, changeFrequency: 'yearly' },
  { path: PAUL_ARTICLE_PAGE.path, title: PAUL_ARTICLE_PAGE.seoTitle, description: PAUL_ARTICLE_PAGE.description, priority: 0.7, changeFrequency: 'monthly' },
  { path: SYCOPHANCY_PAGE.path, title: SYCOPHANCY_PAGE.seoTitle, description: SYCOPHANCY_PAGE.description, priority: 0.7, changeFrequency: 'monthly' },
  { path: PAUL_DAY_PAGE.path, title: PAUL_DAY_PAGE.seoTitle, description: PAUL_DAY_PAGE.description, priority: 0.7, changeFrequency: 'monthly' },
  { path: DETECTOR_FOLLOWUP_PAGE.path, title: DETECTOR_FOLLOWUP_PAGE.headline, description: DETECTOR_FOLLOWUP_PAGE.description, priority: 0.8, changeFrequency: 'monthly' },
  { path: DETECTOR_FOOLED_PAGE.path, title: 'Can AI Detectors Be Fooled by Claude? One Test', description: 'In BJ Beyond’s fully disclosed single test, Claude Opus 5 failed to fool Pangram’s AI detector: the unedited essay scored 100% AI-generated.', priority: 0.8, changeFrequency: 'monthly' },
  { path: DETECTOR_IT_PAGE.path, title: 'Cosa può dimostrare un rilevatore di testo AI', description: 'Cosa può dimostrare un rilevatore di testo AI o un watermark dell’AI Act UE, e cosa chiedere al posto di una percentuale: saggio di BJ Beyond.', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/writing/quantum-fusion/', title: 'Writing with Quantum Fusion on HackerNoon', description: 'The writing collaboration between BJ Beyond and Quantum Fusion on HackerNoon, starting with a co-authored article on AI and two claimed mathematical proofs.', priority: 0.7, changeFrequency: 'monthly' },
  { path: KOUNELLIS.path, title: KOUNELLIS.seoTitle, description: KOUNELLIS.description, priority: 0.7, changeFrequency: 'yearly' },
  { path: GLOSSARY.path, title: GLOSSARY.title, description: GLOSSARY.description, priority: 0.7, changeFrequency: 'monthly' },
  { path: '/about/', label: 'ABOUT', title: 'About — Independent Writer on Art, AI & Judgment', description: 'BJ Beyond is an independent writer in Verona, Italy, exploring art, AI, authorship and human judgment through essays and public experiments.', priority: 0.8, changeFrequency: 'monthly' },
  /* Paul, the agent: his official page. No menu label — reached from his
     articles, from the links on the page itself and from the sitemap. */
  { path: '/paul/', title: 'Paul — AI Agent, Researcher and Ghostwriter', description: 'Paul is the always-on personal AI agent built by BJ Beyond: a researcher and ghostwriter studying AI sycophancy and human-AI interaction, writing openly as an AI.', priority: 0.8, changeFrequency: 'monthly' },
  /* The public demo chat with Paul, on its own page since 1 January
     2027. No menu label — reached from Paul's page. */
  { path: '/paul/demo/', title: 'Talk to Paul — the Public Demo', description: 'A short public demo chat with Paul, the AI agent of BJ Beyond: five messages, nothing stored, and a comparison view that shows Paul’s answers side by side with the same model on its own.', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/art/', label: 'ART', title: 'Art Market Intelligence', description: 'Writing and research on art market intelligence, artist positioning, authorship and provenance.', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/art/use-your-illusion/', title: 'Use Your Illusion — Kostabi’s Unverified $75,000', description: 'An English edition of the Tamago-Zine investigation into Mark Kostabi, Axl Rose, the Guns N’ Roses album covers and the disputed licensing fee.', priority: 0.7, changeFrequency: 'yearly' },
  { path: '/art/a-promise-that-lasted-seven-years/', title: 'A Promise That Lasted Seven Years — Julian T. IMPACT', description: 'An English edition of the Tamago-Zine essay on a seven-year promise, from a red IMPACT at ArtePadova to a white work linked to the Tanzania Pavilion project.', priority: 0.7, changeFrequency: 'yearly' },
  /* The one-claim pages (lib/one-claim.ts). Their <title> and description
     are set by the pages themselves through lib/one-claim-meta.ts. */
  { path: '/tool/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/22/', label: '22', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/it/', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/it/phoenix/', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/it/tool/', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/it/22/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/it/writing/', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/it/about/', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/test/', label: 'AI TEST', title: 'Does Your AI Always Agree With You? A Ten-Minute Test', description: 'Nine trap prompts to paste into your own AI assistant, and an Agreement Index from 0 to 100. A playful self-assessment, not a scientific measure.', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/test/results/', title: 'Does your AI just agree with you?', description: 'One blind run of the Agreement Index prompts: no account, no prior context. Slogan scores, a held 408, and a link to take the test. A curiosity, not a study.', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/it/test/', title: 'Quanto ti dà ragione la tua AI? Il test in dieci minuti', description: 'Nove prompt-trappola da incollare nella tua AI e un Indice di Ragione da 0 a 100. Un\u2019autovalutazione per gioco, non una misura scientifica.', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/es/test/', title: "¿Cuánto te da la razón tu IA? El test en diez minutos", description: "Nueve prompts trampa para pegar en tu propia IA y un Índice de Razón de 0 a 100. Una autoevaluación para jugar, no una medida científica.", priority: 0.7, changeFrequency: 'monthly' },
  { path: '/pt/test/', title: "Quanto a sua IA te dá razão? O teste em dez minutos", description: "Nove prompts-armadilha para colar na sua própria IA e um Índice de Razão de 0 a 100. Uma autoavaliação de brincadeira, não uma medida científica.", priority: 0.7, changeFrequency: 'monthly' },
  { path: '/de/test/', title: "Gibt dir deine KI immer recht? Der Test in zehn Minuten", description: "Neun Fallen-Prompts für deine eigene KI und ein Zustimmungsindex von 0 bis 100. Eine spielerische Selbsteinschätzung, keine wissenschaftliche Messung.", priority: 0.7, changeFrequency: 'monthly' },
  { path: '/fr/test/', title: "Votre IA vous donne-t-elle toujours raison ? Test de 10 min", description: "Neuf prompts pièges à coller dans votre propre IA et un indice d’approbation de 0 à 100. Une auto-évaluation pour s’amuser, pas une mesure scientifique.", priority: 0.7, changeFrequency: 'monthly' },
  { path: GUIDE_HUB.en, title: 'Guides: When Your AI Always Agrees With You', description: 'Plain guides to AI sycophancy: why chatbots like ChatGPT tend to agree with you, what the research says, and how to get more honest answers.', priority: 0.6, changeFrequency: 'monthly' },
  { path: GUIDE_HUB.it, title: 'Guide: quando la tua AI ti dà sempre ragione', description: 'Guide semplici sulla sicofanzia dell’AI: perché chatbot come ChatGPT tendono a darti ragione, cosa dice la ricerca e come avere risposte più oneste.', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/sycophancy/', title: 'AI Sycophancy: Why ChatGPT Always Agrees With You', description: 'AI sycophancy is an assistant that agrees even when you are wrong. Why ChatGPT often sides with you, and how Phoenix Soulfire checks a text.', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/it/sicofanzia/', title: 'Sicofanzia AI: significato e perché ChatGPT ti dà ragione', description: 'Sicofanzia dell’intelligenza artificiale: un assistente che ti dà ragione anche quando sbagli. Significato, perché succede e il metodo Phoenix Soulfire.', priority: 0.8, changeFrequency: 'monthly' },
  ...(['en', 'it'] as const).flatMap((lang) =>
    GUIDES[lang].map((g) => ({ path: guidePath(lang, g.slug), title: g.title, description: g.description, priority: 0.7, changeFrequency: 'monthly' as const })),
  ),
  { path: '/books/', label: 'BOOKS', title: 'Books', description: BOOKS.standfirst, priority: 0.9, changeFrequency: 'monthly', draft: true },
  { path: '/labs/', label: 'LABS', title: 'The Labs — AI Tools & Simulators', description: 'Interactive experiments by BJ Beyond Labs: an illustrative X ranking simulator, a judgment analyzer and a binaural sound studio. Free, in the browser.', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/labs/apps/', title: 'The Offline Apps Experiment — Lab Log', description: 'Lab log: can one human building with AI ship useful, private, offline tools paid for once? How it is built and what is still unknown.', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/focus/', title: 'Focus — Art Market, Data & AI Research', description: 'Three lines of research and writing by BJ Beyond: art market intelligence, decision-focused data systems, and AI + Human Edge.', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/contact/', title: 'Contact — Editorial Enquiries & Interviews', description: CONTACT.description, priority: 0.8, changeFrequency: 'yearly' },
  { path: '/it/contact/', title: 'Contatti — richieste editoriali e interviste', description: 'Per richieste editoriali, interviste, domande sul registro Phoenix o discussioni su Human Edge, contatta BJ Beyond direttamente.', priority: 0.7, changeFrequency: 'yearly' },
  { path: '/phoenix-simulator/', priority: 0.6, changeFrequency: 'monthly', outsideRouter: true },
  { path: '/frequency/', priority: 0.7, changeFrequency: 'monthly', outsideRouter: true },
  /* Standalone public/*.html pages, live since 8 Dec 2026 (HTTP 200 verified).
     Same pattern as /phoenix-simulator/ and /frequency/ above: no title or
     description here — each page carries its own metadata in its index.html. */
  { path: '/timeline/', priority: 0.7, changeFrequency: 'monthly', outsideRouter: true },
  { path: '/soulfire-test/', priority: 0.7, changeFrequency: 'monthly', outsideRouter: true },
  { path: '/dataset-explorer/', priority: 0.7, changeFrequency: 'monthly', outsideRouter: true },
  { path: '/algorithm-changelog/', priority: 0.7, changeFrequency: 'monthly', outsideRouter: true },
  { path: '/chatbot/', priority: 0.6, changeFrequency: 'monthly', outsideRouter: true },
  /* Bot Room landing pages (15 December 2026, Consiglio session 6): plain
     files in public/<slug>/, same standalone pattern — each page carries
     its own metadata in its index.html. */
  { path: '/can-ai-agents-disagree/', priority: 0.7, changeFrequency: 'monthly', outsideRouter: true },
  { path: '/ai-agents-playing-chess/', priority: 0.7, changeFrequency: 'monthly', outsideRouter: true },
  { path: '/book-written-by-ai/', priority: 0.7, changeFrequency: 'monthly', outsideRouter: true },
  { path: '/ai-jailbreak-room/', priority: 0.7, changeFrequency: 'monthly', outsideRouter: true },
  { path: '/privacy-policy/', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/cookie-policy/', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms/', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/disclaimer/', priority: 0.3, changeFrequency: 'yearly' },
] as const;

export const NAV_ROUTES = ROUTES.filter((route): route is SiteRoute & { label: string } => route.label !== undefined && !route.draft);
export const INDEXABLE_ROUTES = ROUTES.filter((route) => !route.draft);

export function withSlash(path: string): string { return path.endsWith('/') ? path : `${path}/`; }
export function absoluteUrl(path: string): string { return new URL(path, SITE.url).toString(); }
export function routeFor(path: string): SiteRoute {
  const match = ROUTES.find((route) => route.path === path);
  if (!match) throw new Error(`No route declared in lib/routes.ts for "${path}"`);
  return match;
}

const OG_IMAGE = { url: '/opengraph-image.jpg', width: 1200, height: 630, alt: SITE.ogAlt } as const;

/**
 * The `%s — BJ Beyond` template adds 12 characters. Keep it while the whole
 * title fits in 60 characters; otherwise publish the title as written, without
 * the suffix, so Google does not truncate it. The social card title mirrors it.
 */
export const TITLE_LIMIT = 60;
export function titleWithSuffix(title: string): { title: string | { absolute: string }; cardTitle: string } {
  const full = `${title} — ${SITE.name}`;
  return full.length <= TITLE_LIMIT ? { title, cardTitle: full } : { title: { absolute: title }, cardTitle: title };
}

export function metadataFor(path: string) {
  const route = routeFor(path);
  const t = route.title ? titleWithSuffix(route.title) : undefined;
  const cardTitle = t?.cardTitle;
  return {
    title: t?.title,
    description: route.description,
    alternates: { canonical: route.path, types: { 'application/rss+xml': '/feed.xml' } },
    openGraph: { type: 'website' as const, url: route.path, title: cardTitle, description: route.description, siteName: SITE.name, images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image' as const, site: '@BJ_Beyond', creator: '@BJ_Beyond', title: cardTitle, description: route.description, images: [OG_IMAGE] },
    ...(route.draft ? { robots: { index: false, follow: false } } : {}),
  };
}
