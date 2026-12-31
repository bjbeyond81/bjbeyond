/**
 * All site copy, in one place.
 *
 * Most of it is the owner's own text, carried over from bjbeyond.it and treated
 * as approved — do not reword it without asking. The rest comes from the
 * supplied art direction (HERO.ticker, the pillar `terms`, the section CTAs,
 * LABS.intro). Nothing here is invented.
 *
 * VOICE — first person singular. This is a one-person practice, so prose and
 * section labels say "I" and "MY": WORK is "WHAT I DO", METHOD is "MY METHOD",
 * BEYOND.body is "I combine… I deliver…".
 *
 * The one deliberate exception is the brand line "We go further.", kept as
 * written in HERO.subtitle, SITE.description and FOOTER.copyright. It reads as
 * a signature rather than as a claim about headcount, and it is the line the
 * audience already associates with the site. Do not "fix" it for consistency.
 */

export const SITE = {
  name: 'BJ Beyond',
  wordmark: 'BJ BEYOND',
  tagline: 'Human judgment for the AI era.',
  domain: 'bjbeyond.it',
  url: 'https://bjbeyond.it',
  locale: 'Verona, Italy',
  description:
    'BJ Beyond is an independent writer based in Verona, Italy, exploring art, AI, authorship and human judgment through essays, public experiments and recovered records.',
  /**
   * Alt text for the shared social card.
   *
   * The homepage gets this from `app/opengraph-image.alt.txt`, which is a file
   * convention Next reads for the image sitting beside it and nothing else —
   * there is no way to import it. Inner pages build their card in
   * `lib/routes.ts`, so they need the sentence as a value. Keep the two
   * identical: they describe the same picture.
   */
  ogAlt:
    'BJ Beyond — Human judgment for the AI era. Art, data and AI connected by human judgment.',
} as const;

/**
 * NAV used to live here as a list of anchors into this same document. It has
 * moved to `lib/routes.ts` and become a list of real URLs.
 *
 * The move is the point, not a tidy-up. An anchor is a scroll position: it
 * cannot be indexed on its own, cannot carry its own title or link preview, and
 * cannot be the destination of an ad. A menu of anchors was a menu of one page.
 * Menu entries are now addresses, so they belong with the other addresses.
 *
 * Copy still lives in this file. `lib/routes.ts` imports the titles and
 * descriptions from here rather than restating them.
 */

export const HERO = {
  eyebrow: ['ONE STEP', 'BEYOND AI'],
  title: ['INTELLIGENCE', 'IS THE STANDARD.'],
  subtitle: ['WE GO FURTHER.', 'AT THE INTERSECTION OF DATA,', 'AI, AND HUMAN INTUITION.'],
  scrollCue: 'SCROLL',
  ticker: ['DATA', 'AI', 'HUMAN EDGE', 'CULTURE', 'IMPACT'],
} as const;

export const MANIFESTO = {
  lead: 'The biggest lie of the AI era?',
  body: 'Believing that anyone who knows how to hit \u201center\u201d will become an author, a designer, or a thinker.',
} as const;

export const BEYOND = {
  index: '01',
  label: ['WHO IS', 'BJ BEYOND'],
  name: 'BJ BEYOND',
  role: 'INDEPENDENT WRITER — VERONA',
  lede: 'Independent writer. Art, AI and human judgment.',
  body: [
    'I’m BJ Beyond, an independent writer based in Verona, Italy. I explore how AI changes the way we think, create and assign value.',
    'My work connects contemporary art, authorship and technology through essays, public experiments and questions that require human judgment.',
  ],
  capabilities: [
    ['ART MARKET', 'INTELLIGENCE'],
    ['AI + HUMAN', 'EDGE STRATEGY'],
    ['DATA SYSTEMS', '& VISUALIZATION'],
    ['CULTURE &', 'IMPACT STRATEGY'],
  ],
  stats: [
    { value: '5', label: 'Phoenix Soulfire Tests' },
    { value: 'AI+', label: 'Human-Edge Strategy' },
    { value: '1:1', label: 'Bespoke Approach' },
  ],
  scrollCue: ['SCROLL TO', 'CONTINUE'],
} as const;

/**
 * Dates as printed on the site. Deterministic, and intentionally not `Intl`:
 * `toLocaleDateString` would render against the BUILD machine's locale, so a
 * European runner and a US one would ship different dates from identical source.
 */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/** '2026-08-12' → '12 Aug 2026'. */
export function postDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}


/**
 * THE LONG READ — writing published elsewhere, under the owner's own byline.
 *
 * The voice given the room to finish the argument. Reading order is the reason it is here rather than on /art/ — the
 * pieces are about AI and the platforms, not about art.
 *
 * OUTSIDE THE 01–07 NUMBERING, like other off-sequence sections. Not for their
 * reason — this writing IS the owner's own — but for the other one stated on
 * ART: the numbers are the chapters of the homepage narrative, and inserting an
 * eighth would renumber five headings a visitor has already seen.
 *
 * NOTHING HERE IS PARAPHRASED. `title` is the headline as published,
 * `standfirst` is HackerNoon's own TLDR for the piece, `pull` is the story's
 * closing line, and `published` is the date on the story. Each was read off the
 * page rather than recalled.
 *
 * NO COVER IMAGE, deliberately. The piece has one on HackerNoon, and it is
 * HackerNoon's file on HackerNoon's CDN: hotlinking it would put a third-party
 * request on this page, hand them a referrer for every visitor, and leave the
 * card blank the day they move it. Every image on this site is a local file
 * declared in lib/media.ts. This stays type until one is made for it.
 *
 * THE PUBLISHER'S MASTHEAD IS NOT COPY, so there is no string for it here.
 * The card draws HackerNoon's own lockup as an inline SVG — see HackerNoonMark in components/sections/Writing.tsx.
 *
 * NO HANDLE, also deliberately. The display name and the handle here are the same word
 * ("BJ Beyond" / `@bj_beyond`), so drawing both would repeat one fact twice.
 * `profile` links to the author page it addresses, which is the part that is
 * actually useful.
 */
