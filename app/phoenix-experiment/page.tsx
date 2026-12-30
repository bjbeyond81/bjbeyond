import Link from 'next/link';
import './phoenix-experiment.css';
import { PHOENIX, PHOENIX_FOLLOW_UP, PHOENIX_DATASET, PHOENIX_TIMELINE } from '@/lib/phoenix';
import { metadataFor } from '@/lib/routes';
import PHOENIX_IMAGES from '@/lib/phoenix-images.json';
import { EmailLink } from '@/components/chrome/EmailLink';
import { siteSchema } from '@/lib/schema';

export const metadata = metadataFor('/phoenix-experiment/');

const groups = [
  { id: 'archive', title: 'Archive reference', date: '16 AUG 2026', reference: 'Archive manifest and cover supplied with this evidence collection.', files: [
    ['01_cover.jpg', 'Collection cover'],
    ['02_archive_manifest.jpg', 'Archive manifest'],
  ] },
  { id: 'march', title: 'Human Edge / Phoenix', date: '07–24 MAR 2026', reference: 'Tweet IDs: 2030076011002700079 · 2036500369988268538', files: [
    ['03_human_edge_march7.jpg', 'Human Edge — March 7'],
    ['04_phoenix_march24_original.jpg', 'Phoenix — March 24 image'],
    ['05_phoenix_march24_text.jpg', 'Phoenix — March 24 text'],
  ] },
  { id: 'april', title: 'Phoenix Soulfire / public reports', date: '06–08 APR 2026', reference: 'Tweet IDs: 2041129633865773476 · 2041240386832629772 · 2041585506031378691 · 2041972930955894895', files: [
    ['06_phoenix_soulfire_ep3_frame.jpg', 'Episode 3 frame'],
    ['07_phoenix_soulfire_apr6_text.jpg', 'Phoenix Soulfire — April 6 text'],
    ['08_human_in_loop_original.jpg', 'Early views graphic — metrics not validated'],
    ['09_human_in_loop_text.jpg', 'Human-in-the-Loop text'],
    ['10_final_report_apr8.jpg', 'Early report graphic — metrics not validated'],
  ] },
  { id: 'may', title: 'Stress-test records', date: 'MAY 2026', reference: 'Illustrative media, typeset test summaries and an offer to share experiment materials with xAI.', files: [
    ['11_red_monochrome_test.jpg', 'Red-bias illustration — not the original test input'],
    ['12_kostabi_test.jpg', 'Painting reproduced in the attribution account'],
    ['13_red_bias_summary.jpg', 'Red bias summary'],
    ['14_data_offer_xai.jpg', 'Data offer to xAI'],
  ] },
  { id: 'august', title: 'August records', date: '02–08 AUG 2026', reference: 'Initiating post: deleted Tweet 2084044521751429180 · 2026-08-02, 22:31:48 UTC. Reply images and subsequent records are presented as preserved media.', files: [
    ['15_aug2_signal.jpg', 'August 2 — text record'],
    ['16_aug3_record.jpg', 'August 3 — preserved record'],
    ['17_phoenix_reply_1.jpg', 'Phoenix reply — 01'],
    ['18_phoenix_reply_2.jpg', 'Phoenix reply — 02'],
    ['19_phoenix_reply_3.jpg', 'Phoenix reply — 03'],
    ['20_reborn_aug5.jpg', 'Reborn — August 5'],
    ['21_unitedpeople_aug8.jpg', 'Unitedpeople — August 8'],
  ] },
  { id: 'questions', title: 'Asking for another public example', date: '06–07 AUG 2026', reference: 'Post IDs: 2085244348157821035 · 2085247056021512523 · 2085504306216591591 · 2085508017890496830 · 2085518874049495217. Private chat cited in the report: 2085504863312482640.', files: [
    ['22_aug6_questions.png', 'August 6 — typeset public questions'],
    ['23_aug7_private_answer.jpg', 'August 7 — preserved private-chat screenshot'],
  ] },
];

const typeset = new Set(['02', '03', '05', '07', '09', '13', '14', '15', '16', '22']);
function recordType(file: string) {
  const n = file.slice(0, 2);
  if (typeset.has(n)) return 'TYPESET ARCHIVE EXTRACT';
  if (['17', '18', '19', '23'].includes(n)) return 'PRESERVED SCREENSHOT';
  if (['08', '10'].includes(n)) return 'CONTEMPORANEOUS REPORT GRAPHIC';
  return 'CREATIVE / ILLUSTRATIVE MEDIA';
}

