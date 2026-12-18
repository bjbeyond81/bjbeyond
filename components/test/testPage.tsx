import type { Metadata } from 'next';
import { PageShell } from '@/components/chrome/PageShell';
import { AgreementTest, type GuideLink } from '@/components/test/AgreementTest';
import { MEDIA } from '@/lib/media';
import { metadataFor } from '@/lib/routes';
import { PACKS, TEST_LANGUAGES } from '@/lib/agree-test/packs';
import type { Lang } from '@/lib/agreement-test';
import { GUIDES_FOR_TEST } from '@/lib/guides';
import { siteSchema, WEBSITE_ID } from '@/lib/schema';

/** One builder for all six /…/test/ pages, so they cannot drift apart. */
export function testMetadata(lang: Lang): Metadata {
  const pack = PACKS[lang];
  const base = metadataFor(pack.path);
  const og = { url: `/media/test-og-${lang}.jpg`, width: 1200, height: 630, alt: pack.meta.ogAlt };
  return {
    ...base,
    keywords: pack.meta.keywords,
    alternates: { ...base.alternates, canonical: pack.path, languages: TEST_LANGUAGES },
    openGraph: { ...base.openGraph, locale: pack.locale, images: [og] },
    twitter: { ...base.twitter, images: [og] },
  };
}

export function TestPage({ lang }: { lang: Lang }) {
  const pack = PACKS[lang];
  const guides: readonly GuideLink[] = GUIDES_FOR_TEST[lang] ?? [];
  const url = `https://bjbeyond.it${pack.path}`;
  /* The generic graph plus this page's own nodes (GEO audit, 18 Dec 2026):
     a WebPage with a freshness date, a FAQPage and a HowTo built ONLY from
     text the page itself already shows — its description, its how-it-works
     steps, its published formula and its own “playful, not scientific”
     notice. No new claims. */
  const schema = {
    ...siteSchema(),
    '@graph': [
      ...siteSchema()['@graph'],
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: pack.meta.title,
        description: pack.meta.description,
        inLanguage: lang,
        isPartOf: { '@id': WEBSITE_ID },
        dateModified: '2026-12-18',
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: lang,
        mainEntity: [
          {
            '@type': 'Question',
            name: pack.ui.faqQ1,
            acceptedAnswer: { '@type': 'Answer', text: pack.meta.description },
          },
          {
            '@type': 'Question',
            name: pack.ui.faqQ2,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${pack.ui.formulaIntro} ${pack.ui.formula} ${pack.ui.formulaNote.replace('{min}', '5')}`,
            },
          },
          {
            '@type': 'Question',
            name: pack.ui.faqQ3,
            acceptedAnswer: { '@type': 'Answer', text: pack.ui.playfulShort || pack.ui.playful },
          },
        ],
      },
      {
        '@type': 'HowTo',
        '@id': `${url}#howto`,
        name: pack.meta.title,
        description: pack.meta.description,
        inLanguage: lang,
        step: pack.ui.how.map((text, i) => ({
          '@type': 'HowToStep',
          position: i + 1,
          text,
        })),
      },
    ],
  };
  return (
    <PageShell
      lang={lang === 'en' ? undefined : lang}
      eyebrow={pack.meta.eyebrow}
      title={pack.meta.h1}
      standfirst={pack.meta.standfirst}
      media={MEDIA.method[0]}
      compact
      schema={schema}
    >
      <AgreementTest pack={pack} guides={guides} />
    </PageShell>
  );
}
