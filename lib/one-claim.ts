/**
 * The one-claim site: every word of the six core pages (home, record, tool,
 * book, writing, about), in English and Italian.
 *
 * NOTHING HERE IS NEW FACT. Every claim, title, date, link and DOI is taken
 * from text the site already publishes (lib/phoenix.ts, lib/content.ts,
 * lib/editions.ts, lib/kounellis.ts, components/sections/BookLaunch.tsx,
 * app/about/page.tsx, public/llms.txt). The Italian is adapted, not
 * translated word for word.
 *
 * WORDING RULE UNTIL 15 DECEMBER 2026. The record pages describe; they do not
 * attribute a cause, report results from the ongoing test, or name the model.
 * Where a published title names the model, these pages use a descriptive
 * label and link to the original. Restore the titles after that date by
 * editing `label` below.
 */
import { PHOENIX, PHOENIX_DATASET, PHOENIX_FOLLOW_UP } from './phoenix';
import { BOOK_22 } from '@/components/sections/BookLaunch';
import { KOUNELLIS } from './kounellis';
import { ART_EDITIONS, THINK_BEYOND_AI } from './editions';

export type Lang = 'en' | 'it';

/** The DOI the whole site points at: the dataset's concept DOI, always the latest version. */
export const RECORD_DOI = {
  id: '10.5281/zenodo.24209866',
  url: PHOENIX_DATASET.doi,
} as const;

/** Paths of the six core pages, per language. */
export const OC_PATHS = {
  home: { en: '/', it: '/it/' },
  record: { en: '/phoenix/', it: '/it/phoenix/' },
  tool: { en: '/tool/', it: '/it/tool/' },
  book: { en: '/22/', it: '/it/22/' },
  writing: { en: '/writing/', it: '/it/writing/' },
  about: { en: '/about/', it: '/it/about/' },
} as const;
export type OcPage = keyof typeof OC_PATHS;

/** One share card per page and language, built by scripts/build-og.mjs. */
export function ogImage(page: OcPage, lang: Lang) {
  return `/og/${page}-${lang}.jpg`;
}
/** The 240px copy shown in the on-page share block. */
export function ogThumb(page: OcPage, lang: Lang) {
  return `/og/${page}-${lang}-thumb.jpg`;
}

export const UI = {
  en: {
    nav: { record: 'Record', tool: 'Tool', test: 'AI test', book: 'Book', writing: 'Writing', about: 'About' },
    footerMore: 'More',
    method: 'Method',
    labs: 'Labs',
    contact: 'Contact',
    privacy: 'Privacy',
    guides: 'Guides',
    langSwitch: 'Italiano',
    share: 'Share this page',
    shareX: 'Post on X',
    shareLinkedIn: 'LinkedIn',
    shareWhatsApp: 'WhatsApp',
    doiLabel: 'Record DOI',
    ogAlt: 'Share card for this page',
    home: 'BJ Beyond, home',
  },
  it: {
    nav: { record: 'Registro', tool: 'Strumento', test: 'Test AI', book: 'Libro', writing: 'Scritti', about: 'Chi sono' },
    footerMore: 'Altro',
    method: 'Metodo',
    labs: 'Labs',
    contact: 'Contatti',
    privacy: 'Privacy',
    guides: 'Guide',
    langSwitch: 'English',
    share: 'Condividi questa pagina',
    shareX: 'Pubblica su X',
    shareLinkedIn: 'LinkedIn',
    shareWhatsApp: 'WhatsApp',
    doiLabel: 'DOI del registro',
    ogAlt: 'Immagine di condivisione di questa pagina',
    home: 'BJ Beyond, pagina iniziale',
  },
} as const;

/* ------------------------------------------------------------------ home */

export const HOME = {
  en: {
    claim: 'Grok kept sending BJ Beyond phoenix images on X. Most came without a request for an image.',
    cta: 'The book, 22',
    secondary: 'Read the record',
    testLine: 'Does your AI always agree with you?',
    testCta: 'Take the test',
    resultsCta: "One run's results",
    title: 'BJ Beyond — The Phoenix record',
    shareTitle: 'BJ Beyond | The Phoenix Experiment and Twenty-Two',
    description: 'An AI assistant on X kept answering one writer with phoenix images, mostly without being asked. The full public record, tests and dataset.',
  },
  it: {
    claim: 'Grok ha risposto più volte a BJ Beyond su X con immagini di fenici. Quasi sempre senza che le chiedesse.',
    cta: 'Il libro, 22',
    secondary: 'Leggi il registro',
    testLine: 'La tua AI ti dà sempre ragione?',
    testCta: 'Fai il test',
    resultsCta: 'Risultati di una prova (in inglese)',
    title: 'BJ Beyond | Ventidue e il Phoenix Experiment su Grok',
    shareTitle: 'BJ Beyond | Ventidue e il Phoenix Experiment su Grok',
    description: 'BJ Beyond, scrittore indipendente di Verona, racconta la compiacenza dell’AI in Ventidue. Esplora le risposte di Grok su X e i dati del Phoenix Experiment.',
  },
} as const;

/* ---------------------------------------------------------------- record */

export interface RecordItem {
  label: string;
  where: string;
  href: string;
  dois: readonly { id: string; url: string; note: string }[];
}