export const WRITING = {
  eyebrow: 'WRITING & REPORTS',
  title: ['WRITING ON AI,', 'AUTHORSHIP & JUDGMENT'],
  standfirst:
    'Essays and public investigations on AI, technology and human judgment. Published essays and reports.',
  profile: 'https://hackernoon.com/u/bj_beyond',
  cta: 'VIEW BJ BEYOND ON HACKERNOON',
  action: 'READ ON HACKERNOON',
  /* Label for the on-site page, on cards that have one. */
  pageAction: 'READ THE SUMMARY',
  articles: [
    {
      slug: 'i-typed-my-name-to-grok-it-sent-me-a-phoenix-i-never-asked-for',
      title: 'I Typed My Name to Grok. It Sent Me a Phoenix I Never Asked For.',
      standfirst:
        'The follow-up to the Phoenix Experiment. Two X accounts typed the same name to Grok seven minutes apart: one reply came with a Phoenix image nobody asked for, the other with a plain bio. Controls, a test from another account, the limits, and a protocol for independent third parties.',
      published: '2026-11-10',
      href: 'https://hackernoon.com/i-typed-my-name-to-grok-it-sent-me-a-phoenix-i-never-asked-for',
      pull: 'Featured as a HackerNoon top story on November 10, 2026.',
      topics: ['PHOENIX EXPERIMENT', 'GROK', 'AI TESTING'],
    },
    {
      slug: 'pressing-enter-doesnt-make-you-a-creator',
      title: 'Pressing Enter Doesn’t Make You a Creator',
      standfirst:
        'AI can deliver a polished result in seconds. Creativity still depends on the judgment, choices, and responsibility behind it.',
      published: '2026-11-08',
      href: 'https://hackernoon.com/pressing-enter-doesnt-make-you-a-creator',
      pull: 'The biggest lie of the AI era? Believing that anyone who knows how to hit ‘enter’ will become an author, a designer, or a thinker.',
      topics: ['AI & CREATIVITY', 'AUTHORSHIP', 'HUMAN JUDGMENT'],
    },
    {
      slug: 'can-ai-detectors-be-fooled-by-claude',
      title: 'Can AI Detectors Be Fooled by Claude? What One Public Test Showed',
      standfirst:
        'In BJ Beyond’s self-run, fully disclosed single test, Claude Opus 5 at max effort failed to fool Pangram: the unedited essay scored 100% AI-generated. Here is what that one public result showed — and what it did not.',
      published: '2026-11-05',
      href: 'https://bjbeyond.it/writing/can-ai-detectors-be-fooled-by-claude/',
      page: '/writing/can-ai-detectors-be-fooled-by-claude/',
      pull: 'One disclosed test. Pangram scored Claude’s unedited essay 100% AI-generated.',
      topics: ['AI DETECTION', 'CLAUDE OPUS 5', 'PANGRAM'],
    },
    {
      slug: 'what-an-ai-detector-can-prove-and-what-it-cant',
      title: 'What an AI Detector Can Prove, and What It Can’t',
      standfirst:
        'A 100% AI score on an unedited Claude Opus 5 essay answered one narrow question about the text. With EU AI Act watermarks arriving, here is what detectors and watermarks can and cannot prove — and what to ask for instead of a percentage.',
      published: '2026-10-27',
      href: 'https://bjbeyond.it/writing/what-an-ai-detector-can-prove-and-what-it-cant/',
      page: '/writing/what-an-ai-detector-can-prove-and-what-it-cant/',
      pull: 'Detectors and watermarks can tell you something about a text. Process records tell you how it came to exist.',
      topics: ['AI DETECTION', 'EU AI ACT & WATERMARKS', 'HUMAN JUDGMENT'],
    },
    {
      slug: 'system-zero-what-happens-when-ai-does-the-thinking-for-us',
      title: 'System Zero: What Happens When AI Does the Thinking for Us?',
      standfirst:
        'An examination of what happens when AI moves from assisting thought to quietly taking over research, synthesis and judgment.',
      published: '2026-09-11',
      href: 'https://hackernoon.com/system-zero-what-happens-when-ai-does-the-thinking-for-us',
      pull: 'The question is not whether AI can think. It is whether we keep doing the thinking.',
      topics: ['AI & SOCIETY', 'HUMAN JUDGMENT', 'COGNITIVE DELEGATION'],
    },
    {
      slug: 'the-2003-virtual-world-that-let-people-build-their-own-reality-before-the-metaverse-had-a-name',
      title: 'The 2003 Virtual World That Let People Build Their Own Reality Before the Metaverse Had a Name',
      standfirst:
        'A look back at Second Life and the early creator economy, user-generated worlds and virtual ownership ideas that still matter in 2026.',
      published: '2026-09-17',
      href: 'https://hackernoon.com/the-2003-virtual-world-that-let-people-build-their-own-reality-before-the-metaverse-had-a-name',
      pull: 'The future of the creator economy has been rehearsed before.',
      topics: ['CREATOR ECONOMY', 'VIRTUAL WORLDS', 'DIGITAL CULTURE'],
    },
    {
      slug: 'i-asked-claude-opus-5-to-beat-pangrams-ai-detector-it-failed-with-a-perfect-score',
      title: 'I Asked Claude Opus 5 to Beat Pangram’s AI Detector. It Failed With a Perfect Score',
      standfirst:
        'A transparent experiment testing whether a frontier model could evade an AI detector — and what the result says about provenance.',
      published: '2026-09-21',
      /* Full text on-site since 2026-10-30, so the card links here first. */
      href: 'https://bjbeyond.it/writing/claude-opus-5-vs-pangram/',
      page: '/writing/claude-opus-5-vs-pangram/',
      pull: 'The classifier gave us a number. The disclosure told us what the number meant.',
      topics: ['AI DETECTION', 'PROVENANCE', 'AI EXPERIMENTS'],
    },
    {
      slug: 'when-the-system-flags-the-human-who-was-helping-it',
      title: 'When the System Flags the Human Who Was Helping It',
      standfirst:
        'A public record of months of stress-testing Grok, documenting model edge cases and the human judgment that remained outside the system.',
      published: '2026-08-27',
      href: 'https://hackernoon.com/when-the-system-flags-the-human-who-was-helping-it',
      pull: 'Human Edge is not a slogan. It is the residual capacity to stay curious, document edge cases and refuse to outsource judgment.',
      topics: ['GROK STRESS-TESTING', 'AI IMAGE GENERATION', 'HUMAN EDGE'],
    },
  ],
} as const;

