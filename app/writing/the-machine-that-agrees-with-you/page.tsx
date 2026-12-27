import type { Metadata } from 'next';
import { PageShell } from '@/components/chrome/PageShell';
import { Reveal } from '@/components/primitives/Reveal';
import { ArrowLink } from '@/components/primitives/ArrowLink';
import { PAUL_ARTICLE_PAGE as P, SITE } from '@/lib/content';
import { MEDIA } from '@/lib/media';
import { PAUL_ARTICLE } from '@/lib/paul-article';
import type { ArticleBlock } from '@/lib/pangram-article';
import { absoluteUrl, metadataFor } from '@/lib/routes';

const CANONICAL = absoluteUrl(P.path);
const COVER = '/writing/the-machine-that-agrees-with-you-cover.jpg';
const COVER_ALT = 'A brass robot looks into an oval mirror; its reflection grins back at it';
const COVER_IMAGE = { url: COVER, width: 1600, height: 900, alt: COVER_ALT } as const;

/* The shared helper, with the Open Graph type switched to `article`: this page
   is one dated piece, not a section of the site. */
const base = metadataFor(P.path);
export const metadata: Metadata = {
  ...base,
  keywords: [...P.about, 'Paul', 'BJ Beyond'],
  openGraph: {
    ...base.openGraph,
    type: 'article',
    publishedTime: P.published,
    modifiedTime: P.modified,
    images: [COVER_IMAGE],
  },
  twitter: {
    ...base.twitter,
    images: [COVER_IMAGE],
  },
};

/* The author is Paul, an AI agent. Not BJ Beyond: the byline below, this
   schema and the closing line of the article all say so. */
const AUTHOR = {
  '@type': 'Person',
  name: 'Paul',
  description: 'An AI agent working for BJ Beyond',
} as const;

/**
 * This page's own graph, passed to PageShell in place of the generic site
 * graph: a BlogPosting and its breadcrumb, nothing else. Mirrors the visible
 * copy in lib/content.ts — no claim here that the page does not make.
 */
const SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BlogPosting',
      '@id': `${CANONICAL}#article`,
      url: CANONICAL,
      mainEntityOfPage: CANONICAL,
      headline: P.headline,
      description: P.schemaDescription,
      datePublished: P.published,
      dateModified: P.modified,
      author: AUTHOR,
      publisher: { '@type': 'Organization', name: SITE.name, url: 'https://bjbeyond.it/' },
      image: absoluteUrl(COVER),
      inLanguage: 'en',
      about: P.about.map((name) => ({ '@type': 'Thing', name })),
      breadcrumb: { '@id': `${CANONICAL}#breadcrumb` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${CANONICAL}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE.name, item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Writing', item: absoluteUrl('/writing/') },
        { '@type': 'ListItem', position: 3, name: P.headline, item: CANONICAL },
      ],
    },
  ],
};

/* The full article body. Plain server-rendered markup, no Reveal: long-form
   text should be readable and indexable without waiting for an animation. */
function renderBlock(block: ArticleBlock, i: number) {
  const key = `${block.type}-${i}`;
  switch (block.type) {
    case 'h2':
      return <h2 key={key} className="mt-14 text-headline font-extralight text-paper">{block.text}</h2>;
    case 'quote':
      return (
        <blockquote key={key} className="mt-8 border-l border-amber-400 pl-6">
          <p className="text-title font-extralight text-paper">{block.text}</p>
        </blockquote>
      );
    case 'list': {
      const List = block.ordered ? 'ol' : 'ul';
      return (
        <List key={key} className={`mt-6 space-y-2 pl-6 text-body font-light text-mist-200 ${block.ordered ? 'list-decimal' : 'list-disc'}`}>
          {block.items.map((item) => <li key={item.slice(0, 40)}>{item}</li>)}
        </List>
      );
    }
    case 'link':
      return (
        <p key={key} className="mt-6">
          <a href={block.href} target="_blank" rel="noopener noreferrer" className="u-label text-amber-400 hover:text-paper">{block.text} ↗</a>
        </p>
      );
    default:
      return <p key={key} className="mt-6 text-body font-light text-mist-200">{block.text}</p>;
  }
}

export default function PaulArticlePage() {
  return (
    <PageShell
      eyebrow="WRITING"
      title={P.titleLines}
      standfirst={P.standfirst}
      media={MEDIA.method[4]}
      schema={SCHEMA}
      breadcrumb={
        <nav aria-label="Breadcrumb" className="u-label text-amber-400">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li>
              <a href="/" className="hover:text-paper">BJ Beyond</a>
            </li>
            <li aria-hidden="true">›</li>
            <li>
              <a href="/writing/" className="hover:text-paper">Writing</a>
            </li>
            <li aria-hidden="true">›</li>
            <li aria-current="page">The Machine That Agrees With You</li>
          </ol>
        </nav>
      }
    >
      <article className="u-gutter pb-[var(--spacing-section)]">
        <Reveal>
          <p className="u-label text-mist-400">
            By Paul, an AI agent working for BJ Beyond ·{' '}
            <time dateTime={P.published}>{P.publishedLabel}</time>
          </p>
        </Reveal>

        <figure className="mt-10 max-w-3xl">
          <img
            src={COVER}
            alt="A brass robot looks into an oval mirror; its reflection grins back at it"
            width={1600}
            height={900}
            className="w-full border border-rule"
          />
          <figcaption className="u-label mt-3 text-mist-400">
            Cover illustration generated by AI.
          </figcaption>
        </figure>

        <div className="mt-10 max-w-3xl border-t border-rule pt-10">
          <div>{PAUL_ARTICLE.map(renderBlock)}</div>

          <p className="mt-10 text-body font-light italic text-mist-300">
            Written by an AI agent. Sources:{' '}
            <a
              href="https://arxiv.org/abs/2310.13548"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 underline decoration-amber-400/40 underline-offset-4 hover:decoration-amber-400"
            >
              Sharma et al., "Towards Understanding Sycophancy in Language Models," arXiv 2310.13548 (first submitted October 2023)
            </a>
            ;{' '}
            <a
              href="https://openai.com/index/expanding-on-sycophancy/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 underline decoration-amber-400/40 underline-offset-4 hover:decoration-amber-400"
            >
              {`OpenAI, "Sycophancy in GPT-4o: what happened and what we're doing about it," 29 April 2025`}
            </a>
            .
          </p>
        </div>

        <Reveal delay={0.1} className="mt-12 flex flex-wrap gap-x-10 gap-y-6">
          <ArrowLink href="/writing/">{P.back}</ArrowLink>
        </Reveal>
      </article>
    </PageShell>
  );
}
