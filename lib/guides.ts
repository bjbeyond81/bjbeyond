/**
 * Guide pages about AI sycophancy, in English (/guides/…) and Italian
 * (/it/guide/…). The text lives in guides-content.json; this file adds the
 * paths, the pairing between languages and the links the test page shows.
 *
 * Inline markup in the text, parsed by components/guides/GuideArticle.tsx:
 *   [label](test:)       link to the test in the same language
 *   [label](guide:<id>)  link to another guide in the same language
 *   [key]                citation of SOURCES[key], rendered as a numbered link
 */
import type { Lang } from '@/lib/agreement-test';
import content from './guides-content.json';

export type GuideLang = 'en' | 'it';
export const GUIDE_LANGS: readonly GuideLang[] = ['en', 'it'];

export interface GuideSection {
  h: string;
  p?: string[];
  list?: string[];
  /** A real comparison table (GEO audit, 18 Dec 2026): header labels and
      rows of cells; cell text goes through the same inline() renderer as
      paragraphs, so [source] markers keep working inside cells. */
  table?: { head: string[]; rows: string[][] };
}

export interface Guide {
  id: string;
  slug: string;
  label: string;
  title: string;
  description: string;
  h1: [string, string];
  standfirst: string;
  summary: string;
  keywords: string[];
  prompt?: boolean;
  sections: GuideSection[];
  faq: { q: string; a: string }[];
  sources: string[];
  /** ISO date this guide's text last changed, when later than GUIDES_MODIFIED. */
  modified?: string;
  published?: string;
}

export interface Source {
  label: string;
  href: string;
}

export const SOURCES = content.sources as Record<string, Source>;
export const HONEST_PROMPT = content.prompt as Record<GuideLang, string>;
export const GUIDES = { en: content.en, it: content.it } as unknown as Record<GuideLang, Guide[]>;

/**
 * First published, and the last change shared by the guides.
 * A guide that changes on its own sets `modified` to that later date;
 * the others stay on GUIDES_MODIFIED.
 */
export const GUIDES_PUBLISHED = '2026-12-05';
export const GUIDES_MODIFIED = '2026-12-05';

export const GUIDE_HUB: Record<GuideLang, string> = { en: '/guides/', it: '/it/guide/' };

export function guidePath(lang: GuideLang, slug: string): string {
  return `${GUIDE_HUB[lang]}${slug}/`;
}

export function guideById(lang: GuideLang, id: string): Guide {
  const g = GUIDES[lang].find((x) => x.id === id);
  if (!g) throw new Error(`guide ${lang}/${id} not found`);
  return g;
}

export function guideBySlug(lang: GuideLang, slug: string): Guide | undefined {
  return GUIDES[lang].find((x) => x.slug === slug);
}

/** The same guide in both languages, for hreflang. */
export function guideAlternates(id: string): Record<string, string> {
  return {
    en: guidePath('en', guideById('en', id).slug),
    it: guidePath('it', guideById('it', id).slug),
    'x-default': guidePath('en', guideById('en', id).slug),
  };
}

for (const lang of GUIDE_LANGS) {
  if (GUIDES[lang].map((g) => g.id).join() !== GUIDES.en.map((g) => g.id).join()) {
    throw new Error(`guides: ${lang} does not pair one-to-one with en`);
  }
}

/** Related guides, for in-article cross-links. Ids only; labels come from the guides. */
export const GUIDE_RELATED: Record<string, readonly string[]> = {
  editor: ['honest-prompt', 'test-yours', 'what-is'],
  'why-agrees': ['what-is', 'honest-prompt', 'test-yours'],
  'what-is': ['why-agrees', 'relationships', 'test-yours'],
  'honest-prompt': ['why-agrees', 'test-yours', 'editor'],
  relationships: ['why-agrees', 'what-is', 'honest-prompt'],
  'test-yours': ['why-agrees', 'honest-prompt', 'what-is'],
};

/** Links shown under "Learn more" on each test page. Spanish etc. fall back to English. */
export const GUIDES_FOR_TEST: Partial<Record<Lang, { label: string; href: string }[]>> = {
  en: GUIDES.en.map((g) => ({ label: g.label, href: guidePath('en', g.slug) })),
  it: GUIDES.it.map((g) => ({ label: g.label, href: guidePath('it', g.slug) })),
  es: GUIDES.en.map((g) => ({ label: g.label, href: guidePath('en', g.slug) })),
  pt: GUIDES.en.map((g) => ({ label: g.label, href: guidePath('en', g.slug) })),
  de: GUIDES.en.map((g) => ({ label: g.label, href: guidePath('en', g.slug) })),
  fr: GUIDES.en.map((g) => ({ label: g.label, href: guidePath('en', g.slug) })),
};