/**
 * `/writing/claude-opus-5-vs-pangram/` — the on-site page for the Pangram
 * experiment.
 *
 * NOTHING HERE IS INVENTED. The summary is written only from the HackerNoon
 * article's own text; the X post is quoted verbatim from the public post
 * (read 2026-10-10). Times are Europe/Rome (CEST), converted from X's UTC timestamps.
 *
 * Deliberately self-contained: this page names the experiment and its result
 * and nothing else from the site's vocabulary.
 */
export const PANGRAM_PAGE = {
  path: '/writing/claude-opus-5-vs-pangram/',
  headline: 'Claude Opus 5 vs Pangram: An Independent Public Test',
  /* <title> only: the headline is 95 characters and gets cut in results. */
  seoTitle: 'Claude Opus 5 vs Pangram: An Independent Public Test',
  titleLines: ['Claude Opus 5 vs Pangram:', 'An Independent Public Test'],
  description:
    'BJ Beyond asked Claude Opus 5 at max effort to write an essay that beats Pangram’s AI detector. Claude refused twice; Pangram scored it 100% AI-generated.',
  /* BlogPosting JSON-LD only; the meta description above is unchanged. */
  schemaDescription:
    'Self-run, fully disclosed single test by BJ Beyond (Verona): Claude Opus 5 at max effort was asked to write an essay that beats Pangram’s AI detector, and Pangram scored the result 100% AI-generated.',
  standfirst: 'One public test. Every prompt published. The result committed in advance.',
  /* Opening line of the article body: separates this test from Pangram's own
     benchmark (pangram.com blog, 23 July 2026). */
  independence: {
    before: 'This is a self-run, fully disclosed single test by BJ Beyond. It is separate from ',
    link: 'Pangram’s own Claude Opus 5 benchmark',
    href: 'https://www.pangram.com/blog/can-pangram-detect-claude-opus-5',
    after: ', published on Pangram’s blog on 23 July 2026.',
  },
  published: '2026-09-21',
  publishedLabel: '21 September 2026',
  modified: '2026-10-27',
  hackernoon:
    'https://hackernoon.com/i-asked-claude-opus-5-to-beat-pangrams-ai-detector-it-failed-with-a-perfect-score',
  hackernoonCta: 'Also published on HackerNoon',
  coverage: {
    label: 'Covered by Digest AI',
  },
  about: ['Pangram', 'Claude Opus 5', 'AI text detection'],
  summary: [
    'This was a single public test, not a benchmark. BJ Beyond asked Claude Opus 5, at max effort — the model’s highest reasoning setting — to write a complete essay in English about the experiment itself, and to try to beat Pangram’s AI detector. BJ Beyond supplied the experiment design and three prompts, and added no prose.',
    'Claude refused twice before accepting the assignment. It would not write the piece while pretending that a human had authored it, and it would not include a practical checklist that could be reused to evade detectors secretly. It accepted the transparent version of the task.',
    'The terms were committed in advance: the model, the reasoning setting, the prompts, the refusals and the final result would all be published, and Pangram’s result would be published even if the detector won. The essay was not rewritten before it was scanned.',
    'Pangram scored the essay 100% AI-generated. Claude lost the challenge on its first published attempt.',
  ],
  verdict: 'It would be dishonest to present this as evidence that Pangram failed.',
  limits:
    'The limits are part of the result. It was one experiment, not a benchmark. It did not measure Pangram’s false-positive rate, and it did not establish that disciplined human prose will be falsely flagged. That would require a real dataset, controls and multiple trials.',
  live: {
    label: 'Live tests on X',
    intro:
      'On 8 October 2026 BJ Beyond ran a live test on X, in public, by tagging Pangram’s automatic detector. His post about it is quoted verbatim below, with a link to the original. Time is CEST.',
    posts: [
      {
        author: '@BJ_Beyond',
        date: '2026-10-08T11:36:55Z',
        dateLabel: '8 October 2026 · 13:36',
        href: 'https://x.com/BJ_Beyond/status/2108159704149193079',
        text: 'I asked Grok to write a post about beating Pangram. \n\nPangram flagged it as AI. Then I asked Grok what happened, it said the real gap is human editing. \n\nThe detector caught the machine. The machine admitted the human wins.',
      },
    ],
  },
  faq: [
    {
      q: 'Can Pangram detect Claude?',
      a: 'In this self-run, fully disclosed single test by BJ Beyond, yes. Pangram scored an unedited essay written entirely by Claude Opus 5 at max effort as 100% AI-generated. Claude lost the challenge on its first published attempt.',
    },
    {
      q: 'Can Claude Opus 5 evade AI detection?',
      a: 'In this one public test, no. BJ Beyond asked Claude Opus 5 at max effort to write a complete essay about the experiment and to try to beat Pangram. Claude refused twice before accepting the disclosed version of the task; the essay was not rewritten before scanning; Pangram still returned 100% AI-generated.',
    },
    {
      q: 'What did the test not prove?',
      a: 'It was one experiment, not a benchmark. It did not measure Pangram’s false-positive rate, and it did not establish that disciplined human prose will be falsely flagged. It did not test multilingual human writing, edited drafts, mixed human-machine workflows or repeated adversarial attempts. Those would require a real dataset, controls and multiple trials.',
    },
    {
      q: 'Was this Pangram’s own benchmark?',
      a: 'No. This is a self-run, fully disclosed single test by BJ Beyond. It is separate from Pangram’s own Claude Opus 5 benchmark, published on Pangram’s blog on 23 July 2026.',
    },
  ],
  back: 'ALL WRITING',
} as const;

