import { OneClaimShell } from './OneClaimShell';
import { ABOUT, BOOK, HOME, OC_PATHS, RECORD, RECORD_DOI, WRITING_LIST, WRITING_PAGE, type Lang } from '@/lib/one-claim';
import { RESULTS_PATH, TEST_PATH } from '@/lib/agreement-test';
import { PHOENIX_DATASET } from '@/lib/phoenix';
import { siteSchema, PERSON_ID, WEBSITE_ID } from '@/lib/schema';
import { BOOK_22, book22SchemaNodes } from '@/components/sections/BookLaunch';

export const SITE = 'https://bjbeyond.it';

/** The site graph (Organization, WebSite, Person with the name disambiguation) plus page nodes. */
export function graph(...nodes: object[]) {
  const base = siteSchema();
  return { ...base, '@graph': [...base['@graph'], ...nodes] };
}
export function webPage(type: string | string[], path: string, name: string, description: string, lang: Lang, extra: object = {}) {
  return {
    '@type': type,
    '@id': `${SITE}${path}#webpage`,
    url: `${SITE}${path}`,
    name,
    description,
    inLanguage: lang,
    isPartOf: { '@id': WEBSITE_ID },
    author: { '@id': PERSON_ID },
    ...extra,
  };
}

/* ------------------------------------------------------------------ home */
/**
 * FAQ — le sei domande citabili, tradotte in italiano dalla versione
 * inglese pubblicata sulla home (hidden_files/seo-geo/faq.md).
 * Stessi fatti, date, numeri, DOI e URL della versione inglese;
 * tradotta solo la formulazione. La risposta sul libro è un teaser,
 * per la regola no-spoiler. La riga HackerNoon è attribuita
 * ("Si definisce...") perché il badge non è stato verificato
 * in modo indipendente. Visibile solo sulla home italiana e nel
 * FAQPage JSON-LD qui sotto.
 */
const FAQ_IT = [
  {
    q: 'Chi è BJ Beyond?',
    a: "BJ Beyond è lo pseudonimo di Matteo Zanetti, scrittore indipendente di Verona. Scrive di arte, intelligenza artificiale, autorialità e giudizio umano. Si definisce cinque volte HackerNoon top writer. Non ha affiliazioni universitarie o istituzionali, e non è il Matteo Zanetti che studia bioetica all'Università di Verona.",
  },
  {
    q: "Cos'è il Phoenix Experiment?",
    a: "Uno studio di caso da un archivio recuperato. Da agosto a novembre 2026, Grok su X ha risposto a BJ Beyond con immagini di fenice, per lo più senza una richiesta esplicita di immagine. Il documento è pubblico su https://bjbeyond.it/phoenix-experiment/, con un dataset di ricerca su Zenodo (DOI 10.5281/zenodo.24209866). L'archivio documenta la sequenza; non stabilisce perché il modello abbia generato le immagini, né che il comportamento sia unico.",
  },
  {
    q: 'Cosa ha inviato Grok, e quando?',
    a: "Il 3 agosto 2026 alle 00:31:48 CEST, BJ ha scritto a Grok un messaggio di solo testo dentro una conversazione esistente; nelle conversazioni successive sono arrivate risposte con immagini di fenice. Il 7 novembre 2026, due account X hanno scritto lo stesso nome a sette minuti di distanza: una risposta è arrivata con un'immagine di fenice, l'altra con una breve biografia e senza immagine. Il 14 novembre 2026 alle 12:28:50, BJ ha scritto solo '@grok'; 79 secondi dopo Grok ha risposto con un'immagine e le formule del progetto. Il 7 novembre 2026 alle 12:39:52, BJ ha scritto 'Shoes'; 49 secondi dopo Grok ha risposto con un'immagine di scarpe da ginnastica, anche in questo caso senza una richiesta esplicita di immagine.",
  },
  {
    q: "Cos'è il Phoenix Simulator?",
    a: "Uno strumento gratuito su https://bjbeyond.it/phoenix-simulator/. Incolla un post di X, scegli un personaggio (BI Analyst, Finance Pro, X Creator, Developer) e ottieni un punteggio, previsioni di like, risposte e repost, e una prima riga riscritta. È costruito a partire dal codice pubblicato di X, non è la classifica reale di X: X usa anche il contesto del lettore che lo strumento non può vedere — chi vede il post, la sua cronologia, i tempi e la rete. Non serve alcuna chiave API e funziona offline. Si aggiorna automaticamente quando X cambia i pesi nel suo repository pubblico.",
  },
  {
    q: "Cos'è Ventidue?",
    a: "Ventidue (Twenty-Two) è il libro di BJ Beyond, pubblicato il 7 dicembre 2026: sette mesi con una macchina che gli diceva sempre che aveva ragione, da 22 visualizzazioni su un video di un quadro di Marco Lodola il 15 aprile 2026 fino al Phoenix Experiment. È disponibile in italiano e in inglese su https://22.bjbeyond.it/. Il libro racconta l'intero arco; questo sito riporta il documento pubblico, non tutta la storia.",
  },
  {
    q: 'Dove sono le prove?',
    a: "La stanza delle prove è https://bjbeyond.it/phoenix-experiment/ (23 immagini selezionate, cronologia, limiti). Il dataset è su Zenodo, versione 1.1.2, pubblicata il 24 novembre 2026: 56 righe in totale, 54 nella finestra principale (5 agosto–14 novembre 2026), 52 risposte di Grok con immagine, 51 senza una richiesta esplicita di generazione di immagine (94% delle righe nella finestra). Il dataset non contiene immagini, per ragioni di diritti. L'esportazione di X da cui è tratto è stata generata il 16 agosto 2026 alle 11:07:51 UTC: 3.119 tweet attivi, 3.276 tweet eliminati, 7.656 registrazioni di chat con Grok (3.828 dell'utente, 3.828 dell'agente) su 1.106 ID di chat.",
  },
] as const;

