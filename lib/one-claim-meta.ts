import type { Metadata } from 'next';
import { OC_PATHS, ogImage, type Lang, type OcPage } from './one-claim';

/**
 * Metadata for a one-claim page: absolute title, canonical, the EN/IT pair as
 * hreflang alternates, and the page's own share card.
 */
export function ocMetadata(page: OcPage, lang: Lang, title: string, description: string, shareTitle: string): Metadata {
  const path = OC_PATHS[page][lang];
  const image = { url: ogImage(page, lang), width: 1200, height: 630, alt: shareTitle };
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: path,
      languages: { en: OC_PATHS[page].en, it: OC_PATHS[page].it, 'x-default': OC_PATHS[page].en },
      types: { 'text/plain': '/llms.txt', 'application/rss+xml': '/feed.xml' },
    },
    openGraph: {
      type: 'website',
      url: path,
      siteName: 'BJ Beyond',
      locale: lang === 'it' ? 'it_IT' : 'en_US',
      title: shareTitle,
      description,
      images: [image],
    },
    twitter: { card: 'summary_large_image', site: '@Bj_Beyond', creator: '@Bj_Beyond', title: shareTitle, description, images: [image] },
  };
}
