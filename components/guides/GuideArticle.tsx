import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PageShell } from '@/components/chrome/PageShell';
import { MEDIA } from '@/lib/media';
import { SITE } from '@/lib/content';
import { absoluteUrl, titleWithSuffix } from '@/lib/routes';
import { TEST_PATH } from '@/lib/agreement-test';
import {
  GUIDES,
  GUIDES_MODIFIED,
  GUIDES_PUBLISHED,
  GUIDE_HUB,
  GUIDE_RELATED,
  HONEST_PROMPT,
  SOURCES,
  guideAlternates,
  guideById,
  guidePath,
  type Guide,
  type GuideLang,
} from '@/lib/guides';
import { CopyButton } from './CopyButton';

const linkClass =
  'text-amber-400 underline decoration-amber-400/40 underline-offset-4 hover:decoration-amber-400';

const T = {
  en: {
    eyebrow: 'GUIDE',
    hub: 'Guides',
    by: 'By',
    published: '5 December 2026',
    summary: 'In short',
    summaryLabel: 'IN SHORT',
    promptTitle: 'The prompt, ready to copy',
    promptIntro: 'Paste it at the start of a chat, or save it in your custom instructions so it applies every time.',
    copy: 'Copy the prompt',
    copied: 'Copied',
    faq: 'Questions people ask',
    sources: 'Sources',
    sourceAria: 'source',
    more: 'More guides',
    cta: 'Take the ten-minute test',
    ctaText: 'Nine trap prompts for your own AI and an Agreement Index from 0 to 100. A playful self-assessment, not a scientific measure. Your answers never leave the page.',
    other: 'Versione italiana',
    newTab: '(opens in a new tab)',
  },
  it: {
    eyebrow: 'GUIDA',
    hub: 'Guide',
    by: 'Di',
    published: '5 dicembre 2026',
    summary: 'In breve',
    summaryLabel: 'IN BREVE',
    promptTitle: 'Il prompt, pronto da copiare',
    promptIntro: 'Incollalo all’inizio di una chat, o salvalo nelle istruzioni personalizzate perché valga sempre.',
    copy: 'Copia il prompt',
    copied: 'Copiato',
    faq: 'Domande frequenti',
    sources: 'Fonti',
    sourceAria: 'fonte',
    more: 'Altre guide',
    cta: 'Fai il test in dieci minuti',
    ctaText: 'Nove prompt-trappola per la tua AI e un Indice di Ragione da 0 a 100. Un’autovalutazione per gioco, non una misura scientifica. Le tue risposte non lasciano la pagina.',
    other: 'English version',
    newTab: '(si apre in una nuova scheda)',
  },
} as const;

/** Renders the inline markup described in lib/guides.ts. */
function inline(text: string, lang: GuideLang, cites: string[]): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\((test:|guide:[\w-]+)\)|\[(\w+)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) {
      const target = m[2];
      const href = target === 'test:' ? TEST_PATH[lang] : guidePath(lang, guideById(lang, target.slice(6)).slug);
      out.push(
        <a key={k++} href={href} className={linkClass}>
          {m[1]}
        </a>,
      );
    } else if (m[3] && SOURCES[m[3]]) {
      const n = cites.indexOf(m[3]) + 1;
      out.push(
        <sup key={k++}>
          <a href={`#src-${m[3]}`} className="text-amber-400 no-underline hover:text-paper" aria-label={`${T[lang].sourceAria} ${n}`}>
            [{n}]
          </a>
        </sup>,
      );
    } else {
      out.push(m[0]);
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function plain(text: string): string {
  return text.replace(/\[([^\]]+)\]\((?:test:|guide:[\w-]+)\)/g, '$1').replace(/\s*\[(\w+)\]/g, '');
}