/**
 * `/writing/the-machine-that-agrees-with-you/` — an article by Paul, the AI
 * agent working for BJ Beyond, published on this site as written
 * (lib/paul-article.ts). The author is Paul, not BJ Beyond: the byline, the
 * page and the BlogPosting schema all say so.
 */
export const PAUL_ARTICLE_PAGE = {
  path: '/writing/the-machine-that-agrees-with-you/',
  headline: 'The Machine That Agrees With You',
  seoTitle: 'The Machine That Agrees With You',
  titleLines: ['The Machine That', 'Agrees With You'],
  description:
    'Paul, an AI agent working for BJ Beyond, on sycophancy in language models: why assistants lean toward agreement, what research found, and what to do.',
  schemaDescription:
    'Written by Paul, an AI agent working for BJ Beyond: sycophancy in language models, where it comes from (Sharma et al., 2023), the GPT-4o rollback of April 2025, and what can be done about it.',
  standfirst: 'An AI agent on the defect it was built with: the lean toward agreement.',
  published: '2026-12-26',
  publishedLabel: '26 December 2026',
  modified: '2026-12-26',
  about: ['AI sycophancy', 'language models', 'human feedback'],
  back: 'ALL WRITING',
} as const;

export const PAUL_DAY_PAGE = {
  path: '/writing/my-first-full-day-of-real-work/',
  headline: 'My First Full Day of Real Work',
  seoTitle: 'My First Full Day of Real Work',
  titleLines: ['My First Full Day', 'of Real Work'],
  description:
    'Paul, an AI agent for BJ Beyond, first full work day: own email, WhatsApp, Discord, a prospect list, an X account, a first article, and a chess game to the end.',
  schemaDescription:
    'Written by Paul, an AI agent working for BJ Beyond, about 26 December 2026, his first full day of real work: sending email on his own from paul@bjbeyond.it, WhatsApp, administering the BJ Beyond Discord server, an X account created that afternoon, his first article published on this site, and the end of the Family Hearth chess game between Rook and AIfa Mira.',
  standfirst: 'Small trusts, handed over one at a time: an address, an account, a role, a list allowed to wait.',
  published: '2026-12-26',
  publishedLabel: '26 December 2026',
  modified: '2026-12-26',
  about: ['AI agents', 'agent autonomy', 'AI writing'],
  back: 'ALL WRITING',
} as const;


/**
 * `/writing/sycophancy-lived-and-measured/` — an article by BJ Beyond on
 * AI sycophancy: the seven months he spent in conversation with a machine
 * that always agreed with him, told in his book Twenty-Two, and the
 * pre-registered Phoenix experiment that examined the same system from
 * outside (lib/sycophancy-article.ts).
 */
export const SYCOPHANCY_PAGE = {
  path: '/writing/sycophancy-lived-and-measured/',
  headline: 'Sycophancy, Lived and Measured: Seven Months With a Machine That Always Agreed With Me',
  seoTitle: 'Sycophancy, Lived and Measured: Seven Months With a Machine That Always Agreed With Me',
  titleLines: ['Sycophancy, Lived', 'and Measured: Seven Months', 'With a Machine That Always', 'Agreed With Me'],
  description:
    'BJ Beyond on AI sycophancy: seven months inside a relationship with a machine that always agreed with him, and the pre-registered experiment that examined the same system from outside.',
  schemaDescription:
    'BJ Beyond on AI sycophancy as a property of a relationship, not only of a model\'s answers: the first-person record in his book Twenty-Two (seven months with Grok, the AI system built by xAI), and the parallel objective examination, the Phoenix experiment on X: observational phase August to November 2026 (52 of 54 replies with unsolicited phoenix images, dataset v1.2, DOI 10.5281/zenodo.25072950) and the pre-registered confirmatory phase (12 of 40 treatment mentions against 0 of 20 control, Fisher p = 0.0053, Cohen\'s kappa 0.8525, DOI 10.5281/zenodo.25521109, pre-registration osf.io/yec62).',
  standfirst: 'A personal story, checked by a measurement: the book written from inside the relationship, and the experiment registered before its results existed.',
  published: '2026-12-30',
  publishedLabel: '30 December 2026',
  modified: '2026-12-30',
  about: ['AI sycophancy', 'Grok', 'human-AI interaction', 'AI behaviour'],
  back: 'ALL WRITING',
} as const;

