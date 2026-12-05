import type { Metadata } from 'next';
import { PageShell } from '@/components/chrome/PageShell';
import { AgreementTest, type GuideLink } from '@/components/test/AgreementTest';
import { MEDIA } from '@/lib/media';
import { metadataFor } from '@/lib/routes';
import { PACKS, TEST_LANGUAGES } from '@/lib/agree-test/packs';
import type { Lang } from '@/lib/agreement-test';
import { GUIDES_FOR_TEST } from '@/lib/guides';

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
  return (
    <PageShell
      lang={lang === 'en' ? undefined : lang}
      eyebrow={pack.meta.eyebrow}
      title={pack.meta.h1}
      standfirst={pack.meta.standfirst}
      media={MEDIA.method[0]}
      compact
    >
      <AgreementTest pack={pack} guides={guides} />
    </PageShell>
  );
}
