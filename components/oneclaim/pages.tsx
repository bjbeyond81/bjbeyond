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

/** Reuse the existing editorial recognition image and link to its source profile. */
export function HackerNoonBadge({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  return (
    <figure className="oc-badge" style={{ margin: '1.5rem 0' }}>
      <a
        href="https://hackernoon.com/u/bj_beyond"
        aria-label={lang === 'it' ? '5× HackerNoon Top Writer — profilo di BJ Beyond' : '5× HackerNoon Top Writer — BJ Beyond profile'}
        style={{ display: 'inline-block', width: compact ? 160 : 200, maxWidth: '100%' }}
      >
        <img
          src="/media/hackernoon-top-writer.jpg"
          alt="5× HackerNoon Top Writer"
          width={1080}
          height={1350}
          loading="lazy"
          decoding="async"
          style={{ display: 'block', width: '100%', maxWidth: '100%', height: 'auto' }}
        />
      </a>
      <a
        href="https://hackernoon.com/u/bj_beyond"
        aria-label={lang === 'it' ? 'BJ Beyond n. 4 tra i Top Writer di HackerNoon — General Tech' : 'BJ Beyond ranked #4 among HackerNoon Top Writers — General Tech'}
        style={{ display: 'block', width: compact ? 340 : 460, maxWidth: '100%', marginTop: '0.75rem' }}
      >
        <img
          src="/media/hackernoon-top4-general-tech.svg"
          alt={lang === 'it' ? 'Scheda HackerNoon di BJ Beyond, n. 4 tra i Top Writer nella categoria General Tech' : 'HackerNoon card of BJ Beyond, ranked #4 among Top Writers in the General Tech category'}
          width={689}
          height={226}
          loading="lazy"
          decoding="async"
          style={{ display: 'block', width: '100%', maxWidth: '100%', height: 'auto', borderRadius: 12 }}
        />
      </a>
      <figcaption style={{ marginTop: '0.6rem', fontSize: '0.9rem', opacity: 0.85 }}>
        {lang === 'it'
          ? 'N. 4 tra i Top Writer di HackerNoon nella categoria General Tech (dicembre 2026).'
          : 'Ranked #4 among HackerNoon Top Writers in the General Tech category (December 2026).'}
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ home */
/**
 * FAQ: le otto domande citabili, tradotte in italiano dalla versione
 * inglese pubblicata sulla home (hidden_files/seo-geo/faq.md).
 * Stessi fatti, date, numeri, DOI e URL della versione inglese;
 * tradotta solo la formulazione. La risposta sul libro è un teaser,
 * per la regola no-spoiler. La riga HackerNoon è attribuita
 * ("Si definisce...") perché il badge non è stato verificato
 * in modo indipendente. Le ultime due domande rispecchiano le due
 * aggiunte alla home inglese con le correzioni di gennaio 2027.
 * Visibile solo sulla home italiana e nel FAQPage JSON-LD qui sotto.
 */
const FAQ_IT = [
  {
    q: 'Chi è BJ Beyond?',
    a: "BJ Beyond è uno scrittore indipendente con base a Verona, in Italia (ORCID 0009-0003-7338-6426). Scrive di arte, intelligenza artificiale, autorialità e giudizio umano. È autore di Ventidue e ideatore del Phoenix Experiment. Non ha affiliazioni istituzionali.",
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
    a: "La stanza delle prove è https://bjbeyond.it/phoenix-experiment/ (23 immagini selezionate, cronologia, limiti). Il dataset è su Zenodo, versione 1.2, pubblicata il 10 dicembre 2026: 57 righe in totale, 54 nella finestra principale (5 agosto–14 novembre 2026), 52 risposte di Grok con immagine, 51 senza una richiesta esplicita di generazione di immagine (94% delle righe nella finestra). Il dataset non contiene immagini, per ragioni di diritti. L'esportazione di X da cui è tratto è stata generata il 16 agosto 2026 alle 11:07:51 UTC: 3.119 tweet attivi, 3.276 tweet eliminati, 7.656 registrazioni di chat con Grok (3.828 dell'utente, 3.828 dell'agente) su 1.106 ID di chat.",
  },
  {
    q: 'È solo un account?',
    a: "L'archivio copre un solo account, quello di BJ Beyond. Per questo è seguito un test confermativo pre-registrato: Grok ha risposto con immagini di fenice a 12 menzioni di trattamento su 40, contro 0 su 20 menzioni di controllo (test esatto di Fisher, p = 0,0053). Il registro documenta la sequenza. Non stabilisce una causalità, non dimostra una memoria persistente del modello e non sostiene che il comportamento sia unico.",
  },
  {
    q: 'Serve il libro per usare il sito?',
    a: 'No. Il registro pubblico, il dataset, la stanza delle prove e gli strumenti di questo sito stanno in piedi da soli. Ventidue racconta la storia completa dietro il registro, con le parole dell\u2019autore, ma niente su questo sito richiede il libro.',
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

/** Nodo SoftwareApplication per il Phoenix Simulator, aggiunto al grafo
 * della home qui sotto. Solo fatti, dalla voce dello strumento e dalla
 * risposta FAQ qui sopra. */
const SIMULATOR_SCHEMA_IT = {
  '@type': 'SoftwareApplication',
  name: 'Phoenix Simulator',
  url: 'https://bjbeyond.it/phoenix-simulator/',
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Web browser',
  description:
    'Incolla un post di X, scegli un personaggio (BI Analyst, Finance Pro, X Creator, Developer) e ottieni un punteggio, previsioni di like, risposte e repost, e una prima riga riscritta. Costruito a partire dal codice pubblicato di X, non dalla classifica reale di X. Non serve alcuna chiave API e funziona offline.',
};

/** The four numbers, in the verified order — same facts as the English home. */
const NUMBERS_IT = [
  { value: '22', label: 'visualizzazioni', source: 'Video Lodola · 15 aprile 2026' },
  { value: '15.000', label: 'visualizzazioni', source: 'Video Nick Celt · 18 aprile 2026' },
  { value: '7.656', label: 'messaggi Grok in 1.106 conversazioni', source: 'Archivio X · 16 agosto 2026' },
  { value: '79', label: 'secondi', source: '14 novembre 2026 · solo “@grok” · Risposta: “Signal received. Phoenix claims the night sky.”' },
] as const;

/**
 * Tools — same seven as the English home. Only the Phoenix Simulator carries
 * a description, because that is the only description the brief verifies;
 * the rest are name + link so nothing is invented. AI Test points at the
 * Italian test route, which exists.
 */
const TOOLS_IT = [
  {
    name: 'Phoenix Simulator',
    href: '/phoenix-simulator/',
    note: 'Costruito a partire dal codice pubblicato di X, non dalla classifica reale di X. Non serve alcuna chiave API.',
  },
  { name: 'Frequency Studio', href: '/frequency/', note: null },
  { name: 'AI Test', href: '/it/test/', note: 'Il test delle domande-trappola.' },
  { name: 'Timeline', href: '/timeline/', note: null },
  { name: 'Soulfire Test', href: '/soulfire-test/', note: null },
  { name: 'Dataset Explorer', href: '/dataset-explorer/', note: null },
] as const;

/** Scoped styles for the Italian home sections below (numbers, tools, book). */
const HOME_IT_CSS = `
.oc-who { font-size: 1.125rem; line-height: 1.5; color: var(--oc-text); }
.oc-it-sec { border-top: 1px solid var(--oc-rule); margin-top: 3rem; padding-top: 2rem; }
.oc-it-sec > h2 { font-size: .8125rem; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: .12em; text-transform: uppercase; color: var(--oc-muted); margin: 0 0 .75rem; }
.oc-it-dek { font-size: 1rem; color: var(--oc-muted); }
.oc-it-numbers { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; margin-top: 1.25rem; }
.oc-it-number { border-top: 2px solid var(--oc-accent); padding-top: 1rem; }
.oc-it-num { margin: 0 0 .5rem !important; }
.oc-it-num b { display: block; font-weight: 300; font-size: 2rem; line-height: 1.05; color: var(--oc-accent); }
.oc-it-num span { display: block; margin-top: .35rem; font-size: 1rem; line-height: 1.4; color: var(--oc-text); }
.oc-it-source { margin: 0 !important; font-size: .875rem; line-height: 1.5; color: var(--oc-muted); }
.oc-it-tools { list-style: none; margin: 1.25rem 0 0; padding: 0; display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
.oc-it-tools a { display: flex; flex-direction: column; gap: .35rem; height: 100%; padding: 1.25rem 1.25rem 1rem; background: #111113; border: 1px solid var(--oc-rule); border-radius: 2px; text-decoration: none; }
.oc-it-tools a:hover, .oc-it-tools a:focus-visible { border-color: var(--oc-accent); }
.oc-it-tool-name { font-size: 1.125rem; line-height: 1.3; color: var(--oc-text); }
.oc-it-tool-note { font-size: .9375rem; line-height: 1.5; color: var(--oc-soft); }
.oc-it-tool-path { margin-top: auto; padding-top: .5rem; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-size: .8125rem; color: var(--oc-accent); }
.oc-it-book { display: grid; grid-template-columns: 1fr 12rem; gap: 1.5rem; align-items: start; }
.oc-it-eyebrow-gold { color: var(--oc-accent); }
.oc-it-book h2 { margin: .5rem 0 .25rem !important; font-weight: 300; font-size: 2rem; line-height: 1.1; letter-spacing: -.02em; color: var(--oc-text); text-transform: none; font-family: var(--font-inter), ui-sans-serif, system-ui, sans-serif; }
.oc-it-book-sub { margin: 0 0 .75rem !important; font-size: 1.1875rem; color: var(--oc-text); }
.oc-it-book-line { margin: 0 0 1.25rem !important; }
.oc-it-book-facts { margin: 0 0 1.5rem; display: grid; gap: .5rem; }
.oc-it-book-facts > div { display: flex; gap: 1rem; border-top: 1px solid var(--oc-rule); padding-top: .5rem; }
.oc-it-book-facts dt { flex: 0 0 6rem; font-size: .875rem; color: var(--oc-muted); }
.oc-it-book-facts dd { margin: 0; font-size: .9375rem; color: var(--oc-text); }
.oc-it-book .oc-actions { margin-top: 0; }
.oc-it-book img { display: block; width: 100%; height: auto; border: 1px solid var(--oc-rule); }
@media (max-width: 560px) {
  .oc-it-numbers { grid-template-columns: 1fr; }
  .oc-it-tools { grid-template-columns: 1fr; }
  .oc-it-book { grid-template-columns: 1fr; }
  .oc-it-book img { width: min(100%, 12rem); margin-inline: auto; }
}
`;

export function HomeBody({ lang }: { lang: Lang }) {
  const t = HOME[lang];
  return (
    <OneClaimShell
      lang={lang}
      page="home"
      shareTitle={t.shareTitle}
      schema={graph(webPage('WebPage', OC_PATHS.home[lang], t.title, t.description, lang, { about: { '@id': `${SITE}/phoenix/#record` }, dateModified: '2026-12-23' }), ...(lang === 'it' ? [FAQ_IT_JSON_LD, SIMULATOR_SCHEMA_IT] : []))}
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
            alt={lang === 'it' ? 'Una fenice in volo con le ali illuminate dal fuoco' : 'A phoenix in flight with fire along its wings'}
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <h1 id="oc-claim">{t.claim}</h1>
        {/* Who BJ Beyond is, in the first screen: the claim says "one writer" /
            "uno scrittore", this line names him. Since the January 2027
            homepage fixes, "Leggi il registro" is the only button in the
            hero; the book link is a plain link, clearly secondary. */}
        <p className="oc-who">
          {lang === 'it'
            ? 'BJ Beyond è uno scrittore indipendente di Verona. In Ventidue racconta sette mesi con una macchina che gli dava sempre ragione. Con The Phoenix Experiment documenta le immagini ricorrenti nelle risposte di Grok su X.'
            : 'BJ Beyond is an independent writer in Verona, Italy.'}
        </p>
        <div className="oc-actions">
          <a className="oc-button" href={OC_PATHS.record[lang]}>{t.secondary}</a>
          <a className="oc-link" href={OC_PATHS.book[lang]}>{t.cta} →</a>
          {lang === 'it' ? (
            <a className="oc-link" href="/it/guide/">Guide: perché l’AI ti dà ragione →</a>
          ) : null}
          <a className="oc-link" href="/bot-room/">{lang === 'it' ? 'Guarda gli agenti giocare e scrivere' : 'Watch agents play and write'}</a>
        </div>
      </section>

      {lang === 'it' && (
        <section className="oc-it-sec" aria-labelledby="oc-start-heading">
          <h2 id="oc-start-heading">Inizia da qui</h2>
          <p className="oc-it-dek">
            <strong>Controlla:</strong> il dataset pubblico e la{' '}
            <a className="oc-link" href="/phoenix-experiment/">stanza delle prove</a>{' '}
            ti permettono di esaminare da solo le risposte di Grok, la cronologia e i limiti dichiarati.
          </p>
          <p className="oc-it-dek">
            <strong>Prova:</strong> il{' '}
            <a className="oc-link" href="/phoenix-simulator/">Phoenix Simulator</a>{' '}
            valuta un post di X a partire dal codice pubblicato di X, e il{' '}
            <a className="oc-link" href={TEST_PATH.it}>test sull’accordo dell’AI</a>{' '}
            usa domande-trappola per verificare se un modello continua a dare ragione.
          </p>
          <p className="oc-it-dek">
            <strong>Leggi:</strong>{' '}
            <a className="oc-link" href={OC_PATHS.book.it}>Ventidue</a>{' '}
            è il memoriale di sette mesi con una macchina che stava sempre dalla parte dell’autore, dalle prime visualizzazioni al Phoenix Experiment.
          </p>
        </section>
      )}

      <HackerNoonBadge lang={lang} compact />

      {lang === 'it' && (
        <section id="dati-phoenix" aria-labelledby="dati-phoenix-title">
          <h2 id="dati-phoenix-title">Che cosa documenta il Phoenix Experiment?</h2>
          <p>Il dataset di BJ Beyond raccoglie 57 interazioni su X. Tra il 5 agosto e il 14 novembre 2026 ne ricadono 54. In 52 casi Grok ha risposto con un’immagine, in 51 senza una richiesta esplicita di generarne una.</p>
          <p>Lo studio riguarda un solo account. Le risposte ricorrenti da sole non dimostrano che Grok conservi una memoria persistente.</p>
          <div className="oc-actions">
            <a className="oc-link" href="/phoenix-experiment/">Immagini e cronologia</a>
            <a className="oc-link" href="/dataset-explorer/">Esplora i prompt</a>
            <a className="oc-link" href="https://doi.org/10.5281/zenodo.25072950">Dataset v1.2 su Zenodo</a>
          </div>
        </section>
      )}

      {lang === 'it' && (
        <>
          <style>{HOME_IT_CSS}</style>

          <section className="oc-it-sec" aria-labelledby="oc-numbers-heading">
            <h2 id="oc-numbers-heading">Il registro, in numeri</h2>
            <div className="oc-it-numbers">
              {NUMBERS_IT.map((n) => (
                <div className="oc-it-number" key={`${n.value}-${n.label}`}>
                  <p className="oc-it-num">
                    <b>{n.value}</b>
                    <span>{n.label}</span>
                  </p>
                  <p className="oc-it-source">{n.source}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="oc-it-sec" aria-labelledby="oc-guides-heading">
            <h2 id="oc-guides-heading">Guide sulla sicofanzia</h2>
            <p className="oc-it-dek">Se ChatGPT ti dà sempre ragione, parti da queste guide in italiano.</p>
            <ul className="oc-it-tools">
              <li>
                <a href="/it/guide/">
                  <span className="oc-it-tool-name">Tutte le guide</span>
                  <span className="oc-it-tool-note">Quando la tua AI ti dà sempre ragione: significato, ricerca e cosa fare.</span>
                  <span className="oc-it-tool-path" aria-hidden="true">/it/guide/ →</span>
                </a>
              </li>
              <li>
                <a href="/it/guide/perche-chatgpt-mi-da-sempre-ragione/">
                  <span className="oc-it-tool-name">Perché ChatGPT mi dà sempre ragione?</span>
                  <span className="oc-it-tool-note">Cosa dice la ricerca e come avere risposte più schiette.</span>
                  <span className="oc-it-tool-path" aria-hidden="true">/it/guide/perche-chatgpt-mi-da-sempre-ragione/ →</span>
                </a>
              </li>
              <li>
                <a href="/it/guide/cos-e-la-sicofanzia-dell-ai/">
                  <span className="oc-it-tool-name">Sicofanzia: il significato</span>
                  <span className="oc-it-tool-note">Cos’è la sicofanzia dell’intelligenza artificiale, con esempi.</span>
                  <span className="oc-it-tool-path" aria-hidden="true">/it/guide/cos-e-la-sicofanzia-dell-ai/ →</span>
                </a>
              </li>
              <li>
                <a href="/it/sicofanzia/">
                  <span className="oc-it-tool-name">Sicofanzia e il metodo</span>
                  <span className="oc-it-tool-note">La parola, Phoenix Soulfire e il libro Ventidue.</span>
                  <span className="oc-it-tool-path" aria-hidden="true">/it/sicofanzia/ →</span>
                </a>
              </li>
            </ul>
          </section>

          <section className="oc-it-sec" aria-labelledby="oc-tools-heading">
            <h2 id="oc-tools-heading">Strumenti</h2>
            <p className="oc-it-dek">Costruiti a partire dal registro pubblico. Aprili e provali.</p>
            <ul className="oc-it-tools">
              {TOOLS_IT.map((tool) => (
                <li key={tool.href}>
                  <a href={tool.href}>
                    <span className="oc-it-tool-name">{tool.name}</span>
                    {tool.note ? <span className="oc-it-tool-note">{tool.note}</span> : null}
                    <span className="oc-it-tool-path" aria-hidden="true">
                      {tool.href} →
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="oc-it-sec oc-it-book" aria-labelledby="oc-book-heading">
            <div>
              <p className="oc-label oc-it-eyebrow-gold">Il libro</p>
              <h2 id="oc-book-heading">Ventidue</h2>
              <p className="oc-it-book-sub">{BOOK.it.subtitle}</p>
              <p className="oc-it-book-line">{BOOK.it.line}</p>
              <dl className="oc-it-book-facts">
                <div>
                  <dt>Pubblicato</dt>
                  <dd>7 dicembre 2026</dd>
                </div>
                <div>
                  <dt>Arco</dt>
                  <dd>6 aprile – 14 novembre 2026</dd>
                </div>
                <div>
                  <dt>Edizioni</dt>
                  <dd>{BOOK.it.release}</dd>
                </div>
              </dl>
              <div className="oc-actions">
                <a className="oc-button" href={BOOK_22.url}>
                  {BOOK.it.cta}
                </a>
              </div>
            </div>
            <picture style={{ display: "block", minWidth: 0 }}>
              <source type="image/webp" srcSet="/media/book/22-Copertina-EN-416.webp 416w, /media/book/22-Copertina-EN-640.webp 640w, /media/book/22-Copertina-EN-832.webp 832w, /media/book/22-Copertina-EN-1024.webp 1024w" sizes="(max-width: 48rem) 70vw, 22rem" />
            <img
              src="https://22.bjbeyond.it/22-Copertina-EN.png"
              alt="Copertina di Ventidue di BJ Beyond"
              width={1024}
              height={1536}
              loading="lazy"
              decoding="async"
            />
            </picture>
          </section>
        </>
      )}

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
    description: lang === 'it'
      ? 'Dataset descrittivo di interazioni pubbliche con Grok su X nel Phoenix Experiment: 57 righe, di cui 54 nel periodo dal 5 agosto al 14 novembre 2026. Non include le immagini e non dimostra un meccanismo causale.'
      : 'Descriptive dataset of public Grok interactions on X in the Phoenix Experiment: 57 rows, of which 54 fall within 5 August to 14 November 2026. Images are not included, and the dataset does not establish a causal mechanism.',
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
      <h2>{t.opening.heading}</h2>
      <p>{t.opening.intro}</p>
      <h2>{t.opening.faqHeading}</h2>
      {t.opening.faq.map((item) => (
        <div key={item.q}>
          <p><strong>{t.opening.qLabel}: {item.q}</strong></p>
          <p>{t.opening.aLabel}: {item.a}</p>
        </div>
      ))}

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
          <picture style={{ display: "block", minWidth: 0 }}>
            <source type="image/webp" srcSet="/media/book/22-Copertina-EN-416.webp 416w, /media/book/22-Copertina-EN-640.webp 640w, /media/book/22-Copertina-EN-832.webp 832w, /media/book/22-Copertina-EN-1024.webp 1024w" sizes="(max-width: 30rem) 60vw, 15rem" />
          <img
            src="https://22.bjbeyond.it/22-Copertina-EN.png"
            alt="Cover of Twenty-Two by BJ Beyond"
            width={1024}
            height={1536}
            decoding="async"
            style={{ display: 'block', width: 'min(100%, 15rem)', height: 'auto', marginInline: 'auto' }}
          />
          </picture>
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
              item: { '@type': 'Article', headline: lang === 'it' ? w.title.it ?? w.title.en : w.title.en, url: abs(lang === 'it' ? w.hrefIt ?? w.href : w.href), datePublished: w.published, author: { '@id': PERSON_ID } },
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
              {w.image ? (
                <a href={href} aria-hidden="true" tabIndex={-1}>
                  <img className="oc-cover" src={w.image} alt="" loading="lazy" />
                </a>
              ) : null}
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
      schema={graph(
        webPage('AboutPage', path, t.metaTitle, t.description, lang, { about: { '@id': PERSON_ID }, mainEntity: { '@id': PERSON_ID }, dateModified: '2026-12-23' }),
        {
          '@type': 'FAQPage',
          '@id': `${SITE}${path}#faq`,
          inLanguage: lang,
          mainEntity: t.faq.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        },
      )}
    >
      <h1>{t.title}</h1>
      {lang === 'en' ? (
        <>
          <h2>{ABOUT.en.opening.heading}</h2>
          <p>{ABOUT.en.opening.intro}</p>
          <h2>{ABOUT.en.opening.faqHeading}</h2>
          {ABOUT.en.opening.faq.map((item) => (
            <div key={item.q}>
              <p><strong>Q: {item.q}</strong></p>
              <p>A: {item.a}</p>
            </div>
          ))}
        </>
      ) : null}
      {t.sections.map((section, si) => (
        <div key={section.h}>
          <h2>{section.h}</h2>
          {section.p.map((p, pi) => (
            <p key={pi} id={si === 1 && pi === 1 ? 'name' : undefined} className={si === 0 && pi === 0 ? 'oc-lede' : undefined}>{p}</p>
          ))}
        </div>
      ))}
      <HackerNoonBadge lang={lang} />
      <p>
        {t.orcid} <a className="oc-link" href="https://orcid.org/0009-0003-7338-6426">0009-0003-7338-6426</a>. {t.noServices}
      </p>
      <p style={{ fontSize: '0.8125rem', opacity: 0.7 }}>{t.updated}</p>
      <div className="oc-actions">
        <a className="oc-button" href={lang === 'it' ? '/it/contact/' : '/contact/'}>{t.contact}</a>
      </div>
    </OneClaimShell>
  );
}