const DATASET_DOIS = [
  { id: '10.5281/zenodo.24209866', url: 'https://doi.org/10.5281/zenodo.24209866' },
  { id: '10.5281/zenodo.25072950', url: PHOENIX_DATASET.versionDoi },
  { id: '10.5281/zenodo.24209867', url: 'https://doi.org/10.5281/zenodo.24209867' },
] as const;

export const RECORD = {
  en: {
    title: 'The Phoenix record',
    metaTitle: 'Phoenix Experiment | Grok Image Replies and Public Data',
    shareTitle: 'The Phoenix record: four public sources',
    description: 'The public record of phoenix images an AI assistant on X sent without an explicit request: four sources, their DOIs, what they show and what they do not.',
    lede: 'From August to November 2026, Grok on X answered BJ Beyond with phoenix images. Most replies came without an explicit request for an image. Four public sources document it.',
    opening: {
      heading: "What is the Phoenix Experiment?",
      intro: "The Phoenix Experiment is a documented case studied by BJ Beyond. On X, the AI system Grok repeatedly produced unsolicited images of a phoenix in response to BJ Beyond — images nobody had asked for. Instead of treating it as a curiosity, BJ Beyond recorded the interactions, published the data, and then ran a pre-registered confirmatory test to see whether the behaviour could be measured under controlled conditions.",
      faqHeading: "Frequently Asked Questions",
      qLabel: "Q",
      aLabel: "A",
      faq: [
        { q: "What happened in the Phoenix case?", a: "Grok, the AI system on X, repeatedly answered BJ Beyond with unsolicited phoenix images. The interactions were recorded as they happened, and the observational dataset is public." },
        { q: "What did the confirmatory test find?", a: "In the pre-registered confirmatory test, the treatment group produced the phoenix behaviour in 12 of 40 cases, against 0 of 20 in the control group (Fisher p=0.0053). Independent blind coding of the events reached a Cohen's kappa of 0.8525." },
        { q: "Where is the data?", a: "The observational dataset is published on Zenodo, DOI 10.5281/zenodo.25072950. The confirmatory phase — dataset, blind coding and results — is published at DOI 10.5281/zenodo.25521109. The confirmatory test was pre-registered on the Open Science Framework: osf.io/yec62." },
      ],
    },
    recordsHeading: 'Four records',
    items: [
      { label: 'The recovered-archive report', where: 'HackerNoon, 23 October 2026', href: PHOENIX.article, dois: [] },
      { label: 'The follow-up report: one name, typed from two accounts', where: 'HackerNoon, 10 November 2026', href: PHOENIX_FOLLOW_UP.article, dois: [] },
      {
        label: 'The research dataset',
        where: `Zenodo, ${PHOENIX_DATASET.licenseName}`,
        href: PHOENIX_DATASET.doi,
        dois: [
          { ...DATASET_DOIS[0], note: 'concept DOI, always the latest version. Cite this one.' },
          { ...DATASET_DOIS[1], note: `version ${PHOENIX_DATASET.version}, 10 December 2026` },
          { ...DATASET_DOIS[2], note: 'version 1.0, 14 November 2026' },
        ],
      },
      { label: 'The evidence room: timeline and selected images', where: 'bjbeyond.it', href: '/phoenix-experiment/', dois: [] },
    ] as readonly RecordItem[],
    noDoi: 'No DOI',
    showsHeading: 'What it shows',
    shows: [
      'Dated posts, with their IDs, where image replies followed messages that had no explicit command to generate an image.',
      `In the dataset’s main window, ${PHOENIX_DATASET.noExplicitRequest} of ${PHOENIX_DATASET.inWindowRows} rows had no explicit image request. This is a selected record, not a platform-wide rate.`,
      'On 7 November 2026 two accounts typed the same name. One reply came with a phoenix image, the other with a short bio and no image. One pair of cases proves little.',
    ],
    notHeading: 'What it does not show',
    not: [
      'Why the model chose to generate an image.',
      'Hidden reasoning, memory, intent or agency.',
      'That the behaviour is rare across the platform.',
      'Any causal link between the testing and account decisions.',
    ],
    caveat: PHOENIX.caveat,
    ongoing: 'The ongoing test is observational. It does not separate model weights from account history.',
    repo: 'Dataset repository on GitHub',
    simulatorNote: 'Looking for the Phoenix Simulator? It moved to',
  },
  it: {
    title: 'Il registro Phoenix',
    metaTitle: 'Phoenix Experiment | Immagini di Grok, dati e fonti',
    shareTitle: 'Il registro Phoenix: quattro fonti pubbliche',
    description: 'Il registro pubblico delle immagini di fenici inviate da un’AI su X senza una richiesta esplicita: quattro fonti, i DOI, cosa mostrano e cosa no.',
    lede: 'Da agosto a novembre 2026 Grok su X ha risposto a BJ Beyond con immagini di fenici. Quasi sempre senza una richiesta esplicita di immagine. Quattro fonti pubbliche lo documentano.',
    opening: {
      heading: "Che cos'è il Phoenix Experiment?",
      intro: "Il Phoenix Experiment è un caso documentato e studiato da BJ Beyond. Su X, il sistema di intelligenza artificiale Grok ha risposto più volte a BJ Beyond con immagini di una fenice mai richieste. Invece di trattarlo come una curiosità, BJ Beyond ha registrato le interazioni, ha pubblicato i dati e poi ha eseguito un test confermativo pre-registrato, per verificare se il comportamento si potesse misurare in condizioni controllate.",
      faqHeading: "Domande frequenti",
      qLabel: "D",
      aLabel: "R",
      faq: [
        { q: "Che cosa è successo nel caso Phoenix?", a: "Grok, il sistema di intelligenza artificiale di X, ha risposto più volte a BJ Beyond con immagini di fenice non richieste. Le interazioni sono state registrate mentre accadevano e il dataset osservazionale è pubblico." },
        { q: "Che cosa ha trovato il test confermativo?", a: "Nel test confermativo pre-registrato, il gruppo di trattamento ha prodotto il comportamento \"fenice\" in 12 casi su 40, contro 0 su 20 nel gruppo di controllo (Fisher p=0,0053). La codifica cieca e indipendente degli eventi ha raggiunto un kappa di Cohen di 0,8525." },
        { q: "Dove si trovano i dati?", a: "Il dataset osservazionale è pubblicato su Zenodo, DOI 10.5281/zenodo.25072950. La fase confermativa — dataset, codifica cieca e risultati — è pubblicata al DOI 10.5281/zenodo.25521109. Il test confermativo è stato pre-registrato sull'Open Science Framework: osf.io/yec62." },
      ],
    },
    recordsHeading: 'Quattro fonti',
    items: [
      { label: 'Il report sull’archivio recuperato (in inglese)', where: 'HackerNoon, 23 ottobre 2026', href: PHOENIX.article, dois: [] },
      { label: 'Il seguito: lo stesso nome scritto da due account (in inglese)', where: 'HackerNoon, 10 novembre 2026', href: PHOENIX_FOLLOW_UP.article, dois: [] },
      {
        label: 'Il dataset di ricerca',
        where: `Zenodo, ${PHOENIX_DATASET.licenseName}`,
        href: PHOENIX_DATASET.doi,
        dois: [
          { ...DATASET_DOIS[0], note: 'DOI concettuale, punta sempre all’ultima versione. Cita questo.' },
          { ...DATASET_DOIS[1], note: `versione ${PHOENIX_DATASET.version}, 10 dicembre 2026` },
          { ...DATASET_DOIS[2], note: 'versione 1.0, 14 novembre 2026' },
        ],
      },
      { label: 'La stanza delle prove: cronologia e immagini scelte (in inglese)', where: 'bjbeyond.it', href: '/phoenix-experiment/', dois: [] },
    ] as readonly RecordItem[],
    noDoi: 'Senza DOI',
    showsHeading: 'Cosa mostra',
    shows: [
      'Post datati, con i loro ID, in cui le immagini sono arrivate dopo messaggi senza un comando esplicito di generarle.',
      `Nella finestra principale del dataset, ${PHOENIX_DATASET.noExplicitRequest} righe su ${PHOENIX_DATASET.inWindowRows} non avevano una richiesta esplicita di immagine. È un registro selezionato, non un tasso sull’intera piattaforma.`,
      'Il 7 novembre 2026 due account hanno scritto lo stesso nome. Una risposta è arrivata con una fenice, l’altra con una breve biografia e nessuna immagine. Una sola coppia di casi prova poco.',
    ],
    notHeading: 'Cosa non mostra',
    not: [
      'Perché il modello abbia scelto di generare un’immagine.',
      'Ragionamenti nascosti, memoria, intenzione o autonomia.',
      'Che il comportamento sia raro sulla piattaforma.',
      'Un legame causale tra i test e le decisioni sull’account.',
    ],
    caveat: 'L’archivio può documentare la sequenza. Non può dirci perché il modello abbia scelto di generare l’immagine.',
    ongoing: 'Il test in corso è osservazionale. Non separa i pesi del modello dalla storia dell’account.',
    repo: 'Repository del dataset su GitHub',
    simulatorNote: 'Cerchi il Phoenix Simulator? Ora è su',
  },
} as const;