export function guideMetadata(lang: GuideLang, g: Guide): Metadata {
  const path = guidePath(lang, g.slug);
  const t = titleWithSuffix(g.title);
  const title = t.cardTitle;
  const og = { url: `/media/test-og-${lang}.jpg`, width: 1200, height: 630, alt: g.title };
  return {
    title: t.title,
    description: g.description,
    keywords: g.keywords,
    alternates: { canonical: path, languages: guideAlternates(g.id) },
    openGraph: {
      type: 'article',
      url: path,
      title,
      description: g.description,
      siteName: SITE.name,
      locale: lang === 'it' ? 'it_IT' : 'en_US',
      publishedTime: g.published ?? GUIDES_PUBLISHED,
      modifiedTime: g.modified ?? GUIDES_MODIFIED,
      images: [og],
    },
    twitter: { card: 'summary_large_image', site: '@BJ_Beyond', creator: '@BJ_Beyond', title, description: g.description, images: [og] },
  };
}

function schema(lang: GuideLang, g: Guide) {
  const url = absoluteUrl(guidePath(lang, g.slug));
  const other: GuideLang = lang === 'it' ? 'en' : 'it';
  const og = guideById(other, g.id);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        url,
        mainEntityOfPage: url,
        headline: g.title,
        description: g.description,
        datePublished: g.published ?? GUIDES_PUBLISHED,
        dateModified: g.modified ?? GUIDES_MODIFIED,
        inLanguage: lang,
        author: { '@type': 'Person', name: 'BJ Beyond', url: 'https://bjbeyond.it/about/' },
        publisher: { '@type': 'Organization', name: SITE.name, url: 'https://bjbeyond.it/' },
        image: absoluteUrl(`/media/test-og-${lang}.jpg`),
        keywords: g.keywords.join(', '),
        citation: g.sources.map((s) => ({ '@type': 'CreativeWork', name: SOURCES[s].label, url: SOURCES[s].href })),
        translationOfWork: lang === 'it' ? { '@type': 'Article', name: og.title, url: absoluteUrl(guidePath(other, og.slug)), inLanguage: other } : undefined,
        breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: lang,
        mainEntity: g.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE.name, item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: T[lang].hub, item: absoluteUrl(GUIDE_HUB[lang]) },
          { '@type': 'ListItem', position: 3, name: plain(g.label), item: url },
        ],
      },
    ],
  };
}