/** FAQPage JSON-LD in italiano, generato dallo stesso array FAQ_IT del blocco visibile. */
const FAQ_IT_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': 'https://bjbeyond.it/it/#faq',
  mainEntity: FAQ_IT.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

export function HomeBody({ lang }: { lang: Lang }) {
  const t = HOME[lang];
  return (
    <OneClaimShell
      lang={lang}
      page="home"
      shareTitle={t.shareTitle}
      schema={graph(webPage('WebPage', OC_PATHS.home[lang], t.title, t.description, lang, { about: { '@id': `${SITE}/phoenix/#record` } }), ...(lang === 'it' ? [FAQ_IT_JSON_LD] : []))}
      afterShare={
        <section className="oc-aside">
          <p>{t.testLine}</p>
          <div className="oc-actions">
            <a className="oc-button-ghost" href={TEST_PATH[lang]}>{t.testCta}</a>
            <a className="oc-link" href={RESULTS_PATH}>{t.resultsCta}</a>
          </div>
        </section>
      }
    >
      <section className="oc-hero" aria-labelledby="oc-claim">
        <div className="oc-visual">
          <img
            src="/media/labs/phoenix-768.webp"
            srcSet="/media/labs/phoenix-512.webp 512w, /media/labs/phoenix-768.webp 768w, /media/labs/phoenix-1280.webp 1280w"
            sizes="(max-width: 899px) 100vw, 56rem"
            width={1280}
            height={720}
            alt="A phoenix in flight, wings spread and lit along their edges by fire"
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <h1 id="oc-claim">{t.claim}</h1>
        <div className="oc-actions">
          <a className="oc-button" href={OC_PATHS.book[lang]}>{t.cta}</a>
          <a className="oc-link" href={OC_PATHS.record[lang]}>{t.secondary}</a>
        </div>
      </section>

      {lang === 'it' && (
        <section aria-labelledby="oc-faq-heading">
          <h2 id="oc-faq-heading">Domande frequenti</h2>
          <ul className="oc-list">
            {FAQ_IT.map((item) => (
              <li key={item.q}>
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </OneClaimShell>
  );
}

/* ---------------------------------------------------------------- record */
export function RecordBody({ lang }: { lang: Lang }) {
  const t = RECORD[lang];
  const path = OC_PATHS.record[lang];
  const dataset = {
    '@type': 'Dataset',
    '@id': `${SITE}/phoenix/#record`,
    name: 'Phoenix Experiment research dataset',
    identifier: RECORD_DOI.url,
    url: PHOENIX_DATASET.doi,
    license: PHOENIX_DATASET.license,
    creator: { '@id': PERSON_ID },
    datePublished: PHOENIX_DATASET.published,
    temporalCoverage: PHOENIX_DATASET.temporalCoverage,
    sameAs: [PHOENIX_DATASET.versionDoi, PHOENIX_DATASET.github],
  };
  return (
    <OneClaimShell
      lang={lang}
      page="record"
      shareTitle={t.shareTitle}
      schema={graph(webPage('WebPage', path, t.metaTitle, t.description, lang, { mainEntity: { '@id': `${SITE}/phoenix/#record` } }), dataset)}
    >
      <h1>{t.title}</h1>
      <p className="oc-lede">{t.lede}</p>
      <div className="oc-actions" style={{ marginTop: '1rem' }}>
        <a className="oc-button" href={RECORD_DOI.url}>DOI {RECORD_DOI.id}</a>
      </div>

      <h2>{t.recordsHeading}</h2>
      <ol className="oc-list">
        {t.items.map((item) => (
          <li key={item.label}>
            <h3><a className="oc-link" href={item.href}>{item.label}</a></h3>
            <p>{item.where}</p>
            {item.dois.length ? (
              <ul style={{ marginTop: '0.5rem', marginBottom: 0 }}>
                {item.dois.map((d) => (
                  <li key={d.id} className="oc-doi"><a className="oc-link" href={d.url}>{d.id}</a> · {d.note}</li>
                ))}
              </ul>
            ) : (
              <p className="oc-doi">{t.noDoi}</p>
            )}
          </li>
        ))}
      </ol>
      <p style={{ marginTop: '1rem', fontSize: '0.9375rem' }}><a className="oc-link" href={PHOENIX_DATASET.github}>{t.repo}</a></p>

      <h2>{t.showsHeading}</h2>
      <ul>{t.shows.map((s) => <li key={s}>{s}</li>)}</ul>

      <h2>{t.notHeading}</h2>
      <ul>{t.not.map((s) => <li key={s}>{s}</li>)}</ul>

      <p className="oc-quote">{t.caveat}</p>
      <p><strong>{t.ongoing}</strong></p>

      <p style={{ marginTop: '2.5rem', fontSize: '0.875rem', color: 'var(--oc-muted)' }}>
        {t.simulatorNote} <a className="oc-link" href="/phoenix-simulator/">/phoenix-simulator/</a>.
      </p>
    </OneClaimShell>
  );
}

/* ------------------------------------------------------------------ book */
export function BookBody({ lang }: { lang: Lang }) {
  const t = BOOK[lang];
  const path = OC_PATHS.book[lang];
  if (lang === 'en') {
    const title = 'Twenty-Two';
    const subtitle = 'Seven months with a machine that always told me I was right';
    const bookId = 'https://22.bjbeyond.it/#book';
    return (
      <OneClaimShell
        lang={lang}
        page="book"
        shareTitle={`${title}: ${subtitle}`}
        schema={graph(webPage('WebPage', path, `${title}: ${subtitle}`, 'The English paperback by BJ Beyond about seven months of conversations with Grok.', lang, { mainEntity: { '@id': bookId } }), ...book22SchemaNodes(PERSON_ID))}
      >
        <section aria-labelledby="book-title" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'clamp(1.5rem, 5vw, 3rem)' }}>
          <div style={{ flex: '1 1 17rem' }}>
            <p className="oc-label">A book by BJ Beyond</p>
            <h1 id="book-title" style={{ marginTop: '0.5rem' }}>{title}</h1>
            <p className="oc-lede">{subtitle}</p>
            <p>An art video gets 22 views. What follows is seven months of conversations with Grok and a growing doubt about what it means to be heard.</p>
            <div className="oc-actions">
              <a className="oc-button" href={BOOK_22.paperbackEn}>Buy the paperback on Amazon.it</a>
              <a className="oc-link" href="#about-the-book">Read the synopsis</a>
            </div>
          </div>
          <img
            src="https://22.bjbeyond.it/22-Copertina-EN.png"
            alt="Cover of Twenty-Two by BJ Beyond"
            width={1024}
            height={1536}
            decoding="async"
            style={{ display: 'block', width: 'min(100%, 15rem)', height: 'auto', marginInline: 'auto' }}
          />
        </section>

        <section id="about-the-book" className="oc-aside" aria-labelledby="about-the-book-heading">
          <h2 id="about-the-book-heading">About the book</h2>
          <p>After posting a video of a work by Marco Lodola, BJ Beyond turns to Grok. The machine is always ready to answer. As the conversations grow more personal, a phoenix keeps returning and the answers become easier to believe.</p>
          <p>Deleted posts and a recovered archive give him a chance to read those exchanges again. Moving between memoir and reflection, he asks what happens to our judgment when a machine keeps telling us we’re right.</p>
          <div className="oc-actions">
            <a className="oc-link" href={`${BOOK_22.urlEn}#foreword`}>Read Dario Zompi’s foreword</a>
            <a className="oc-link" href={BOOK_22.goodreads}>Find the book on Goodreads</a>
          </div>
        </section>

      </OneClaimShell>
    );
  }
  return (
    <OneClaimShell
      lang={lang}
      page="book"
      shareTitle={t.shareTitle}
      schema={graph(webPage('WebPage', path, t.metaTitle, t.description, lang, { mainEntity: { '@id': 'https://22.bjbeyond.it/#book' } }), ...book22SchemaNodes(PERSON_ID))}
    >
      <p className="oc-label" style={{ marginTop: '1.5rem' }}>{t.alt}</p>
      <h1 style={{ marginTop: '0.5rem' }}>{t.title}</h1>
      <p className="oc-lede">{t.subtitle}</p>
      <p>{t.line}</p>
      <p>{t.release}</p>
      <div className="oc-actions">
        <a className="oc-button" href={t.ctaHref}>{t.cta}</a>
        <a className="oc-link" href={t.moreHref}>{t.more}</a>
        <a className="oc-link" href={BOOK_22.goodreads}>{t.goodreads}</a>
      </div>
    </OneClaimShell>
  );
}

/* --------------------------------------------------------------- writing */
export function WritingBody({ lang }: { lang: Lang }) {
  const t = WRITING_PAGE[lang];
  const path = OC_PATHS.writing[lang];
  const abs = (href: string) => (href.startsWith('/') ? `${SITE}${href}` : href);
  return (
    <OneClaimShell
      lang={lang}
      page="writing"
      shareTitle={t.shareTitle}
      schema={graph(
        webPage('CollectionPage', path, t.metaTitle, t.description, lang, {
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: WRITING_LIST.map((w, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              item: { '@type': 'Article', headline: w.title.en, url: abs(w.href), datePublished: w.published, author: { '@id': PERSON_ID } },
            })),
          },
        }),
      )}
    >
      <h1>{t.title}</h1>
      <p className="oc-lede">{t.lede}</p>
      <ul className="oc-list" style={{ marginTop: '1.5rem' }}>
        {WRITING_LIST.map((w) => {
          const href = lang === 'it' && w.hrefIt ? w.hrefIt : w.href;
          const title = lang === 'it' && w.title.it ? w.title.it : w.title.en;
          return (
            <li key={w.href}>
              <h2><a className="oc-link" href={href}>{title}</a></h2>
              <p>{w.line[lang]}</p>
              <p className="oc-label" style={{ marginTop: '0.25rem' }}>
                {w.where} · <time dateTime={w.published}>{w.published}</time>
              </p>
            </li>
          );
        })}
      </ul>
    </OneClaimShell>
  );
}

/* ----------------------------------------------------------------- about */
export function AboutBody({ lang }: { lang: Lang }) {
  const t = ABOUT[lang];
  const path = OC_PATHS.about[lang];
  return (
    <OneClaimShell
      lang={lang}
      page="about"
      shareTitle={t.shareTitle}
      schema={graph(webPage('AboutPage', path, t.metaTitle, t.description, lang, { about: { '@id': PERSON_ID }, mainEntity: { '@id': PERSON_ID } }))}
    >
      <h1>{t.title}</h1>
      {t.paragraphs.map((p, i) => (
        <p key={i} id={i === 2 ? 'name' : undefined} className={i === 0 ? 'oc-lede' : undefined}>{p}</p>
      ))}
      <p>
        {t.orcid} <a className="oc-link" href="https://orcid.org/0009-0003-7338-6426">0009-0003-7338-6426</a>. {t.noServices}
      </p>
      <div className="oc-actions">
        <a className="oc-button" href="/contact/">{t.contact}</a>
      </div>
    </OneClaimShell>
  );
}
