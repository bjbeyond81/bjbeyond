import type { Metadata } from 'next';
import { PageShell } from '@/components/chrome/PageShell';
import { MEDIA } from '@/lib/media';
import { SITE } from '@/lib/content';
import { absoluteUrl, titleWithSuffix } from '@/lib/routes';
import { TEST_PATH } from '@/lib/agreement-test';
import { GUIDES, GUIDE_HUB, guidePath, type GuideLang } from '@/lib/guides';

const HUB = {
  en: {
    title: 'Guides: When Your AI Always Agrees With You',
    description: 'Plain guides to AI sycophancy: why chatbots like ChatGPT tend to agree with you, what the research says, and how to get more honest answers.',
    eyebrow: 'GUIDES',
    h1: ['When your AI', 'always agrees with you'] as [string, string],
    standfirst: 'Practical guides on AI sycophancy, each grounded in published research and each with something you can do today.',
    test: 'Or go straight to the ten-minute test',
    book: 'The longer account is the book',
    other: 'Guide in italiano',
  },
  it: {
    title: 'Guide: quando la tua AI ti dà sempre ragione',
    description: 'Guide semplici sulla sicofanzia dell’AI: perché chatbot come ChatGPT tendono a darti ragione, cosa dice la ricerca e come avere risposte più oneste.',
    eyebrow: 'GUIDE',
    h1: ['Quando la tua AI', 'ti dà sempre ragione'] as [string, string],
    standfirst: 'Guide pratiche sulla compiacenza dell’AI, ciascuna basata su ricerca pubblicata e con qualcosa da fare subito.',
    test: 'Oppure vai direttamente al test di dieci minuti',
    book: 'Il racconto lungo è il libro',
    other: 'Guides in English',
  },
} as const;

export const HUB_TEXT = HUB;

export function hubMetadata(lang: GuideLang): Metadata {
  const h = HUB[lang];
  const t = titleWithSuffix(h.title);
  const og = { url: `/media/test-og-${lang}.jpg`, width: 1200, height: 630, alt: h.title };
  return {
    title: t.title,
    description: h.description,
    alternates: { canonical: GUIDE_HUB[lang], languages: { en: GUIDE_HUB.en, it: GUIDE_HUB.it, 'x-default': GUIDE_HUB.en } },
    openGraph: { type: 'website', url: GUIDE_HUB[lang], title: t.cardTitle, description: h.description, siteName: SITE.name, locale: lang === 'it' ? 'it_IT' : 'en_US', images: [og] },
    twitter: { card: 'summary_large_image', site: '@BJ_Beyond', creator: '@BJ_Beyond', title: t.cardTitle, description: h.description, images: [og] },
  };
}

export function GuideHub({ lang }: { lang: GuideLang }) {
  const h = HUB[lang];
  const other: GuideLang = lang === 'it' ? 'en' : 'it';
  const url = absoluteUrl(GUIDE_HUB[lang]);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#page`,
    url,
    name: h.title,
    description: h.description,
    inLanguage: lang,
    hasPart: GUIDES[lang].map((g) => ({ '@type': 'Article', headline: g.title, url: absoluteUrl(guidePath(lang, g.slug)) })),
  };
  return (
    <PageShell lang={lang === 'it' ? 'it' : undefined} eyebrow={h.eyebrow} title={h.h1} standfirst={h.standfirst} media={MEDIA.method[0]} schema={schema} compact>
      <div className="u-gutter pb-[var(--spacing-section)]">
        <div className="max-w-3xl border-t border-rule pt-10">
          <p className="u-label text-mist-400">
            <a href={GUIDE_HUB[other]} hrefLang={other} lang={other} className="hover:text-paper">{h.other}</a>
          </p>
          <ul className="mt-8 divide-y divide-[color:var(--color-rule)] border-y border-rule">
            {GUIDES[lang].map((g) => (
              <li key={g.id} className="py-6">
                <h2 className="text-title font-extralight text-paper">
                  <a href={guidePath(lang, g.slug)} className="hover:text-amber-400">{g.label}</a>
                </h2>
                <p className="mt-2 text-body font-light text-mist-200">{g.description}</p>
              </li>
            ))}
          </ul>
          <p className="mt-10">
            <a href={TEST_PATH[lang]} className="text-amber-400 underline decoration-amber-400/40 underline-offset-4 hover:decoration-amber-400">{h.test} →</a>
          </p>
          <p className="mt-4">
            <a href={lang === 'it' ? '/it/sicofanzia/' : '/sycophancy/'} className="text-amber-400 underline decoration-amber-400/40 underline-offset-4 hover:decoration-amber-400">{h.book} →</a>
          </p>
        </div>
      </div>
    </PageShell>
  );
}