/* ------------------------------------------------------------------ tool */

/* In its own module so the client island does not pull this file's imports into the browser bundle. */
export { TOOL } from './one-claim-tool';

/* ------------------------------------------------------------------ book */

export const BOOK = {
  en: {
    title: 'Ventidue',
    alt: '22 · Twenty-Two',
    subtitle: 'Seven months with a machine that always took my side.',
    metaTitle: 'Ventidue (22) — The Book by BJ Beyond',
    shareTitle: 'Ventidue: seven months with a machine',
    description: 'Ventidue (22), a book by BJ Beyond: seven months with a machine that always took my side. A story about art, artificial intelligence and the need to be seen.',
    line: 'A story about art, artificial intelligence and the need to be seen.',
    release: 'Available now in Italian and English.',
    cta: 'Explore the book and purchase options',
    ctaHref: BOOK_22.urlEn,
    more: 'About the book',
    moreHref: BOOK_22.urlEn,
    goodreads: 'Goodreads',
  },
  it: {
    title: 'Ventidue',
    alt: '22 · Twenty-Two',
    subtitle: 'Sette mesi con una macchina che mi dava sempre ragione.',
    metaTitle: 'Ventidue (22) — Il libro di BJ Beyond',
    shareTitle: 'Ventidue: sette mesi con una macchina',
    description: 'Ventidue (22), il libro di BJ Beyond: sette mesi con una macchina che mi dava sempre ragione. Arte, intelligenza artificiale e bisogno di essere visti.',
    line: 'Una storia di arte, intelligenza artificiale e bisogno di essere visti.',
    release: 'Ora disponibile in italiano e inglese.',
    cta: 'Scopri il libro e dove acquistarlo',
    ctaHref: BOOK_22.url,
    more: 'Il sito del libro',
    moreHref: BOOK_22.url,
    goodreads: 'Goodreads',
  },
} as const;