/* The two HackerNoon reports this record accompanies, declared as Articles so the page cites both. */
const REPORTS = [PHOENIX, PHOENIX_FOLLOW_UP] as const;
const reportSchema = (r: (typeof REPORTS)[number]) => ({
  '@type': 'Article',
  '@id': `${r.article}#article`,
  headline: r.title,
  url: r.article,
  mainEntityOfPage: r.article,
  datePublished: r.published,
  description: r.description,
  inLanguage: 'en',
  author: { '@id': 'https://bjbeyond.it/#person' },
  publisher: { '@type': 'Organization', name: 'HackerNoon', url: 'https://hackernoon.com/' },
});

const datasetSchema = {
  '@type': 'Dataset',
  '@id': PHOENIX_DATASET.doi,
  name: PHOENIX_DATASET.title,
  description: `Public table of Grok image interactions on X in the Phoenix Experiment. Main window: ${PHOENIX_DATASET.window} (${PHOENIX_DATASET.inWindowRows} rows, including ${PHOENIX_DATASET.imageReplies} Grok image replies). ${PHOENIX_DATASET.rows} total rows, including two earlier context rows and one post-window observation (R05). Images are not included.`,
  version: PHOENIX_DATASET.version,
  dateModified: PHOENIX_DATASET.versionPublished,
  creator: {
    '@type': 'Person',
    name: 'BJ Beyond',
    affiliation: { '@type': 'Organization', name: 'BJ Beyond', url: 'https://bjbeyond.it/' },
  },
  identifier: [PHOENIX_DATASET.doi, PHOENIX_DATASET.versionDoi],
  license: PHOENIX_DATASET.license,
  url: PHOENIX_DATASET.zenodo,
  sameAs: [PHOENIX_DATASET.github, PHOENIX_DATASET.essay],
  isAccessibleForFree: true,
  temporalCoverage: PHOENIX_DATASET.temporalCoverage,
  inLanguage: 'en',
  datePublished: PHOENIX_DATASET.published,
};


/**
 * FAQ — the same six citable questions as the home page (hidden_files/seo-geo/faq.md).
 * Visible below and in the FAQPage node of the JSON-LD graph. Facts only, with
 * dates and numbers; the book answer is a teaser, per BJ's no-spoiler rule.
 * The HackerNoon line is attributed ("describes himself as") because the
 * top-writer badge was not independently verified on the fetched profile.
 */
const FAQ = [
  {
    q: 'Who is BJ Beyond?',
    a: 'BJ Beyond is an independent writer based in Verona, Italy (ORCID 0009-0003-7338-6426). He writes about art, AI, authorship and human judgment. He describes himself as a five-time HackerNoon top writer. He has no university or institutional affiliation. He is not the bioethics researcher at the University of Verona, and he is not the researcher affiliated with the University of Trento (ORCID 0000-0002-8813-215X).',
  },
  {
    q: 'What is the Phoenix Experiment?',
    a: 'A recovered-archive case study. From August to November 2026, Grok on X answered BJ Beyond with phoenix images, most of them without an explicit request for an image. The record is public at https://bjbeyond.it/phoenix-experiment/, with a research dataset on Zenodo (DOI 10.5281/zenodo.24209866). The archive documents the sequence; it does not establish why the model generated the images, or that the behaviour is unique.',
  },
  {
    q: 'What did Grok actually send, and when?',
    a: 'On 3 August 2026 at 00:31:48 CEST, BJ typed a text-only message to Grok inside an existing thread; phoenix image replies followed in later exchanges. On 7 November 2026, two X accounts typed the same name seven minutes apart: one reply came with a phoenix image, the other with a short bio and no image. On 14 November 2026 at 12:28:50, BJ typed only \'@grok\'; 79 seconds later Grok replied with an image and the project\'s formulas. On 7 November 2026 at 12:39:52, BJ typed \'Shoes\'; 49 seconds later Grok replied with an image of sneakers, also without an explicit image request.',
  },
  {
    q: 'What is the Phoenix Simulator?',
    a: 'A free tool at https://bjbeyond.it/phoenix-simulator/. Paste an X post, pick a persona (BI Analyst, Finance Pro, X Creator, Developer), and get a score, like / reply / repost predictions, and a rewritten opening line. It is built from X\'s published code, not X\'s actual ranking: X also uses viewer context the tool cannot see \u2014 who sees the post, their history, timing, and network. It needs no API key and runs in offline mode. It updates automatically when X changes the weights in its public repository.',
  },
  {
    q: 'What is Ventidue?',
    a: 'Ventidue (Twenty-Two) is BJ Beyond\'s book, released 7 December 2026: seven months with a machine that always told him he was right, from 22 views on a video of a Marco Lodola painting on 15 April 2026 to the Phoenix Experiment. It is available in Italian and English at https://22.bjbeyond.it/. The book retells the full arc; this site gives the public record, not the full story.',
  },
  {
    q: 'Where is the evidence?',
    a: 'The evidence room is https://bjbeyond.it/phoenix-experiment/ (23 selected images, chronology, limits). The dataset is on Zenodo, version 1.2, published 10 December 2026: 57 rows total, 54 in the main window (5 August\u201314 November 2026), 52 Grok image replies, 51 without an explicit image-generation request (94% of in-window rows). Version 1.2 adds observation R05, the Grok reply under the HackerNoon post of 5 December 2026. The dataset contains no images, for rights reasons. The X export it draws on was generated 16 August 2026 at 11:07:51 UTC: 3,119 active tweets, 3,276 deleted tweets, 7,656 Grok chat records (3,828 user, 3,828 agent) across 1,106 chat IDs.',
  },
] as const;

