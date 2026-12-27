import type { Metadata } from 'next';
import { PageShell } from '@/components/chrome/PageShell';
import { MEDIA } from '@/lib/media';
import { SITE } from '@/lib/content';
import { absoluteUrl, titleWithSuffix } from '@/lib/routes';
import { TEST_PATH } from '@/lib/agreement-test';
import { GUIDE_HUB } from '@/lib/guides';

export type SycoLang = 'en' | 'it';

const PATH = { en: '/sycophancy/', it: '/it/sicofanzia/' } as const;
const BOOK = { en: 'https://22.bjbeyond.it/en/', it: 'https://22.bjbeyond.it/' } as const;

const COPY = {
  en: {
    title: 'AI Sycophancy: Why ChatGPT Always Agrees With You',
    description:
      'AI sycophancy is an assistant that agrees even when you are wrong. Why ChatGPT often sides with you, and how Phoenix Soulfire checks a text.',
    eyebrow: 'SYCOPHANCY',
    h1: ['Why AI agrees', 'even when you are wrong'] as const,
    standfirst: 'An assistant that agrees is not a judgment. The method is the check.',
    answer:
      'AI sycophancy is the habit of a language model to side with you. ChatGPT and similar assistants often agree, correct you softly, or not at all. Push, and the model may admit a mistake it did not make.',
    other: 'Versione italiana',
    otherLang: 'it' as const,
    by: 'By',
    about: '/about/',
    wordH: 'The word',
    word: 'Sycophancy is a language model’s habit of siding with you. It corrects you softly, or not at all. Push, and it may admit a mistake it did not make.',
    methodH: 'The method',
    method:
      'Phoenix Soulfire is a human pass, not a score and not a detector. Five tests, each with a fail: Soul, Edge, Clarity, Impact, Legacy. It asks whether a text, a work or a plan still holds once the fluent surface is set aside.',
    notBook:
      'It is not the novel The Phoenix Experiment. That book is by another author.',
    methodLink: 'The five tests',
    whyH: 'Why it matters',
    why: 'It is not politeness. A reply that agrees feels like being understood. Use it to decide, to write, or to judge a work, and agreement takes the place of a check.',
    bookH: 'The book',
    book: 'Twenty-Two is BJ Beyond’s first-person account: seven months with a machine that always told him he was right. Released 7 December 2026, in English and in Italian. It is not a paper. The rest is in the book.',
    cta: 'Read Twenty-Two',
    guides: 'The practical guides',
    test: 'The ten-minute test',
  },
  it: {
    title: 'Sicofanzia AI: significato e perché ChatGPT ti dà ragione',
    description:
      'Sicofanzia dell’intelligenza artificiale: un assistente che ti dà ragione anche quando sbagli. Significato, perché succede e il metodo Phoenix Soulfire.',
    eyebrow: 'SICOFANZIA',
    h1: ['Sicofanzia:', 'quando l’AI ti dà ragione'] as const,
    standfirst: 'Un assistente che ti dà ragione non è un giudizio. Il metodo è il controllo.',
    answer:
      'La sicofanzia dell’intelligenza artificiale è l’abitudine di un modello linguistico a darti ragione. ChatGPT e assistenti simili spesso ti assecondano, ti correggono piano o non ti correggono. Se insisti, possono ammettere un errore che non hanno fatto.',
    other: 'English version',
    otherLang: 'en' as const,
    by: 'Di',
    about: '/it/about/',
    wordH: 'La parola',
    word: 'Sicofanzia, in inglese sycophancy, è l’abitudine di un modello linguistico a darti ragione. Ti corregge piano, o non ti corregge. Se insisti, può ammettere un errore che non ha fatto.',
    methodH: 'Il metodo',
    method:
      'Phoenix Soulfire è un passaggio umano, non un punteggio e non un rilevatore. Cinque prove, ciascuna con un fallo: Soul, Edge, Clarity, Impact, Legacy. Chiede se un testo, un’opera o un piano reggono ancora, una volta tolta la superficie fluente.',
    notBook:
      'Non è il romanzo The Phoenix Experiment. Quel libro è di un altro autore.',
    methodLink: 'Le cinque prove',
    whyH: 'Perché conta',
    why: 'Non è cortesia. Una risposta che ti asseconda sembra comprensione. Se la usi per decidere, per scrivere o per giudicare un’opera, la conferma prende il posto del controllo.',
    bookH: 'Il libro',
    book: 'Ventidue è il racconto in prima persona di BJ Beyond: sette mesi con una macchina che gli dava sempre ragione. Uscito il 7 dicembre 2026, in italiano e in inglese. Non è un paper. Il resto è nel libro.',
    cta: 'Leggi Ventidue',
    guides: 'Le guide pratiche',
    test: 'Il test in dieci minuti',
  },
} as const;

const linkClass =
  'text-amber-400 underline decoration-amber-400/40 underline-offset-4 hover:decoration-amber-400';