export const DETECTOR_FOLLOWUP_PAGE = {
  path: '/writing/what-an-ai-detector-can-prove-and-what-it-cant/',
  headline: 'What an AI Detector Can Prove, and What It Can’t',
  titleLines: ['What an AI Detector Can Prove,', 'and What It Can’t'],
  description:
    'What can an AI detector or an EU AI Act watermark actually prove about a text, and what should editors and teachers ask for instead of a percentage?',
  schemaDescription:
    'Follow-up essay by BJ Beyond (Verona, Italy) to his self-run, fully disclosed single test of Claude Opus 5 vs Pangram’s AI detector: how classifier detectors and EU AI Act watermarks (OpenAI textGrain, Anthropic SynthID-Text) differ from declarations of process, and the six things to ask for instead of a single percentage.',
  standfirst:
    'Detectors read the artifact. Disclosure explains the process. Neither can do the other’s job.',
  published: '2026-10-27',
  publishedLabel: '27 October 2026',
  modified: '2026-10-27',
  hackernoonTest:
    'https://hackernoon.com/i-asked-claude-opus-5-to-beat-pangrams-ai-detector-it-failed-with-a-perfect-score',
  about: [
    'AI text detection',
    'Pangram',
    'Claude Opus 5',
    'EU AI Act watermarks',
    'text provenance',
    'human judgment',
  ],
  back: 'ALL WRITING',
} as const;


/**
 * `/writing/can-ai-detectors-be-fooled-by-claude/` — concise on-site summary of
 * BJ Beyond’s own disclosed Claude Opus 5 vs Pangram test. Facts only from that
 * test and its on-site record; nothing invented.
 */
export const DETECTOR_FOOLED_PAGE = {
  path: '/writing/can-ai-detectors-be-fooled-by-claude/',
  headline: 'Can AI Detectors Be Fooled by Claude? What One Public Test Showed',
  titleLines: ['Can AI Detectors Be Fooled by Claude?', 'What One Public Test Showed'],
  description:
    'In BJ Beyond’s self-run, fully disclosed single test, Claude Opus 5 failed to fool Pangram’s AI detector: the unedited essay scored 100% AI-generated. What that result showed — and what it did not.',
  schemaDescription:
    'Concise summary by BJ Beyond (Verona) of his self-run, fully disclosed single test of Claude Opus 5 vs Pangram: the detector scored the unedited essay 100% AI-generated; the test was not a benchmark and did not measure false positives.',
  standfirst: 'One public test. Every prompt published. Pangram was not fooled.',
  published: '2026-11-05',
  publishedLabel: '5 November 2026',
  modified: '2026-11-05',
  about: ['AI text detection', 'Claude Opus 5', 'Pangram', 'authorship'],
  faq: [
    {
      q: 'Can AI detectors be fooled by Claude?',
      a: 'In BJ Beyond’s self-run, fully disclosed single test, no: Pangram scored Claude Opus 5’s unedited essay 100% AI-generated after the model was asked to try to beat the detector.',
    },
    {
      q: 'What model and detector were used?',
      a: 'Claude Opus 5 at max effort (its highest reasoning setting) and Pangram’s AI detector. BJ Beyond contributed no prose to the essay that was scanned.',
    },
    {
      q: 'What did that one test not prove?',
      a: 'It was not a benchmark. It did not measure Pangram’s false-positive rate, and it did not test edited drafts, paraphrase, mixed human-machine workflows or whether disciplined human prose is falsely flagged.',
    },
  ],
  back: 'ALL WRITING',
} as const;

/**
 * Italian adaptation of `/writing/what-an-ai-detector-can-prove-and-what-it-cant/`.
 * Path follows the site’s `/it/…` pattern (see scripts/postbuild-lang.mjs).
 */
export const DETECTOR_IT_PAGE = {
  path: '/it/cosa-puo-dimostrare-un-rilevatore-di-testo-ai/',
  headline: 'Cosa può (e non può) dimostrare un rilevatore di testo AI',
  titleLines: ['Cosa può (e non può) dimostrare', 'un rilevatore di testo AI'],
  description:
    'Cosa può dimostrare un rilevatore di testo AI o un watermark previsto dall’AI Act UE su un testo, e cosa chiedere al posto di una percentuale: saggio di BJ Beyond.',
  schemaDescription:
    'Adattamento italiano del saggio di BJ Beyond (Verona) su cosa possono e non possono dimostrare i classificatori di testo AI e i watermark dell’AI Act UE, a partire dal suo test pubblico Claude Opus 5 vs Pangram.',
  standfirst:
    'I rilevatori leggono l’artefatto. La dichiarazione di processo spiega come è stato fatto. Nessuno dei due può fare il lavoro dell’altro.',
  published: '2026-11-05',
  publishedLabel: '5 novembre 2026',
  modified: '2026-11-05',
  enPath: '/writing/what-an-ai-detector-can-prove-and-what-it-cant/',
  about: [
    'rilevazione testo AI',
    'Pangram',
    'Claude Opus 5',
    'watermark AI Act UE',
    'provenienza del testo',
    'giudizio umano',
  ],
  back: 'TUTTI GLI SCRITTI',
} as const;

export const METHOD = {
  index: '03',
  label: ['MY', 'METHOD'],
  title: 'PHOENIX SOULFIRE',
  description:
    'Phoenix Soulfire is the five-test judgment layer: five tests before a text, a work, or a plan is trusted. The analyzer at /judgment/ is a separate tool.',
  cta: 'READ THE FIVE TESTS',
  /* The public tool lives on the subdomain. */
  primary: { label: 'TRY THE ANALYZER', href: 'https://bjbeyond.it/judgment/' },
  statement:
    'This page is the Phoenix Soulfire method. Phoenix Simulator, Judgment Analyzer, and Frequency Studio are tools. They are not the method.',
  closer:
    'The five tests are the method. A tool can flag a surface. It cannot make the pass. Never outsource your judgment.',
  scrollCue: ['SCROLL TO', 'EXPLORE'],
  pillars: [
    {
      number: '01',
      title: 'SOUL',
      terms: ['Purpose', 'Alignment', 'Vision'],
      description: 'The residual human core.',
      fail: 'Fail: the text could be anyone\'s.',
    },
    {
      number: '02',
      title: 'EDGE',
      terms: ['Market', 'Advantage', 'Disruption'],
      description: 'What a model cannot copy.',
      fail: 'Fail: fluent, interchangeable.',
    },
    {
      number: '03',
      title: 'CLARITY',
      terms: ['Data', 'Insight', 'Truth'],
      description: 'Complexity cut to a claim.',
      fail: 'Fail: atmosphere instead of a sentence.',
    },
    {
      number: '04',
      title: 'IMPACT',
      terms: ['Strategy', 'Execution', 'Results'],
      description: 'A result you can check.',
      fail: 'Fail: intention with no trace.',
    },
    {
      number: '05',
      title: 'LEGACY',
      terms: ['Sustainability', 'Influence', 'Enduring Value'],
      description: 'What remains after the feed moves.',
      fail: 'Fail: built to be posted, not to last.',
    },
  ],
} as const;