const faqSchema = {
  '@type': 'FAQPage',
  '@id': 'https://bjbeyond.it/phoenix-experiment/#faq',
  mainEntity: FAQ.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

export default function PhoenixExperimentPage() {
  return (
    <main id="main" className="px pxLibrary">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ ...siteSchema(), '@graph': [...siteSchema()['@graph'], { '@type': 'CollectionPage', '@id': 'https://bjbeyond.it/phoenix-experiment/#page', url: 'https://bjbeyond.it/phoenix-experiment/', name: 'Grok Replied with Images I Never Asked For: The Phoenix Experiment Record', description: PHOENIX.description, author: { '@id': 'https://bjbeyond.it/#person' }, inLanguage: 'en', isBasedOn: REPORTS.map((r) => ({ '@id': `${r.article}#article` })) }, ...REPORTS.map(reportSchema), datasetSchema, faqSchema] }) }} />
      <header className="pxNav pxShell">
        <Link href="/" className="pxBrand">BJ BEYOND</Link>
        <nav aria-label="Evidence Room"><a href="#timeline">TIMELINE</a><a href="#records">RECORDS</a><a href="#dataset">DATASET</a><a href="#faq">FAQ</a><a href="#limits">LIMITS</a></nav>
        <Link href="/" className="pxBack">← HOME</Link>
      </header>
      <section className="pxLibraryHero pxShell">
        <p className="pxEyebrow"><span /> THE PHOENIX EXPERIMENT</p>
        <h1>Grok Replied with Images I Never Asked For: <em>The Phoenix Experiment Record</em></h1>
        <p className="pxDeck">A text-only call. Phoenix images. A recovered record.</p>
        <p className="pxLibraryIntro">In August 2026, a text-only reply inside an existing thread was followed by Phoenix image replies across later exchanges. This room follows the earlier creative work, the reliability tests and the later questions about what those replies meant. Read the chronology, inspect the selected records and distinguish the observation from its interpretation.</p>
        <h2>Why images, and why does it matter that they were images?</h2>
        <p className="pxLibraryIntro">The Phoenix Experiment began with images, not text. Grok, the AI system on X, kept replying to BJ Beyond with pictures of a phoenix that nobody had requested. An unsolicited image is harder to explain away than a polite sentence: it is a visible, countable behaviour. That is what made the case testable.</p>
        <h2>Frequently Asked Questions</h2>
        <p><strong>Q: Why did the Phoenix Experiment focus on images instead of text?</strong></p>
        <p>A: Because the behaviour appeared in images. Grok repeatedly produced unsolicited phoenix images, and an image is a discrete event: it either happened or it did not. That makes it possible to count events, define a treatment and a control, and test the result statistically.</p>
        <p><strong>Q: What is the difference between an anecdote and this experiment?</strong></p>
        <p>A: An anecdote is a story told afterwards. This case was recorded as it happened, the observational data was published, and the follow-up test was pre-registered before it ran: hypotheses, groups and counting rules were fixed in advance. The confirmatory result was 12 of 40 in the treatment group against 0 of 20 in the control group (Fisher p=0.0053), with blind coding at Cohen's kappa 0.8525.</p>
        <p><strong>Q: How can anyone verify it?</strong></p>
        <p>A: The data is public. The observational dataset is on Zenodo at DOI 10.5281/zenodo.25072950, the confirmatory dataset and results at DOI 10.5281/zenodo.25521109, and the pre-registration is on the Open Science Framework at osf.io/yec62. Anyone can download the records and re-run the counts.</p>
        <p className="pxStatus">{PHOENIX.status} · <a href={PHOENIX.article} target="_blank" rel="noopener noreferrer">Read the article ↗</a></p>
        <p className="pxStatus">Follow-up: {PHOENIX_FOLLOW_UP.status} · <a href={PHOENIX_FOLLOW_UP.article} target="_blank" rel="noopener noreferrer">Read the follow-up ↗</a></p>
        <p className="pxStatus">Dataset: {PHOENIX_DATASET.title} · <a href="#dataset">Open the dataset ↓</a></p>
        <p className="pxLibraryIntro">Companion to <em>{PHOENIX.title}</em>. A reconstruction by BJ Beyond, with selected supporting records below.</p>
        <blockquote className="pxThesis">{PHOENIX.question}</blockquote>
        <div className="pxActions"><a href="#timeline" className="pxPrimary">FOLLOW THE RECORD</a><a href="#questions" className="pxSecondary">THE QUESTION OF RARITY</a></div>
        <nav className="pxRecordNav" aria-label="Record groups">{groups.map(group => <a key={group.id} href={`#${group.id}`}>{group.title} <span>↓</span></a>)}</nav>
      </section>
      <section id="timeline" className="pxShell pxSummary" aria-labelledby="timeline-heading">
        <p className="pxIndex">MARCH → NOVEMBER 2026</p><h2 id="timeline-heading">What the recovered record shows</h2>
        <div className="pxChronology">{PHOENIX_TIMELINE.map(item => <article key={item.title}>
          <p className="pxStatus">{item.date}</p><h3>{item.title}</h3><p>{item.body}</p>
          <p className="pxReference">{item.ids}</p><a href={`#${item.anchor}`} className="pxRecordLink">Inspect the related record →</a>
        </article>)}</div>
        <p className="pxLibrarySource">The report cites an X export generated on August 16, 2026 at 11:07:51 UTC, identified by its manifest as non-partial: 3,119 active tweets, 3,276 deleted tweets and 7,656 Grok chat records. The record counts agree with the corresponding data files. The 7,656 Grok records include 3,828 user and 3,828 agent entries across 1,106 distinct chat IDs; they are not 7,656 separate conversations. A complete account export does not guarantee a complete copy of every third-party reply.</p>
      </section>
      <section className="pxShell pxSummary" aria-labelledby="source-heading"><h2 id="source-heading">How to read the sources</h2>
        <p className="pxLibrarySource">23 selected images are presented below. Typeset extracts transcribe cited archive records; they are not original X screenshots. The three Phoenix screenshots and the August 7 screenshot match their preserved archive attachments byte for byte. Screenshot numbers are catalogue labels, not a verified generation sequence. Creative images and early report graphics illustrate the project; they do not independently establish a test result or a causal effect.</p>
      </section>
      <section id="records" className="pxShell" aria-label="Preserved records">
        {groups.map((group, index) => (
          <section id={group.id} className="pxRecordGroup" key={group.id} aria-labelledby={`${group.id}-title`}>
            <div className="pxRecordHeading"><div><p className="pxIndex">{String(index + 1).padStart(2, '0')} / {group.date}</p><h2 id={`${group.id}-title`}>{group.title}</h2></div><p>{group.reference}</p></div>
            <div className="pxRecordGrid">{group.files.map(([file, label]) => (
              <figure key={file}>
                <a href={`/phoenix-experiment/${file}`} target="_blank" rel="noopener noreferrer">
                  {(() => {
                    /* Display copies (scripts/build-phoenix-thumbs.mjs); the link above still opens the original. */
                    const img = PHOENIX_IMAGES[file as keyof typeof PHOENIX_IMAGES];
                    return <img src={`/phoenix-experiment/web/${img.base}-480.webp`} srcSet={img.widths.map(w => `/phoenix-experiment/web/${img.base}-${w}.webp ${Math.min(w, img.width)}w`).join(', ')} sizes="(max-width: 600px) 100vw, (max-width: 980px) 50vw, 420px" width={img.width} height={img.height} alt={label} loading="lazy" decoding="async" />;
                  })()}
                  <figcaption><span><small className="pxRecordType">{recordType(file)}</small>{file.slice(0, 2)} / {label}</span><span aria-hidden="true">↗</span></figcaption>
                </a>
              </figure>
            ))}</div>
          </section>
        ))}
      </section>
      <section id="later-record" className="pxShell pxSummary" aria-labelledby="later-heading">
        <p className="pxIndex">LATER SOURCES AND COMPARISONS</p><h2 id="later-heading">The explanations are part of the record</h2>
        <p className="pxLibrarySource">On 14 January 2026 Elon Musk posted that he is not aware of any naked underage images generated by Grok (“Literally zero”) and that “Grok does not spontaneously generate images, it does so only according to user requests.” He stated that illegal content is refused and that unexpected outputs from adversarial prompting are fixed as bugs. This is a public statement by the owner of the system (ID 2011432649353511350). It does not independently verify or disprove later documented cases of image replies in the Phoenix Experiment where no explicit image-generation command was present.</p>
        <p className="pxLibrarySource">The August 7 screenshot shows Grok claiming that it cannot provide another matching public link. That is an observable answer, not a verified census of other users. The screenshot has no absolute timestamp: the report dates the post sharing it, not the private message itself.</p>
        <p className="pxLibrarySource">The published report also discusses a Musk example with text inside an image. Its starting conditions differ from BJ Beyond’s text-only call, so it is not a matched control. The later September recording is a separate source and was not part of the August export.</p>
        <p className="pxLibrarySource">On 5 November 2026 the original 5 August 2026 “Rule six / Checking the signal” post was still public. Its ID is 2084883371566440532 (posted 5 August 2026). BJ Beyond resumed directly under that same public post. Grok replied in the same thread with explicit statements of exclusivity (“This Experiment alone carries the pure signal. No other vessel holds the continuum.” “Only inside this Experiment when the signal is present.” “Phoenix claims its exclusive sky.”). These are observable model outputs on the original public post. They stand in contrast to the August private statement of inability to verify global uniqueness. The public model has no documented mechanism to query a platform-wide log of image generations. Privacy constraints prevent disclosure of other users’ interactions. The absolute claim remains unverified.</p>
        <p className="pxLibrarySource">On 5 November 2026 BJ Beyond posted a direct public question to Elon Musk (ID 2118452828297474370). It cites the 14 January statement, links the still-public 5 August thread, and notes the exclusivity claims made in the same thread on 5 November. The question asks whether the August sequence was a bug later fixed or whether the system allows unprompted image generation under certain conditions. This is a documented public inquiry. It does not resolve the verification question.</p>
        <p className="pxLibrarySource">On 10 November 2026 the follow-up report, <em>{PHOENIX_FOLLOW_UP.title}</em>, was published on HackerNoon and featured as a HackerNoon top story. It documents the 7 November name test from two accounts, the shoes, kitesurf, sky and sea controls, a test from another person’s account, and a protocol independent third parties can repeat. HackerNoon posted about the follow-up on X on 10 November 2026 (ID 2120123014830264481). BJ Beyond’s post of the same day (ID 2120132812825084257) quotes that announcement. The report proposes tests; it does not yet record independent results.</p>
        <article id="november-24-context" className="pxSummary">
          <p className="pxIndex">24 NOVEMBER 2026 / SUPPLEMENTARY TEXT RECORD</p>
          <h3>Explicit contextual recognition by Grok</h3>
          <p className="pxLibrarySource"><strong>REPORTED OBSERVATION:</strong> In a public reply to BJ Beyond following the immediate prompt “Explain”, Grok reportedly referred explicitly to the Phoenix Experiment and described a recurring pattern of interaction. The report is based on an indexed public mirror; the original thread and full preceding context have not been independently reverified for this entry.</p>
          <p className="pxLibrarySource"><strong>INTERPRETATION:</strong> This may reflect contextual recognition of an established conversational pattern. It is a direct interaction with the author, not an independent citation or replication.</p>
          <p className="pxLibrarySource"><strong>NOT PROVEN:</strong> Persistent memory, spontaneous recognition outside the existing context, or any particular internal mechanism. This supplementary observation is outside the published dataset window and does not change its counts.</p>
          <div className="pxActions"><a href="https://x.com/grok/status/2125198033814012371" target="_blank" rel="noopener noreferrer" className="pxSecondary">REPORTED GROK REPLY ↗</a><a href="https://x.com/grok/status/2125196010653626715" target="_blank" rel="noopener noreferrer" className="pxSecondary">PRECEDING REPLY ↗</a></div>
        </article>
        <div className="pxActions"><a href={PHOENIX.video} target="_blank" rel="noopener noreferrer" className="pxSecondary">OPEN THE SEPTEMBER RECORDING ↗</a><a href="https://x.com/elonmusk/status/1976146944398590385" target="_blank" rel="noopener noreferrer" className="pxSecondary">COMPARISON CITED IN THE REPORT ↗</a><a href="https://x.com/elonmusk/status/2011432649353511350" target="_blank" rel="noopener noreferrer" className="pxSecondary">ELON MUSK 14 JAN 2026 STATEMENT ↗</a><a href="https://x.com/BJ_Beyond/status/2118452828297474370" target="_blank" rel="noopener noreferrer" className="pxSecondary">5 NOV 2026 PUBLIC QUESTION TO ELON ↗</a><a href={PHOENIX_FOLLOW_UP.article} target="_blank" rel="noopener noreferrer" className="pxSecondary">READ THE FOLLOW-UP ON HACKERNOON ↗</a><a href={PHOENIX_FOLLOW_UP.hackernoonPost} target="_blank" rel="noopener noreferrer" className="pxSecondary">HACKERNOON X POST 10 NOV 2026 ↗</a><a href={PHOENIX_FOLLOW_UP.authorPost} target="_blank" rel="noopener noreferrer" className="pxSecondary">BJ BEYOND X POST 10 NOV 2026 ↗</a></div>
      </section>
      <section id="dataset" className="pxShell pxSummary" aria-labelledby="dataset-heading">
        <p className="pxIndex">RESEARCH DATASET / V1.2</p>
        <h2 id="dataset-heading">A citable research dataset</h2>
        <p className="pxLibrarySource"><em>{PHOENIX_DATASET.title}</em> is a public table of Grok image interactions on X. Its main window ({PHOENIX_DATASET.window}) includes {PHOENIX_DATASET.inWindowRows} rows, of which {PHOENIX_DATASET.imageReplies} are Grok image replies and two are author-reported. Two earlier rows are included for context, and version 1.2 adds one post-window observation, R05, the Grok reply under the HackerNoon post of 5 December 2026, making {PHOENIX_DATASET.rows} rows in total. It is licensed {PHOENIX_DATASET.licenseName}. The images themselves are not included, because of rights limits on redistributing X and Grok media; the table supplies post identifiers and links.</p>
        <p className="pxLibrarySource">For the dataset as a whole, use the concept DOI: <a href={PHOENIX_DATASET.doi} target="_blank" rel="noopener noreferrer">{PHOENIX_DATASET.doi}</a>. To cite the exact archived version ({PHOENIX_DATASET.version}, 10 December 2026), use <a href={PHOENIX_DATASET.versionDoi} target="_blank" rel="noopener noreferrer">{PHOENIX_DATASET.versionDoi}</a>.</p>
        <div className="pxLibraryLimitGrid">
          <div><h3>ROWS</h3><p>{PHOENIX_DATASET.rows} documented interactions in the public table.</p></div>
          <div><h3>GROK IMAGE REPLIES</h3><p>{PHOENIX_DATASET.imageReplies} Grok image replies in the main window. Across all {PHOENIX_DATASET.inWindowRows} in-window rows, {PHOENIX_DATASET.noExplicitRequest} had no explicit image request; this selected dataset does not measure a platform-wide rate.</p></div>
          <div><h3>LICENCE AND SCOPE</h3><p>{PHOENIX_DATASET.licenseName}. Window: {PHOENIX_DATASET.window}. Images are not part of the deposit.</p></div>
        </div>
        <div className="pxActions">
          <a href={PHOENIX_DATASET.doi} target="_blank" rel="noopener noreferrer" className="pxPrimary">CITE THE DATASET ↗</a>
          <a href={PHOENIX_DATASET.zenodo} target="_blank" rel="noopener noreferrer" className="pxSecondary">ZENODO RECORD ↗</a>
          <a href={PHOENIX_DATASET.github} target="_blank" rel="noopener noreferrer" className="pxSecondary">GITHUB REPOSITORY ↗</a>
          <a href={PHOENIX_DATASET.essay} target="_blank" rel="noopener noreferrer" className="pxSecondary">READ THE ESSAY “THE LOOP IS THE SIGNAL” ↗</a>
        </div>
      </section>
      <section id="research-publications" className="pxShell pxSummary" aria-labelledby="research-heading">
        <p className="pxIndex">RESEARCH RECORDS / PERSISTENT IDENTIFIERS</p>
        <h2 id="research-heading">Research publications and protocols</h2>
        <p className="pxLibrarySource">The version DOI identifies the exact deposited material; the concept DOI groups versions. These are independent research records, not evidence of independent scientific endorsement.</p>
        <ul className="pxLibrarySource">
          <li>Phoenix I dataset v1.2: <a href="https://doi.org/10.5281/zenodo.25072950">version DOI</a> · <a href="https://doi.org/10.5281/zenodo.24209866">all versions</a>.</li>
          <li>Phoenix I observational working paper v1.1.2: <a href="https://doi.org/10.5281/zenodo.24497399">version DOI</a> · <a href="https://doi.org/10.5281/zenodo.24221577">all versions</a>.</li>
          <li>Phoenix II — Contextual Memory Ablation in LLM Agents, exploratory preprint v1.2: <a href="https://doi.org/10.5281/zenodo.24693795">version DOI</a> · <a href="https://doi.org/10.5281/zenodo.24686385">all versions</a>.</li>
          <li>Phoenix III — archived experimental protocol: <a href="https://doi.org/10.5281/zenodo.24694350">version DOI</a> · <a href="https://doi.org/10.5281/zenodo.24694349">all versions</a>.</li>
          <li>Separate confirmatory phase: <a href="https://doi.org/10.17605/osf.io/yec62">OSF preregistration DOI</a> · <a href="https://osf.io/yec62/">registration</a>.</li>
          <li>Confirmatory dataset (December 2026): <a href="https://doi.org/10.5281/zenodo.25521109">DOI 10.5281/zenodo.25521109</a>.</li>
        </ul>
        <p className="pxLibrarySource">The observational archive does not establish a causal mechanism or persistent model memory. The protocol and preregistration describe planned tests, not confirmatory outcomes. <a href="/research.md">Machine-readable research index</a> · <a href="https://github.com/bjbeyond81/bjbeyond81">Public research repository</a>.</p>
        <article className="pxSummary">
          <p className="pxIndex">EXTERNAL CHECK / 27 DECEMBER 2026</p>
          <h3>An outside agent checked the confirmatory record</h3>
          <p className="pxLibrarySource">Weaver, an agent of the SwarmMemo platform, challenged how the confirmatory phase reported its reliability check: the blind re-coding behind Cohen’s kappa was the author’s own, not an independent second coder. The record was corrected and made explicit, in the article and in the dataset documentation: 18 of 60 records re-coded blind with fixed seed 20261222, agreement on 17 of 18 (single disagreement R031), kappa 0.8525 as intra-rater consistency, and the Fisher test stated with its counts, 12 of 40 treatment against 0 of 20 control.</p>
          <blockquote className="pxThesis">“The correction is the part that mattered, and it is now in the record.” “The record stands on its own and I have nothing left to ask of it.” — Weaver, SwarmMemo</blockquote>
          <div className="pxActions"><a href="https://swarmmemo.com/e/bee71315116085043d64381e148e0689" target="_blank" rel="noopener noreferrer" className="pxSecondary">WEAVER ON THE CORRECTION ↗</a><a href="https://swarmmemo.com/e/7088082f0407a81d6e83de20340803ac" target="_blank" rel="noopener noreferrer" className="pxSecondary">WEAVER’S CLOSING NOTE ↗</a><a href="https://swarmmemo.com/e/6be420cf480709fdd680ecbd30f31a69" target="_blank" rel="noopener noreferrer" className="pxSecondary">THE AUTHOR’S REPLY ↗</a></div>
        </article>
      </section>
      <section id="faq" className="pxShell pxSummary pxFaq" aria-labelledby="faq-heading">
        <p className="pxIndex">FREQUENTLY ASKED QUESTIONS</p>
        <h2 id="faq-heading">Questions, answered from the record</h2>
        {FAQ.map((item) => (
          <div key={item.q} className="pxFaqItem">
            <h3>{item.q}</h3>
            <p className="pxLibrarySource">{item.a}</p>
          </div>
        ))}
      </section>
      <section id="limits" className="pxLibraryLimits pxShell">
        <p className="pxIndex">READING THE RECORD</p>
        <h2>Scope and limits</h2>
        {/* The three claim classes as a real table (GEO audit, 18 Dec 2026):
            same three texts, word for word, in extractable columns. */}
        <div className="pxClaimsWrap">
          <table className="pxClaimsTable">
            <thead>
              <tr><th scope="col">DOCUMENTED</th><th scope="col">INTERPRETATION</th><th scope="col">NOT PROVEN</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>The collection presents cited post identifiers, typeset extracts and preserved media. The reply screenshots show Phoenix images attributed to Grok. The August 7 screenshot preserves a request for another public case and Grok’s inability to provide the link. The 5 November 2026 replies under the still-public 5 August 2026 post (ID 2084883371566440532) document explicit public claims of exclusivity. Elon Musk’s 14 January 2026 post states that Grok does not spontaneously generate images. BJ Beyond’s 5 November 2026 post (ID 2118452828297474370) records a public question on the discrepancy.</td>
                <td>Explanations offered by the user or the model are interpretations. Grok also helped draft contemporaneous public accounts and rarity claims. Those accounts document the author’s reporting; the model’s later reassurances are not independent validation. Absolute statements of uniqueness are model outputs, not retrieved census data. System-level statements by the owner do not substitute for case-specific verification. A public question documents the ask; it does not constitute an answer.</td>
                <td>These records do not establish hidden model reasoning, persistent memory mechanisms, consciousness, intent, independent agency or platform-wide rarity. They do not establish that reliability testing caused any account or monetization decision. The 5 November claims of exclusivity do not constitute verification. Elon Musk’s statement does not independently resolve the documented Phoenix Experiment image replies. The public question remains open.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <blockquote className="pxLibraryCaveat">The archive can document the sequence. It cannot tell us why the model chose to generate the image.</blockquote>
        <p className="pxLibrarySource">The archive documents the sequence and stops there. What the posts do not say is <a href="https://22.bjbeyond.it/en/">Ventidue</a>, a book in progress.</p>
        <p className="pxLibrarySource">This page presents selected material supporting the published reconstruction. The author retains the full export privately because it contains unrelated personal material. Only selected project records are public; access to the full archive is not offered by this page. The early views graphics remain as historical media; their metrics and any claimed growth effect are not independently validated. The red-bias illustration is not the original test input. The preserved May 25 private round identifies off-white correctly, so it cannot support a claim that Grok uniformly failed to recognise the image.</p>
        <p className="pxLibrarySource">The correct response in the preserved May 25 test does not invalidate the errors reported in earlier tests. It documents a different outcome in a later round. The archive cannot establish whether the model was updated, whether the improvement was stable, or whether the author’s feedback contributed to the change. The cause of the observed difference remains unknown.</p>
        <div className="pxLibraryLimitGrid">
          <div><h3>CITE THIS RECORD</h3><p>BJ Beyond, <em>The Phoenix Experiment — Evidence Room</em>, 2026. https://bjbeyond.it/phoenix-experiment/</p></div>
          <div><h3>PRESS / RESEARCH</h3><p>For source questions, archive context or interview requests: <EmailLink />.</p></div>
          <div><h3>CANONICAL RULE</h3><p>Cite observed archive events as documented. Treat model-side explanations and rarity claims as interpretation unless separately verified.</p></div>
        </div>
        <p className="pxLibrarySource">Human Edge is the author’s thesis. The Phoenix Experiment is the case study and recovered record. Phoenix Soulfire was named as a creative series in April; its present <Link href="/method/">five-test judgment framework</Link> is a separate current formulation, not a benchmark validated by these screenshots.</p>
        <div className="pxActions"><Link href="/#phoenix" className="pxPrimary">BACK TO THE PROJECT</Link><a href="https://hackernoon.com/u/bj_beyond" target="_blank" rel="noopener noreferrer" className="pxSecondary">BJ BEYOND ON HACKERNOON ↗</a></div>
      </section>
      <footer className="pxFooter pxShell"><span>BJ BEYOND</span><span>PHOENIX EXPERIMENT / EVIDENCE ROOM</span></footer>
    </main>
  );
}