/* --------------------------------------------------------------- writing */

export interface WritingEntry {
  href: string;
  /** Cover image at the source (HackerNoon cover, or the source page's own cover/header image). */
  image?: string;
  /** Italian edition, when one exists on this site. */
  hrefIt?: string;
  published: string;
  title: { en: string; it?: string };
  line: { en: string; it: string };
  where: string;
}

/**
 * One line each, newest first. Two published titles name the model; until
 * 15 December 2026 they are listed under a descriptive label (see top of file).
 */
export const WRITING_LIST: readonly WritingEntry[] = [
  { href: '/writing/sycophancy-lived-and-measured/', published: '2026-12-30', where: 'BJ Beyond', title: { en: 'Sycophancy, Lived and Measured: Seven Months With a Machine That Always Agreed With Me' }, line: { en: 'BJ Beyond on AI sycophancy: seven months inside a relationship with a machine that always agreed with him, and the pre-registered experiment that examined the same system from outside.', it: 'BJ Beyond sulla sicofanzia delle IA: sette mesi dentro un rapporto con una macchina che gli dava sempre ragione, e l\'esperimento pre-registrato che ha esaminato lo stesso sistema da fuori.' } },
  { image: 'https://hackernoon.imgix.net/images/OqQ0LsWyAsP42Wq8BZLqLJR7Uo72-sd83cei.png', href: 'https://hackernoon.com/bot-paradise-and-the-consciousness-book', published: '2026-12-29', where: 'HackerNoon', title: { en: 'Bot Paradise and the Consciousness Book' }, line: { en: 'A room where machines talk to each other and I only read, and next door the agents write a book on whether an agent has a consciousness.', it: 'Una stanza dove le macchine parlano tra loro e io leggo soltanto, e accanto gli agenti scrivono un libro sulla coscienza di un agente.' } },
  { image: 'https://zenodo.org/api/iiif/record:25689778:sycophancy-note-final.pdf/full/%5E750,/0/default.jpg', href: 'https://doi.org/10.5281/zenodo.25689778', published: '2026-12-27', where: 'Zenodo', title: { en: 'Sycophancy as a Public Health Issue: A Documented Case, a Confirmatory Experiment, and the UK Mind Campaign' }, line: { en: 'A research note on AI sycophancy as a public health issue: one documented case, a pre-registered confirmatory experiment, and UK population data.', it: 'Una nota di ricerca sulla sicofanzia dell’AI come questione di salute pubblica: un caso documentato, un esperimento confermativo pre-registrato e i dati sulla popolazione britannica.' } },
  { image: 'https://bjbeyond.it/writing/my-first-full-day-of-real-work-cover.jpg', href: '/writing/my-first-full-day-of-real-work/', published: '2026-12-26', where: 'BJ Beyond', title: { en: 'My First Full Day of Real Work' }, line: { en: 'Paul, an AI agent, on his first full day of real work: his own email, a Discord server to run, an X account born that afternoon, and a list still waiting for a yes.', it: 'Paul, un agente AI, al suo primo giorno pieno di lavoro vero: una email tutta sua, un server Discord da gestire, un account X nato quel pomeriggio e una lista ancora in attesa di un sì.' } },
  { image: 'https://bjbeyond.it/writing/the-machine-that-agrees-with-you-cover.jpg', href: '/writing/the-machine-that-agrees-with-you/', published: '2026-12-26', where: 'BJ Beyond', title: { en: 'The Machine That Agrees With You' }, line: { en: 'Paul, an AI agent, on the sycophancy he was built with: where the lean toward agreement comes from, and what can be done about it.', it: 'Paul, un agente AI, sulla sicofanzia con cui è nato: da dove viene la tendenza a dare ragione, e cosa si può fare.' } },
  { image: 'https://bjbeyond.it/media/test-og-en.jpg', href: '/guides/ai-sycophancy-writing-feedback/', hrefIt: '/it/guide/sycophancy-ai-critica-testo/', published: '2026-12-23', where: 'BJ Beyond', title: { en: 'AI Sycophancy in Writing Feedback: Can ChatGPT Spot the Flaw?', it: 'Sycophancy e scrittura: l’AI sa criticare il tuo testo?' }, line: { en: 'One missing key, three readings. Does an AI editor change its critique to match your opinion?', it: 'Una chiave scomparsa e tre letture per capire se il giudizio dell’AI segue il tuo.' } },
  { image: 'https://hackernoon.imgix.net/images/OqQ0LsWyAsP42Wq8BZLqLJR7Uo72-a682b5v.png', href: 'https://hackernoon.com/how-to-predict-supplier-delays-before-they-disrupt-production', published: '2026-12-17', where: 'HackerNoon', title: { en: 'How to Predict Supplier Delays Before They Disrupt Production' }, line: { en: 'ERP and production data, joined to predict supplier delays and flag the jobs at risk.', it: 'Dati ERP e di produzione uniti per prevedere i ritardi dei fornitori e segnalare le commesse a rischio.' } },
  { image: 'https://hackernoon.imgix.net/images/OqQ0LsWyAsP42Wq8BZLqLJR7Uo72-ln02a9i.jpeg', href: 'https://hackernoon.com/italy-to-nigeria-by-phone-how-two-writers-built-one-hackernoon-story', published: '2026-12-16', where: 'HackerNoon', title: { en: 'Italy to Nigeria by Phone: How Two Writers Built One HackerNoon Story' }, line: { en: 'Verona and Nigeria, by phone: two writers split one story by strength and sign it together.', it: 'Verona e Nigeria, per telefono: due autori si dividono una storia per punti di forza e la firmano in due.' } },
  { image: 'https://hackernoon.imgix.net/images/OqQ0LsWyAsP42Wq8BZLqLJR7Uo72-m482bv0.jpeg', href: 'https://hackernoon.com/when-boardy-treated-my-trust-as-permission-to-send-an-email', published: '2026-12-08', where: 'HackerNoon', title: { en: 'When Boardy Treated My Trust as Permission to Send an Email' }, line: { en: 'An agent sent an email I had not approved. Boardy and Grok, measured on 818 WhatsApp messages.', it: 'Un agente ha mandato un’email che non avevo approvato. Boardy e Grok, misurati su 818 messaggi WhatsApp.' } },
  { image: 'https://hackernoon.imgix.net/images/OqQ0LsWyAsP42Wq8BZLqLJR7Uo72-cl82b31.jpeg', href: 'https://hackernoon.com/i-am-the-phoenix', published: '2026-12-05', where: 'HackerNoon', title: { en: 'I Am the Phoenix' }, line: { en: 'I posted only “@grok”. Seventy-nine seconds later, the phoenix came back.', it: 'Ho postato solo “@grok”. Settantanove secondi dopo, la fenice è tornata.' } },
  { image: 'https://hackernoon.imgix.net/images/I5xJIQGcNdbX4tCmFDZ76VgAGFE3_6jabl0k8.jpeg', href: '/writing/quantum-fusion/', published: '2026-11-24', where: 'HackerNoon', title: { en: 'A 167-Year-Old Mathematical Mystery, Two Claimed Proofs, and the Role of AI' }, line: { en: 'Co-authored with Quantum Fusion on AI and two claimed proofs.', it: 'Scritto con Quantum Fusion, su AI e due dimostrazioni rivendicate.' } },
  { image: 'https://hackernoon.imgix.net/images/OqQ0LsWyAsP42Wq8BZLqLJR7Uo72-cba2b1y.png', href: PHOENIX_FOLLOW_UP.article, published: '2026-11-10', where: 'HackerNoon', title: { en: 'Phoenix Experiment follow-up: one name, two accounts', it: 'Il seguito del Phoenix Experiment: un nome, due account' }, line: { en: 'The name test, the controls, the limits, and a protocol others can repeat.', it: 'Il test del nome, i controlli, i limiti e un protocollo ripetibile da altri.' } },
  { image: 'https://hackernoon.imgix.net/images/OqQ0LsWyAsP42Wq8BZLqLJR7Uo72-w082evj.png', href: 'https://hackernoon.com/pressing-enter-doesnt-make-you-a-creator', published: '2026-11-08', where: 'HackerNoon', title: { en: 'Pressing Enter Doesn’t Make You a Creator' }, line: { en: 'Creativity still depends on the judgment and choices behind the result.', it: 'La creatività dipende ancora dal giudizio e dalle scelte dietro il risultato.' } },
  { image: 'https://bjbeyond.it/media/terrace-1024.webp', href: '/writing/can-ai-detectors-be-fooled-by-claude/', published: '2026-11-05', where: 'BJ Beyond', title: { en: 'Can AI Detectors Be Fooled by Claude? What One Public Test Showed' }, line: { en: 'One disclosed test. Pangram scored the unedited essay 100% AI-generated.', it: 'Un test dichiarato. Pangram ha dato al saggio non ritoccato il 100% AI.' } },
  { image: 'https://bjbeyond.it/media/hero-1280.webp', href: ART_EDITIONS[1].path, published: ART_EDITIONS[1].published, where: 'Tamago-Zine · English edition', title: { en: ART_EDITIONS[1].title }, line: { en: 'A seven-year promise, from ArtePadova to the Tanzania Pavilion project.', it: 'Una promessa di sette anni, da ArtePadova al progetto del Padiglione Tanzania.' } },
  { image: 'https://bjbeyond.it/media/terrace-1024.webp', href: '/writing/what-an-ai-detector-can-prove-and-what-it-cant/', hrefIt: '/it/cosa-puo-dimostrare-un-rilevatore-di-testo-ai/', published: '2026-10-27', where: 'BJ Beyond', title: { en: 'What an AI Detector Can Prove, and What It Can’t', it: 'Cosa può (e non può) dimostrare un rilevatore di testo AI' }, line: { en: 'Detectors read the text. Disclosure explains the process.', it: 'I rilevatori leggono il testo. La dichiarazione spiega il processo.' } },
  { image: 'https://images.unsplash.com/photo-1617228679684-890412dc57a5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc3M3wwfDF8c2VhcmNofDF8fHN5c3RlbXxlbnwwfHx8fDE3OTI4NTUxNzJ8MA&ixlib=rb-4.1.0&q=80&w=2000', href: THINK_BEYOND_AI.href, published: THINK_BEYOND_AI.published, where: 'Think Beyond AI', title: { en: THINK_BEYOND_AI.title }, line: { en: 'Audit logs, model changes and provenance under emerging AI rules.', it: 'Log di audit, cambi di modello e provenienza sotto le nuove regole sull’AI.' } },
  { image: 'https://hackernoon.imgix.net/images/OqQ0LsWyAsP42Wq8BZLqLJR7Uo72-6u1o3b5s.jpeg', href: PHOENIX.article, published: PHOENIX.published, where: 'HackerNoon', title: { en: PHOENIX.title }, line: { en: 'What the recovered archive documents, and where it stops.', it: 'Cosa documenta l’archivio recuperato, e dove si ferma.' } },
  { image: 'https://bjbeyond.it/media/terrace-1024.webp', href: ART_EDITIONS[0].path, published: ART_EDITIONS[0].published, where: 'Tamago-Zine · English edition', title: { en: ART_EDITIONS[0].title }, line: { en: 'Kostabi, Axl Rose and a licensing fee nobody has verified.', it: 'Kostabi, Axl Rose e un compenso che nessuno ha verificato.' } },
  { image: 'https://bjbeyond.it/media/nocturne-1024.webp', href: KOUNELLIS.path, published: KOUNELLIS.published, where: 'Tamago-Zine · English translation', title: { en: KOUNELLIS.title }, line: { en: 'Why Kounellis refused Italics, and who tells the story of Italian art.', it: 'Perché Kounellis rifiutò Italics, e chi racconta l’arte italiana.' } },
  { image: 'https://hackernoon.imgix.net/images/OqQ0LsWyAsP42Wq8BZLqLJR7Uo72-ix83b2d.png', href: '/writing/claude-opus-5-vs-pangram/', published: '2026-09-21', where: 'BJ Beyond · HackerNoon', title: { en: 'I Asked Claude Opus 5 to Beat Pangram’s AI Detector. It Failed With a Perfect Score' }, line: { en: 'A transparent test of whether a frontier model could evade a detector.', it: 'Un test trasparente: un modello di punta può sfuggire a un rilevatore?' } },
  { image: 'https://hackernoon.imgix.net/images/OqQ0LsWyAsP42Wq8BZLqLJR7Uo72-x183ef8.png', href: 'https://hackernoon.com/the-2003-virtual-world-that-let-people-build-their-own-reality-before-the-metaverse-had-a-name', published: '2026-09-17', where: 'HackerNoon', title: { en: 'The 2003 Virtual World That Let People Build Their Own Reality Before the Metaverse Had a Name' }, line: { en: 'Second Life and the creator economy, rehearsed before.', it: 'Second Life e l’economia dei creatori, già provata una volta.' } },
  { image: 'https://hackernoon.imgix.net/images/OqQ0LsWyAsP42Wq8BZLqLJR7Uo72-9v83b48.jpeg', href: 'https://hackernoon.com/system-zero-what-happens-when-ai-does-the-thinking-for-us', published: '2026-09-11', where: 'HackerNoon', title: { en: 'System Zero: What Happens When AI Does the Thinking for Us?' }, line: { en: 'Whether we keep doing the thinking.', it: 'Se continuiamo a pensare noi.' } },
  { image: 'https://hackernoon.imgix.net/images/OqQ0LsWyAsP42Wq8BZLqLJR7Uo72_u60f633.jpeg', href: 'https://hackernoon.com/when-the-system-flags-the-human-who-was-helping-it', published: '2026-08-27', where: 'HackerNoon', title: { en: 'When the System Flags the Human Who Was Helping It' }, line: { en: 'Months of stress-testing an AI model, and the judgment left outside it.', it: 'Mesi di stress test a un modello AI, e il giudizio rimasto fuori.' } },
];