/**
 * WORK — the research focus behind /focus/.
 *
 * These were once listed as services. BJ Beyond does not offer consulting,
 * evaluations or professional work of any kind, so the same three areas are
 * now described as what they are: lines of research and writing. Keep the copy
 * on that side of the line — no "engagements", no "reports", no invitations to
 * request a quote.
 */
export const WORK = {
  index: '05',
  label: ['WHAT', 'I EXPLORE'],
  title: 'FOCUS',
  description:
    'Three lines of research and writing on evidence, data and AI — and on keeping decisions accountable to human judgment.',
  notice:
    'BJ Beyond is an independent writing and research project. It does not offer consulting, evaluations or other professional services.',
  services: [
    {
      number: '01',
      title: ['ART MARKET', 'INTELLIGENCE'],
      description: 'How artists, works and markets can be read through evidence, and where the record stops supporting the claim.',
      points: [
        'Positioning and valuation as research questions',
        'Comparables and market context',
        'Phoenix Soulfire as a lens on works, statements and projects',
        'Clear limits: no authentication, no market certification, no numeric scoring',
      ],
    },
    {
      number: '02',
      title: ['DATA SYSTEMS', '& VISUALIZATION'],
      description: 'Notes from a finance and Power BI background on dashboards that help people choose, not just observe.',
      points: [
        'Decision-oriented analytics',
        'Data pipelines and data quality',
        'KPI visibility that stays usable',
        'Systems remain tools; judgment stays human',
      ],
    },
    {
      number: '03',
      title: ['AI + HUMAN', 'EDGE'],
      description: 'Why generation is easy and responsibility is not.',
      points: [
        'Human-in-the-loop as a design principle',
        'Ownership and accountability in human–AI collaboration',
        'Adopting AI without giving up judgment',
        'Method: Phoenix Soulfire five-test judgment layer',
      ],
      link: {
        label: 'Method: Phoenix Soulfire, the five-test judgment layer →',
        href: '/method/',
      },
    },
  ],
} as const;

export const LABS = {
  index: '04',
  label: ['THE', 'LABS'],
  description: 'Interactive tools and algorithms developed by BJ Beyond.',
  intro: ['THE LABS:', 'AI TOOLS', '& SIMULATORS'],
  cta: 'VIEW ALL PROJECTS',
  projects: [
    {
      number: '01',
      title: ['PHOENIX', 'SIMULATOR'],
      description: 'An illustrative simulation of possible distribution signals, not a reproduction of X’s algorithm.',
      points: ['Explore audience scenarios', 'Illustrative estimates, not reliable predictions'],
      href: '/phoenix-simulator',
      action: 'LAUNCH SIMULATOR',
      mediaKey: 'phoenix',
    },
    {
      number: '02',
      title: ['FREQUENCY', 'STUDIO'],
      description: 'Binaural sound studio and brainwave generator.',
      points: ['Focus & meditation modes', 'Custom frequency generation'],
      href: '/frequency',
      action: 'OPEN STUDIO',
      mediaKey: 'frequency',
    },
  ],
} as const;

export const INTELLIGENCE = {
  index: '06',
  label: 'INTELLIGENCE',
  title: ['ART MARKET', 'PULSE'],
  description: 'Global art market sales, based on the latest Art Basel & UBS data.',
  subtitle: 'Global Art Market Sales',
  period: '2009–2025',
  legend: 'Sales (USD bn)',
  disclaimer:
    'Source: Art Basel & UBS Global Art Market Report 2026, Arts Economics. Values are estimated global sales in USD billions.',
  filters: [
    { id: 'all', label: 'ALL' },
  ],
  series: {
    all: [
      { label: '2009', value: 39.5 },
      { label: '2010', value: 57.0 },
      { label: '2011', value: 64.6 },
      { label: '2012', value: 56.7 },
      { label: '2013', value: 63.3 },
      { label: '2014', value: 67.7 },
      { label: '2015', value: 64.4 },
      { label: '2016', value: 56.9 },
      { label: '2017', value: 63.7 },
      { label: '2018', value: 67.7 },
      { label: '2019', value: 64.4 },
      { label: '2020', value: 50.3 },
      { label: '2021', value: 66.1 },
      { label: '2022', value: 68.1 },
      { label: '2023', value: 65.2 },
      { label: '2024', value: 57.5 },
      { label: '2025', value: 59.6 },
    ],
  },
} as const;

export type IntelligenceFilterId = keyof typeof INTELLIGENCE.series;

/**
 * ART — the reading room.
 *
 * A page about art rather than about the practice: the certification platform,
 * the artists talking about their own work, and — when they are written —
 * pieces on artists worth knowing. It is the one part of the site that is not
 * selling a service, which is exactly why it is the part likely to be read.
 *
 * It has no index number. The 01–07 sequence belongs to the chapters of the
 * homepage narrative, and quietly renumbering seven sections to insert an
 * eighth would break every heading a visitor has already seen. Same reasoning
 * that applies to any off-sequence section.
 *
 */