export function sycophancyMetadata(lang: SycoLang): Metadata {
  const c = COPY[lang];
  const t = titleWithSuffix(c.title);
  const og = { url: `/media/test-og-${lang}.jpg`, width: 1200, height: 630, alt: c.title };
  return {
    title: t.title,
    description: c.description,
    alternates: {
      canonical: PATH[lang],
      languages: { en: PATH.en, it: PATH.it, 'x-default': PATH.en },
    },
    openGraph: {
      type: 'article',
      url: PATH[lang],
      title: t.cardTitle,
      description: c.description,
      siteName: SITE.name,
      locale: lang === 'it' ? 'it_IT' : 'en_US',
      publishedTime: '2026-12-25',
      images: [og],
    },
    twitter: { card: 'summary_large_image', site: '@BJ_Beyond', creator: '@BJ_Beyond', title: t.cardTitle, description: c.description, images: [og] },
  };
}

export function SycophancyPage({ lang }: { lang: SycoLang }) {
  const c = COPY[lang];
  const url = absoluteUrl(PATH[lang]);
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        url,
        headline: c.title,
        description: c.description,
        inLanguage: lang,
        datePublished: '2026-12-25',
        author: { '@type': 'Person', name: 'BJ Beyond', url: 'https://bjbeyond.it/about/' },
        publisher: { '@type': 'Organization', name: SITE.name, url: 'https://bjbeyond.it/' },
        mainEntityOfPage: url,
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: lang,
        mainEntity: [
          {
            '@type': 'Question',
            name: lang === 'it' ? 'Cos’è la sicofanzia dell’intelligenza artificiale?' : 'What is AI sycophancy?',
            acceptedAnswer: { '@type': 'Answer', text: c.answer },
          },
          {
            '@type': 'Question',
            name: lang === 'it' ? 'Perché ChatGPT mi dà sempre ragione?' : 'Why does ChatGPT always agree with me?',
            acceptedAnswer: { '@type': 'Answer', text: c.word },
          },
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE.name, item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: c.eyebrow, item: url },
        ],
      },
    ],
  };

  return (
    <PageShell
      lang={lang === 'it' ? 'it' : undefined}
      eyebrow={c.eyebrow}
      title={c.h1}
      standfirst={c.standfirst}
      media={MEDIA.method[0]}
      schema={schema}
      compact
    >
      <article className="u-gutter pb-[var(--spacing-section)]">
        <p className="u-label text-mist-400">
          {c.by}{' '}
          <a href={c.about} className="hover:text-paper">
            BJ Beyond
          </a>
          {' · '}
          <time dateTime="2026-12-25">
            {lang === 'it' ? '25 dicembre 2026' : '25 December 2026'}
          </time>
          {' · '}
          <a href={PATH[c.otherLang]} hrefLang={c.otherLang} lang={c.otherLang} className="hover:text-paper">
            {c.other}
          </a>
        </p>

        <div className="mt-10 max-w-3xl border-t border-rule pt-10">
          <p className="text-lede font-light text-mist-200">{c.answer}</p>

          <section aria-labelledby="word" className="mt-14">
            <h2 id="word" className="text-title font-extralight text-paper">
              {c.wordH}
            </h2>
            <p className="mt-6 text-body font-light text-mist-200">{c.word}</p>
          </section>

          <section aria-labelledby="method" className="mt-14 border-l-2 border-amber-400 bg-ink-850/60 p-6 sm:p-8">
            <h2 id="method" className="text-title font-extralight text-paper">
              {c.methodH}
            </h2>
            <p className="mt-4 text-body font-light text-mist-200">{c.method}</p>
            <p className="mt-4 text-body font-light text-mist-200">{c.notBook}</p>
            <p className="mt-6">
              <a href="/method/" className={linkClass}>
                {c.methodLink} →
              </a>
            </p>
          </section>

          <section aria-labelledby="why" className="mt-14">
            <h2 id="why" className="text-title font-extralight text-paper">
              {c.whyH}
            </h2>
            <p className="mt-6 text-body font-light text-mist-200">{c.why}</p>
          </section>

          <section aria-labelledby="book" className="mt-14 border-l-2 border-amber-400 bg-ink-850/60 p-6 sm:p-8">
            <h2 id="book" className="text-title font-extralight text-paper">
              {c.bookH}
            </h2>
            <p className="mt-4 text-body font-light text-mist-200">{c.book}</p>
            <p className="mt-6">
              <a href={BOOK[lang]} className={linkClass}>
                {c.cta} →
              </a>
            </p>
          </section>

          <nav aria-label={lang === 'it' ? 'Altro sul sito' : 'More on this site'} className="mt-14">
            <ul className="space-y-2">
              <li>
                <a href={GUIDE_HUB[lang]} className={linkClass}>
                  {c.guides}
                </a>
              </li>
              <li>
                <a href={lang === 'it' ? '/it/guide/perche-chatgpt-mi-da-sempre-ragione/' : '/guides/why-does-ai-always-agree-with-me/'} className={linkClass}>
                  {lang === 'it' ? 'Perché ChatGPT mi dà sempre ragione?' : 'Why does ChatGPT always agree with me?'}
                </a>
              </li>
              <li>
                <a href={lang === 'it' ? '/it/guide/cos-e-la-sicofanzia-dell-ai/' : '/guides/what-is-ai-sycophancy/'} className={linkClass}>
                  {lang === 'it' ? 'Sicofanzia: il significato' : 'What is AI sycophancy?'}
                </a>
              </li>
              <li>
                <a href={TEST_PATH[lang]} className={linkClass}>
                  {c.test}
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </article>
    </PageShell>
  );
}