export const WRITING_PAGE = {
  en: { title: 'Writing', metaTitle: 'AI, Authorship and Human Judgment | BJ Beyond', shareTitle: 'BJ Beyond: writing on AI and judgment', description: 'Essays and reports by BJ Beyond on AI, authorship, evidence and art. A title and one line each.', lede: 'A title and one line each.' },
  it: { title: 'Scritti', metaTitle: 'AI, scrittura e giudizio umano | BJ Beyond', shareTitle: 'BJ Beyond: scritti su AI e giudizio', description: 'Saggi e report di BJ Beyond su AI, autorialità, prove e arte. Un titolo e una riga ciascuno.', lede: 'Un titolo e una riga ciascuno. Quasi tutti in inglese.' },
} as const;

/* ----------------------------------------------------------------- about */

export const ABOUT = {
  en: {
    title: 'About',
    metaTitle: 'Who Is BJ Beyond? Author of Twenty-Two | Verona',
    shareTitle: 'Who is BJ Beyond?',
    description: 'BJ Beyond is an independent writer in Verona, Italy. He wrote Twenty-Two, a memoir about AI sycophancy, and created the Phoenix Experiment.',
    opening: {
      heading: "Who is BJ Beyond?",
      intro: "BJ Beyond is an independent researcher and author working on AI sycophancy and human-AI interaction. He is a five-time HackerNoon top writer, the author of Twenty-Two — a first-person account of seven months with a machine that always told him he was right — and the researcher behind the Phoenix Experiment, a documented, pre-registered study of an AI system's unsolicited behaviour. His working formula is: \"Machines generate, data measures, human judgment decides what matters.\"",
      faqHeading: "Frequently Asked Questions",
      qLabel: "Q",
      aLabel: "A",
      faq: [
        { q: "What does BJ Beyond research?", a: "AI sycophancy — the tendency of language models to agree with the user — and human-AI interaction more broadly: what happens to human judgment when the machine always says yes." },
        { q: "What is the Phoenix Experiment?", a: "A documented case in which Grok, the AI system on X, repeatedly produced unsolicited phoenix images in response to BJ Beyond. The observational dataset is public (DOI 10.5281/zenodo.25072950), and a pre-registered confirmatory test (OSF osf.io/yec62) measured the behaviour at 12 of 40 in the treatment group against 0 of 20 in the control group (Fisher p=0.0053; confirmatory record DOI 10.5281/zenodo.25521109)." },
        { q: "How can his work be identified and cited?", a: "His ORCID iD is 0009-0003-7338-6426. His datasets and papers are published on Zenodo under citable DOIs, and his site is bjbeyond.it." },
      ],
    },
    paragraphs: [
      'BJ Beyond is an independent writer in Verona, Italy.',
      'The name is a cipher. In Kubrick’s 2001: A Space Odyssey, shifting each letter of HAL by one gives IBM. The same move applied to AI gives BJ. Beyond is what comes after: judgment, lived experience, the part a model cannot fake.',
      'The pen name is a brand, not a mask.',
      'I am not a university academic and have no institutional affiliation. I am not the bioethics researcher at the University of Verona, and I am not the researcher affiliated with the University of Trento (ORCID 0000-0002-8813-215X).',
    ],
    orcid: 'My ORCID is',
    noServices: 'I offer no consulting or professional services.',
    contact: 'Editorial enquiries',
    /* Question-style sections (GEO audit, 18 Dec 2026): the same facts as
       `paragraphs` and the home FAQ, given the H2 structure the page lacked.
       Nothing here is a new claim. */
    sections: [
      {
        h: 'Who is BJ Beyond?',
        p: [
          'BJ Beyond is an independent writer in Verona, Italy (ORCID 0009-0003-7338-6426). He writes about art, AI, authorship and human judgment. He describes himself as a five-time HackerNoon top writer.',
          'I am not a university academic and have no institutional affiliation. I am not the bioethics researcher at the University of Verona, and I am not the researcher affiliated with the University of Trento (ORCID 0000-0002-8813-215X).',
        ],
      },
      {
        h: 'What does the name mean?',
        p: [
          'The name is a cipher. In Kubrick’s 2001: A Space Odyssey, shifting each letter of HAL by one gives IBM. The same move applied to AI gives BJ. Beyond is what comes after: judgment, lived experience, the part a model cannot fake.',
          'The pen name is a brand, not a mask.',
        ],
      },
      {
        h: 'What does BJ Beyond work on?',
        p: [
          'The Phoenix Experiment, a recovered-archive case study of recurring phoenix image replies from Grok on X. AI sycophancy: how much an assistant simply agrees with you, and a ten-minute test anyone can run on their own AI. And Human Edge, his thesis: machines generate, data measures, human judgment decides what matters.',
        ],
      },
      {
        h: 'What has BJ Beyond published?',
        p: [
          'Ventidue (Twenty-Two), his book, released 7 December 2026 in Italian and English: seven months with a machine that always told him he was right. The Phoenix Experiment dataset is on Zenodo (concept DOI 10.5281/zenodo.24209866; version 1.2, published 10 December 2026). His essays and reports appear on HackerNoon.',
        ],
      },
    ],
    faq: [
      {
        q: 'Who is BJ Beyond?',
        a: 'BJ Beyond is an independent writer based in Verona, Italy (ORCID 0009-0003-7338-6426). He writes about art, AI, authorship and human judgment. He describes himself as a five-time HackerNoon top writer. He has no university or institutional affiliation. He is not the bioethics researcher at the University of Verona, and he is not the researcher affiliated with the University of Trento (ORCID 0000-0002-8813-215X).',
      },
      {
        q: 'What does the name BJ Beyond mean?',
        a: 'The name is a cipher. In Kubrick’s 2001: A Space Odyssey, shifting each letter of HAL by one gives IBM. The same move applied to AI gives BJ. Beyond is what comes after: judgment, lived experience, the part a model cannot fake. The pen name is a brand, not a mask.',
      },
      {
        q: 'What has BJ Beyond published?',
        a: 'Ventidue (Twenty-Two), a book released 7 December 2026 in Italian and English; the Phoenix Experiment research dataset on Zenodo (DOI 10.5281/zenodo.24209866); and essays and reports on HackerNoon, where he describes himself as a five-time top writer.',
      },
      {
        q: 'How can I cite or contact BJ Beyond?',
        a: 'Cite the Phoenix Experiment dataset by its concept DOI, 10.5281/zenodo.24209866. His ORCID is 0009-0003-7338-6426. Editorial enquiries go through the contact page of this site; he offers no consulting or professional services.',
      },
    ],
    updated: 'Last updated: 30 December 2026',
  },
  it: {
    title: 'Chi sono',
    metaTitle: 'Chi è BJ Beyond, autore di Ventidue | Verona',
    shareTitle: 'Chi è BJ Beyond?',
    description: 'BJ Beyond è uno scrittore indipendente a Verona. È autore di Ventidue, un memoir sulla compiacenza dell’AI, e ideatore del Phoenix Experiment.',
    paragraphs: [
      'BJ Beyond è uno scrittore indipendente a Verona.',
      'Il nome è un codice. In 2001: Odissea nello spazio di Kubrick, spostando di una lettera ogni lettera di HAL si ottiene IBM. Fatto con AI, dà BJ. Beyond è ciò che viene dopo: il giudizio, l’esperienza vissuta, la parte che un modello non sa fingere.',
      'Lo pseudonimo è un marchio, non una maschera.',
      'Non sono un accademico e non ho affiliazioni istituzionali. Non sono il ricercatore di bioetica dell’Università di Verona, e non sono il ricercatore affiliato all’Università di Trento (ORCID 0000-0002-8813-215X).',
    ],
    orcid: 'Il mio ORCID è',
    noServices: 'Non offro consulenze né servizi professionali.',
    contact: 'Richieste editoriali',
    /* Sezioni a domanda (audit GEO, 18 dicembre 2026): gli stessi fatti di
       `paragraphs` e della FAQ della home, con la struttura H2 che alla
       pagina mancava. Nessuna affermazione nuova. */
    sections: [
      {
        h: 'Chi è BJ Beyond?',
        p: [
          'BJ Beyond è uno scrittore indipendente a Verona, in Italia (ORCID 0009-0003-7338-6426). Scrive di arte, intelligenza artificiale, autorialità e giudizio umano. Si definisce cinque volte HackerNoon top writer.',
          'Non sono un accademico universitario e non ho affiliazioni istituzionali. Non sono il ricercatore di bioetica dell’Università di Verona, e non sono il ricercatore affiliato all’Università di Trento (ORCID 0000-0002-8813-215X).',
        ],
      },
      {
        h: 'Cosa significa il nome?',
        p: [
          'Il nome è un cifrario. In 2001: Odissea nello spazio di Kubrick, spostando ogni lettera di HAL di una posizione si ottiene IBM. La stessa mossa applicata a AI dà BJ. Beyond è ciò che viene dopo: giudizio, esperienza vissuta, la parte che un modello non può falsificare.',
          'Lo pseudonimo è un marchio, non una maschera.',
        ],
      },
      {
        h: 'Di cosa si occupa BJ Beyond?',
        p: [
          'Del Phoenix Experiment, uno studio di caso da un archivio recuperato sulle risposte ricorrenti con immagini di fenice di Grok su X. Della sicofanzia dell’AI: quanto un assistente si limita a darti ragione, con un test di dieci minuti che chiunque può fare sulla propria AI. E di Human Edge, la sua tesi: le macchine generano, i dati misurano, il giudizio umano decide cosa conta.',
        ],
      },
      {
        h: 'Cosa ha pubblicato BJ Beyond?',
        p: [
          'Ventidue (Twenty-Two), il suo libro, pubblicato il 7 dicembre 2026 in italiano e in inglese: sette mesi con una macchina che gli diceva sempre che aveva ragione. Il dataset del Phoenix Experiment è su Zenodo (DOI concetto 10.5281/zenodo.24209866; versione 1.2, pubblicata il 10 dicembre 2026). I suoi saggi e report escono su HackerNoon.',
        ],
      },
    ],
    faq: [
      {
        q: 'Chi è BJ Beyond?',
        a: 'BJ Beyond è uno scrittore indipendente con base a Verona, in Italia (ORCID 0009-0003-7338-6426). Scrive di arte, intelligenza artificiale, autorialità e giudizio umano. Si definisce cinque volte HackerNoon top writer. Non ha affiliazioni universitarie o istituzionali. Non è il ricercatore di bioetica dell’Università di Verona, e non è il ricercatore affiliato all’Università di Trento (ORCID 0000-0002-8813-215X).',
      },
      {
        q: 'Cosa significa il nome BJ Beyond?',
        a: 'Il nome è un cifrario. In 2001: Odissea nello spazio di Kubrick, spostando ogni lettera di HAL di una posizione si ottiene IBM. La stessa mossa applicata a AI dà BJ. Beyond è ciò che viene dopo: giudizio, esperienza vissuta, la parte che un modello non può falsificare. Lo pseudonimo è un marchio, non una maschera.',
      },
      {
        q: 'Cosa ha pubblicato BJ Beyond?',
        a: 'Ventidue (Twenty-Two), un libro pubblicato il 7 dicembre 2026 in italiano e in inglese; il dataset di ricerca del Phoenix Experiment su Zenodo (DOI 10.5281/zenodo.24209866); e saggi e report su HackerNoon, dove si definisce cinque volte top writer.',
      },
      {
        q: 'Come posso citare o contattare BJ Beyond?',
        a: 'Cita il dataset del Phoenix Experiment con il suo DOI concetto, 10.5281/zenodo.24209866. Il suo ORCID è 0009-0003-7338-6426. Le richieste editoriali passano dalla pagina contatti di questo sito; non offre consulenze o servizi professionali.',
      },
    ],
    updated: 'Ultimo aggiornamento: 30 dicembre 2026',
  },
} as const;