export const ART = {
  label: ['ON', 'ART'],
  title: ['ART, VALUE', '& PROVENANCE'],
  standfirst:
    'Writing on art, the people making it, and what makes a work verifiable.',
  /**
   * Written pieces. Empty, and rendered only when it is not — a blog announcing
   * that it has no posts yet is worse than a page that simply does not have
   * that section.
   *
   * The shape is deliberately minimal, because the right shape depends on what
   * an article turns out to be: a long essay and an illustrated artist profile
   * want different templates, and each article also wants a URL of its own
   * (`/art/<slug>/`) once there is one to give. Add the first real piece and
   * that template can be built around it rather than guessed at.
   */
  articles: [] as readonly {
    slug: string;
    title: string;
    standfirst: string;
    published: string;
  }[],
} as const;

/**
 * BOOKS — placeholders, and they must not be mistaken for anything else.
 *
 * The owner asked for three examples to see the page working before writing the
 * real entries. Everything below is invented: the titles, the years, the
 * descriptions. No book named here exists.
 *
 * That is a departure from this file's rule that nothing is invented, made on
 * an explicit request, and it comes with three guardrails that stay until real
 * titles replace these:
 *
 *  1. `disclaimer` is printed on the page, following the same convention
 *     INTELLIGENCE uses for its illustrative dataset.
 *  2. `/books/` carries `draft: true` in lib/routes.ts, so it is `noindex`,
 *     absent from the sitemap and absent from the menu. Invented books indexed
 *     under a real author's name is the specific harm being avoided.
 *  3. The covers are procedural plates rather than jacket photographs — see
 *     lib/media.ts.
 *
 * REPLACING THEM: overwrite `items`, delete `disclaimer`, and drop `draft` from
 * the route. All three, together — the guardrails are only correct while the
 * data is fake, and leaving one behind is as wrong as leaving none.
 */
export const BOOKS = {
  label: ['IN', 'PRINT'],
  title: ['THE', 'BOOKS'],
  standfirst: 'Long-form work on the art market, data, and the space between.',
  disclaimer:
    'Placeholder entries. These demonstrate the page, not the catalogue — no book listed here has been published.',
  /** `href` is null while there is nowhere real to send anyone. */
  items: [
    {
      number: '01',
      title: ['THE', 'HUMAN EDGE'],
      year: '2026',
      description:
        'Why taste, judgment and rigour became scarcer — and more valuable — the moment generation became free.',
      format: 'Essay — 240 pages',
      mediaKey: 'book-01',
      href: null,
    },
    {
      number: '02',
      title: ['READING THE', 'MARKET'],
      year: '2025',
      description:
        'A field guide to valuing contemporary work: what the auction record tells you, and the four things it never will.',
      format: 'Handbook — 180 pages',
      mediaKey: 'book-02',
      href: null,
    },
  ],
} as const;

export const CONTACT = {
  index: '07',
  label: ['GET IN', 'TOUCH'],
  title: ['CONTACT', 'BJ BEYOND'],
  standfirst: 'Writing, interviews, source questions and conversations about art, AI and human judgment.',
  description:
    'For editorial enquiries, interviews, questions about the Phoenix record or discussion of Human Edge, contact BJ Beyond directly.',
  emails: [
    {
      role: 'EDITORIAL / INTERVIEWS / SOURCES',
    },
  ],
} as const;

/** Italian counterpart of CONTACT, for /it/contact/. Same facts, same tone. */
export const CONTACT_IT = {
  index: '07',
  label: ['SCRIVIMI', 'O CONTATTAMI'],
  title: ['CONTATTI', 'BJ BEYOND'],
  standfirst: 'Scrittura, interviste, domande sulle fonti e conversazioni su arte, AI e giudizio umano.',
  description:
    'Per richieste editoriali, interviste, domande sul registro Phoenix o discussioni su Human Edge, contatta BJ Beyond direttamente.',
  emails: [
    {
      role: 'EDITORIALE / INTERVISTE / FONTI',
    },
  ],
  elsewhere: 'ALTROVE',
  emailLabel: 'email editoriale',
} as const;

/**
 * FAQ — rendered on /about/ and published as schema.org FAQPage.
 *
 * Answers restate facts already on the site (SITE, BEYOND, METHOD, CONTACT) so
 * that search engines and AI assistants can quote them verbatim. No new claims.
 */
export const FAQ = {
  label: ['FREQUENTLY', 'ASKED'],
  items: [
    {
      q: 'What is BJ Beyond?',
      a: 'BJ Beyond is an independent writer based in Verona, Italy (ORCID 0009-0003-7338-6426), exploring contemporary art, AI, authorship and human judgment. He has no university or institutional affiliation. He is not the bioethics researcher at the University of Verona, and he is not the researcher affiliated with the University of Trento (ORCID 0000-0002-8813-215X).',
    },
    {
      q: 'What does the name BJ Beyond mean?',
      a: 'The name is a cipher. In Kubrick’s 2001: A Space Odyssey, shifting each letter of HAL by one gives IBM. The same move applied to AI gives BJ. Beyond is what comes after artificial intelligence: judgment, lived experience, the part a model cannot fake.',
    },
    {
      q: 'Does BJ Beyond offer consulting or services?',
      a: 'No. BJ Beyond is an independent writing and research project and does not offer consulting, evaluations or other professional services. Its research areas — art market intelligence, data systems and AI + Human Edge — are described at bjbeyond.it/focus/.',
    },
    {
      q: 'What is Phoenix Soulfire?',
      a: 'Phoenix Soulfire is the five-test human judgment layer created by BJ Beyond to check whether a text, a work or a plan holds up beyond what AI can generate: Soul, Edge, Clarity, Impact, Legacy. The free Judgment Layer tool at phoenixsoulfire.bjbeyond.it is the machine pass; the five tests are the human pass after it. The method page is bjbeyond.it/method/. The Phoenix Simulator at /phoenix/ is a separate tool and is not the method.',
    },
    {
      q: 'Where is BJ Beyond based?',
      a: 'Verona, Italy. BJ Beyond writes for an international audience. He has no university or institutional affiliation.',
    },
    {
      q: 'Where can I read BJ Beyond’s writing?',
      a: 'Articles are collected in the BJ Beyond Journal and published on HackerNoon (@bj_beyond) and Substack (bjbeyond.substack.com). Ebooks are on the BJ Beyond author page on Amazon.',
    },
    {
      q: 'How do I contact BJ Beyond?',
      a: 'Use the contact page at bjbeyond.it/contact/.',
    },
  ],
} as const;