export function GuideArticle({ lang, guide: g }: { lang: GuideLang; guide: Guide }) {
  const t = T[lang];
  const other: GuideLang = lang === 'it' ? 'en' : 'it';
  const otherGuide = guideById(other, g.id);
  const cites = g.sources;
  return (
    <PageShell
      lang={lang === 'it' ? 'it' : undefined}
      eyebrow={t.eyebrow}
      title={g.h1}
      standfirst={g.standfirst}
      media={MEDIA.method[0]}
      schema={schema(lang, g)}
      compact
      breadcrumb={
        <nav aria-label="Breadcrumb" className="u-label text-amber-400">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li><a href="/" className="hover:text-paper">BJ Beyond</a></li>
            <li aria-hidden="true">›</li>
            <li><a href={GUIDE_HUB[lang]} className="hover:text-paper">{t.hub}</a></li>
            <li aria-hidden="true">›</li>
            <li aria-current="page">{g.label}</li>
          </ol>
        </nav>
      }
    >
      <article className="u-gutter pb-[var(--spacing-section)]">
        <p className="u-label text-mist-400">
          {t.by} <a href={lang === 'it' ? '/it/about/' : '/about/'} className="hover:text-paper">BJ Beyond</a> · <time dateTime={g.published ?? GUIDES_PUBLISHED}>{g.published ? new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(g.published)) : t.published}</time> ·{' '}
          <a href={guidePath(other, otherGuide.slug)} hrefLang={other} lang={other} className="hover:text-paper">{t.other}</a>
        </p>

        <div className="mt-10 max-w-3xl border-t border-rule pt-10">
          <aside aria-label={t.summary} className="border-l-2 border-amber-400 bg-ink-850/60 p-6 sm:p-8">
            <p className="u-label text-amber-400">{t.summaryLabel}</p>
            <p className="mt-3 text-body font-light text-mist-200">{g.summary}</p>
          </aside>

          <nav aria-label={lang === 'it' ? 'Guide correlate' : 'Related guides'} className="mt-8">
            <p className="u-label text-mist-400">{lang === 'it' ? 'Guide correlate' : 'Related guides'}</p>
            <ul className="mt-3 space-y-2">
              {(GUIDE_RELATED[g.id] ?? []).map((id) => {
                const related = guideById(lang, id);
                return (
                  <li key={id}>
                    <a href={guidePath(lang, related.slug)} className={linkClass}>{related.label}</a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {g.prompt ? (
            <section aria-labelledby="prompt" className="mt-14">
              <h2 id="prompt" className="text-title font-extralight text-paper">{t.promptTitle}</h2>
              <p className="mt-4 text-body font-light text-mist-200">{t.promptIntro}</p>
              <blockquote className="mt-5 border border-rule bg-ink-850 p-5 text-body font-light text-paper">
                {HONEST_PROMPT[lang]}
              </blockquote>
              <CopyButton text={HONEST_PROMPT[lang]} label={t.copy} done={t.copied} />
            </section>
          ) : null}

          {g.sections.map((s, i) => (
            <section key={s.h} aria-labelledby={`s${i}`} className="mt-14">
              <h2 id={`s${i}`} className="text-title font-extralight text-paper">{s.h}</h2>
              {(s.p ?? []).map((p) => (
                <p key={p.slice(0, 40)} className="mt-6 text-body font-light text-mist-200">{inline(p, lang, cites)}</p>
              ))}
              {s.list ? (
                <ul className="mt-6 list-disc space-y-3 pl-6 text-body font-light text-mist-200 marker:text-amber-400">
                  {s.list.map((li) => (
                    <li key={li.slice(0, 40)}>{inline(li, lang, cites)}</li>
                  ))}
                </ul>
              ) : null}
              {s.table ? (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full border-collapse border-y border-rule text-left">
                    <thead>
                      <tr className="border-b border-rule">
                        {s.table.head.map((h) => (
                          <th key={h} scope="col" className="py-2 pr-4 text-meta font-normal text-mist-300">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.table.rows.map((row, ri) => (
                        <tr key={ri} className="border-b border-rule align-top last:border-b-0">
                          {row.map((cell, ci) =>
                            ci === 0 ? (
                              <th key={ci} scope="row" className="py-3 pr-4 text-body font-normal text-paper">{inline(cell, lang, cites)}</th>
                            ) : (
                              <td key={ci} className="py-3 pr-4 text-body font-light text-mist-200">{inline(cell, lang, cites)}</td>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </section>
          ))}

          <section aria-labelledby="cta" className="mt-14 border-l-2 border-amber-400 bg-ink-850/60 p-6 sm:p-8">
            <h2 id="cta" className="text-title font-extralight text-paper">
              <a href={TEST_PATH[lang]} className="hover:text-amber-400">{t.cta} →</a>
            </h2>
            <p className="mt-3 text-body font-light text-mist-200">{t.ctaText}</p>
          </section>

          <section aria-labelledby="faq" className="mt-14">
            <h2 id="faq" className="text-title font-extralight text-paper">{t.faq}</h2>
            <dl className="mt-6 space-y-6">
              {g.faq.map((f) => (
                <div key={f.q}>
                  <dt className="text-lede font-light text-paper">{f.q}</dt>
                  <dd className="mt-2 text-body font-light text-mist-200">{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="sources" className="mt-14 border-t border-rule pt-10">
            <h2 id="sources" className="text-title font-extralight text-paper">{t.sources}</h2>
            <ol className="mt-5 list-decimal space-y-3 pl-6 text-meta text-mist-300 marker:text-amber-400">
              {cites.map((s) => (
                <li key={s} id={`src-${s}`}>
                  {SOURCES[s].label}.{' '}
                  <a href={SOURCES[s].href} className={linkClass} target="_blank" rel="noopener noreferrer">
                    {SOURCES[s].href.replace(/^https:\/\//, '')}
                    <span className="sr-only"> {t.newTab}</span>
                  </a>
                </li>
              ))}
            </ol>
          </section>

          <nav aria-labelledby="more" className="mt-14">
            <h2 id="more" className="text-title font-extralight text-paper">{t.more}</h2>
            <ul className="mt-4 space-y-2">
              {GUIDES[lang].filter((x) => x.id !== g.id).map((x) => (
                <li key={x.id}><a href={guidePath(lang, x.slug)} className={linkClass}>{x.label}</a></li>
              ))}
            </ul>
          </nav>
        </div>
      </article>
    </PageShell>
  );
}