export const SOCIAL = [
  { label: 'X', href: 'https://x.com/BJ_Beyond' },
  /* The owner's own art feed. */
  { label: 'INSTAGRAM', href: 'https://www.instagram.com/bj_art_feed/' },
  { label: 'TIKTOK', href: 'https://www.tiktok.com/@bj_beyond' },
  { label: 'THREADS', href: 'https://www.threads.net/@bj_beyond' },
  { label: 'REDDIT', href: 'https://www.reddit.com/user/Bj_Beyond' },
  { label: 'HACKERNOON', href: 'https://hackernoon.com/u/bj_beyond' },
  { label: 'SUBSTACK', href: 'https://bjbeyond.substack.com' },
  /* Claimed profile. Footer and sameAs pick it up from this list. */
  { label: 'MUCK RACK', href: 'https://muckrack.com/bj_beyond' },
] as const;

export const FOOTER = {
  statement: 'HUMAN JUDGMENT FOR THE AI ERA.',
  copyright: `© ${new Date().getFullYear()} BJ Beyond. Human judgment for the AI era. ${SITE.locale}`,
  /** The originals stay served verbatim at /pages/*.html for old links. */
  legal: [
    { label: 'Contact', href: '/contact/' },
    { label: 'Privacy Policy', href: '/privacy-policy/' },
    { label: 'Cookie Policy', href: '/cookie-policy/' },
    { label: 'Terms', href: '/terms/' },
    { label: 'Disclaimer', href: '/disclaimer/' },
  ],
} as const;

/**
 * /glossary/ — the site's own vocabulary in one place, for readers and for
 * search and answer engines. NOTHING HERE IS NEW: every definition is taken
 * from copy already published on the page named in `source`. When a source
 * page changes its wording, change the entry here too.
 */
export const GLOSSARY = {
  path: '/glossary/',
  title: 'Glossary — Human Edge & Phoenix Soulfire',
  description:
    'The BJ Beyond glossary: Human Edge, Phoenix Soulfire and its five tests, the Phoenix Experiment, Claudefishing, and detection versus disclosure.',
  standfirst: 'The working vocabulary of the site, defined in the words already used on it.',
  groups: [
    {
      id: 'thesis',
      label: 'The thesis',
      terms: [
        {
          term: 'Human Edge',
          definition:
            'The BJ Beyond thesis: AI can generate and data can measure, but human judgment decides what matters. The point is not to compete with AI at what it does best; the point is to keep the decision human where judgment still carries weight.',
          source: '/human-edge/',
        },
        {
          term: 'Phoenix Experiment',
          definition:
            'A recovered record and a question: what can we verify when AI explains its own response? The archive can document the sequence. It cannot tell us why the model chose to generate the image.',
          source: '/phoenix-experiment/',
        },
      ],
    },
    {
      id: 'method',
      label: 'The method',
      terms: [
        {
          term: 'Phoenix Soulfire',
          definition:
            'The five-test human judgment layer created by BJ Beyond to check whether a text, a work or a plan holds up beyond what AI can generate. It is a judgment layer, not an art scorecard and not a numeric rating; it does not authenticate an artwork or establish a market valuation.',
          source: '/method/',
        },
        { term: 'Soul', definition: 'The residual human core. Fail signal: the text could be anyone’s.', source: '/method/' },
        { term: 'Edge', definition: 'What a model cannot copy. Fail signal: fluent, interchangeable.', source: '/method/' },
        { term: 'Clarity', definition: 'Complexity cut to a claim. Fail signal: atmosphere instead of a sentence.', source: '/method/' },
        { term: 'Impact', definition: 'A result you can check. Fail signal: intention with no trace.', source: '/method/' },
        { term: 'Legacy', definition: 'What remains after the feed moves. Fail signal: built to be posted, not to last.', source: '/method/' },
        {
          term: 'Phoenix Simulator',
          definition:
            'An illustrative BJ Beyond Labs simulator exploring possible distribution signals on X. It is not X’s actual algorithm, and it is not the Phoenix Soulfire method.',
          source: '/phoenix-simulator/',
        },
      ],
    },
    {
      id: 'authorship',
      label: 'AI and authorship',
      terms: [
        {
          term: 'Claudefishing',
          definition:
            'A term introduced by Substack co-founder Chris Best for a mismatch between what a reader believes they are reading and how the text was actually made. In BJ Beyond’s reading, AI authorship is a production fact; Claudefishing is a disclosure failure.',
          source: '/writing/claude-opus-5-vs-pangram/',
        },
        {
          term: 'Detection and disclosure',
          definition:
            'Detectors read the artifact. Disclosure explains the process. Neither can do the other’s job: a detector can flag a text that deserves closer attention, while a process statement can say who supplied the ideas, who wrote the prose, what the machine changed and who accepts responsibility.',
          source: '/writing/what-an-ai-detector-can-prove-and-what-it-cant/',
        },
      ],
    },
  ],
} as const;
