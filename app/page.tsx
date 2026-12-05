import type { Metadata } from 'next';
import './home-v2.css';
import { HomeMotion } from './HomeMotion';
import { IntroProvider } from '@/components/chrome/Intro';
import { Navigation } from '@/components/chrome/Navigation';
import { Footer } from '@/components/sections/Footer';
import { SiteSchema } from '@/components/chrome/SiteSchema';
import { FAQ, WRITING } from '@/lib/content';
import { metadataFor } from '@/lib/routes';
import { siteSchema } from '@/lib/schema';
import { PHOENIX, PHOENIX_FOLLOW_UP } from '@/lib/phoenix';
import { KOUNELLIS } from '@/lib/kounellis';
import { BookLaunch, book22SchemaNodes } from '@/components/sections/BookLaunch';
import { EmailLink } from '@/components/chrome/EmailLink';

const description = 'BJ Beyond is an independent writer in Verona, Italy, exploring art, AI and human judgment through the Human Edge thesis and the Phoenix Experiment.';
const title = 'BJ Beyond — Independent Writer | Art, AI & Human Judgment';
const baseMetadata = metadataFor('/');
export const metadata: Metadata = {
  ...baseMetadata, title: { absolute: title }, description,
  keywords: ['BJ Beyond', 'Human Edge', 'Phoenix Experiment', 'human judgment', 'authorship', 'contemporary art', 'artificial intelligence', 'art market intelligence', 'artist positioning and provenance', 'data systems', 'AI sycophancy and Human Edge', 'Verona', 'Italy'],
  openGraph: { ...baseMetadata.openGraph, title, description },
  twitter: { ...baseMetadata.twitter, title, description },
};
const KNOWS_ABOUT = ['Human Edge', 'human judgment', 'authorship', 'contemporary art', 'Phoenix Experiment', 'Phoenix Soulfire', 'AI text detection', 'artificial intelligence', 'art market intelligence', 'artist positioning and provenance', 'data systems', 'AI sycophancy and Human Edge'];
const articles = [...WRITING.articles].sort((a, b) => b.published.localeCompare(a.published));
/**
 * The homepage FAQ, visible on the page AND as FAQPage markup. Answer engines
 * (Google AI Overviews, ChatGPT search, Perplexity) quote short, self-contained
 * answers; these are the ones already published in lib/content.ts, nothing new.
 */
const HOME_FAQ_QUESTIONS = ['What is BJ Beyond?', 'What does the name BJ Beyond mean?', 'What is Phoenix Soulfire?', 'Does BJ Beyond offer consulting or services?', 'Where can I read BJ Beyond’s writing?'];
const homeFaq = FAQ.items.filter((item) => HOME_FAQ_QUESTIONS.includes(item.q));
const schema = siteSchema();
const SITE_URL = 'https://bjbeyond.it/';
const PERSON_ID = `${SITE_URL}#person`;
const homeSchema = { ...schema, '@graph': [
  ...schema['@graph'].map(node => {
    if (node['@type'] === 'Person') return { ...node, jobTitle: 'Independent writer', description, knowsAbout: KNOWS_ABOUT, sameAs: [...new Set([...(node.sameAs ?? []), 'https://muckrack.com/bj_beyond'])] };
    if (node['@type'] === 'WebSite') return { ...node, description };
    return { ...node, '@type': 'Organization', description, knowsAbout: KNOWS_ABOUT };
  }),
  /* The page itself: what it is about, and the writing it lists. Each article —
     including the ones hosted on HackerNoon — is attributed to the same Person
     @id, so the authority of those pages accrues to the BJ Beyond entity. */
  {
    '@type': ['WebPage', 'ProfilePage'],
    '@id': `${SITE_URL}#webpage`,
    url: SITE_URL,
    name: title,
    description,
    inLanguage: 'en',
    isPartOf: { '@id': `${SITE_URL}#website` },
    about: { '@id': PERSON_ID },
    mainEntity: { '@id': PERSON_ID },
    primaryImageOfPage: `${SITE_URL}opengraph-image.jpg`,
    hasPart: { '@id': `${SITE_URL}#writing` },
  },
  {
    '@type': 'ItemList',
    '@id': `${SITE_URL}#writing`,
    name: 'Selected writing by BJ Beyond',
    itemListElement: articles.map((article, index) => {
      const internal = 'page' in article && article.href.startsWith('https://bjbeyond.it');
      return {
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Article',
          headline: article.title,
          url: internal ? new URL(article.page as string, SITE_URL).toString() : article.href,
          datePublished: article.published,
          author: { '@id': PERSON_ID },
          ...(internal ? {} : { publisher: { '@type': 'Organization', name: 'HackerNoon', url: 'https://hackernoon.com/' } }),
        },
      };
    }),
  },
  {
    '@type': 'FAQPage',
    '@id': `${SITE_URL}#faq`,
    isPartOf: { '@id': `${SITE_URL}#webpage` },
    mainEntity: homeFaq.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
  },
  ...book22SchemaNodes(PERSON_ID),
] };
const quote = 'The biggest lie of the AI era? Believing that anyone who knows how to hit ‘enter’ will become an author, a designer, or a thinker.';
const tests = ['Soul', 'Edge', 'Clarity', 'Impact', 'Legacy'];
const inquiries = [
  { n: '01', title: 'Human Edge', text: 'Judgment, authorship and responsibility when machines generate the answers.', words: 'THINKING / AI / AUTHORSHIP', href: '/human-edge/' },
  { n: '02', title: 'Phoenix', text: 'A recovered record and a question: what can we verify when AI explains its own response?', words: 'EXPERIMENT / GROK / EVIDENCE', href: '/phoenix-experiment/' },
  { n: '03', title: 'Art & Meaning', text: 'Contemporary art, provenance and the human decisions behind cultural value.', words: 'ART / PROVENANCE / VALUE', href: '/art/' },
];
const renderArticle = (article: (typeof articles)[number]) => { const isInternal = 'page' in article && article.href.startsWith('https://bjbeyond.it'); const href = isInternal ? article.page : article.href; return <a key={article.slug} href={href} target={isInternal ? undefined : "_blank"} rel={isInternal ? undefined : "noopener noreferrer"} className="edge-article"><div className="edge-article-body"><p className="edge-label">{article.topics[0]} <time dateTime={article.published}>{article.published.split("-").reverse().join(".")}</time></p><h3>{article.title}</h3><p>{article.standfirst}</p><span className="edge-article-link">{isInternal ? 'Read the essay' : 'Read the story'} <Arrow diagonal={!isInternal} /></span></div></a>; };
function Arrow({ diagonal = false }: { diagonal?: boolean }) { return <span aria-hidden="true" className="edge-arrow">{diagonal ? '↗' : '→'}</span>; }
export default function HomePage() {
  return <IntroProvider curtain={false}><SiteSchema data={homeSchema} /><HomeMotion /><Navigation /><main id="main" className="edge-home">
    <section className="edge-hero" aria-labelledby="hero-title">
      <img className="edge-hero-image" src="/media/hero-1920.webp" srcSet="/media/hero-768.webp 768w, /media/hero-1280.webp 1280w, /media/hero-1920.webp 1920w, /media/hero-2560.webp 2560w" sizes="100vw" width="3808" height="2144" alt="" fetchPriority="high" />
      <div className="edge-hero-shade" />
      <div className="edge-wrap edge-hero-content">
        {/* The entity line is part of the h1, so the page's main heading says who
            and what (BJ Beyond, writer on art, AI and human judgment) rather than
            only the slogan. Visually it is still the small label above it. */}
        <h1 id="hero-title"><span className="edge-label edge-hero-label edge-hero-kicker"><span className="edge-dot" aria-hidden="true" /> BJ BEYOND / INDEPENDENT WRITER ON ART, AI &amp; HUMAN JUDGMENT</span><span className="edge-hero-slogan">One step beyond.<br /><em>Always human.</em></span></h1>
        <div className="edge-hero-bottom"><div><p className="edge-hero-description">Art, AI and authorship.<br />Essays and experiments on<br /><strong>human judgment.</strong></p><a href="/writing/" className="edge-button">Explore the writing <Arrow diagonal /></a><p className="edge-hero-book"><a href="#book-22" className="edge-text-link">New book: Ventidue — out December 12, 2026 <span aria-hidden="true">↓</span></a></p></div><a href="#thesis" className="edge-scroll"><span>THE HUMAN EDGE</span><span aria-hidden="true">↓</span></a></div>
      </div>
      <div className="edge-hero-caption edge-label"><span>BJ BEYOND — VERONA, ITALY</span><span>ART × AI × HUMAN JUDGMENT</span></div>
    </section>
    <div className="edge-wrap edge-book-22"><BookLaunch /></div>
    <section id="thesis" className="edge-thesis edge-wrap">
      <p className="edge-label">01 / THE HUMAN EDGE</p>
      <div className="edge-thesis-grid"><h2>Machines generate.<br />People <em>give meaning.</em></h2><div className="edge-thesis-copy"><p>AI can generate. Data can measure. Judgment decides what matters.</p><p><strong>BJ Beyond is an independent writer based in Verona, Italy</strong>, author of the Human Edge thesis, the Phoenix Experiment case study and the Phoenix Soulfire judgment framework. I explore how AI changes the way we think, create and assign value—and what it means to remain responsible for our own judgments.</p><p>Alongside my independent writing, I research <a href="/art/" className="edge-text-link">art market intelligence</a>, artist positioning, data systems and <a href="/focus/" className="edge-text-link">AI + Human Edge</a>.</p><div className="edge-thesis-links"><a href="/human-edge/" className="edge-text-link">Read the Human Edge thesis <Arrow /></a><a href="/about/" className="edge-text-link">Meet BJ Beyond <Arrow /></a><a href="/focus/" className="edge-text-link">Research focus <Arrow /></a></div></div></div>
      <div className="edge-disciplines"><span>Contemporary art & authorship</span><span>Public experiments</span><span>AI & human judgment</span></div>
    </section>
    <section className="edge-manifesto" aria-labelledby="manifesto-label"><div className="edge-wrap edge-manifesto-inner"><p id="manifesto-label" className="edge-label">THE MANIFESTO</p><span className="edge-quote-symbol" aria-hidden="true">“</span><blockquote>{quote}</blockquote><div className="edge-manifesto-sign"><span className="edge-label">BJ BEYOND</span><span className="edge-label">THE HUMAN EDGE, IN ONE SENTENCE.</span></div></div></section>
    <section id="selected" className="edge-selected edge-wrap">
      <div className="edge-section-heading"><div><p className="edge-label">02 / SELECTED WORK</p><h2>Ideas, <em>put to the test.</em></h2></div><a href="/labs/" className="edge-text-link">All experiments <Arrow diagonal /></a></div>
      <article id="phoenix" className="edge-phoenix"><div className="edge-phoenix-art"><img src="/media/labs/phoenix-1280.webp" srcSet="/media/labs/phoenix-768.webp 768w, /media/labs/phoenix-1280.webp 1280w, /media/labs/phoenix-1920.webp 1920w" sizes="(max-width: 760px) 100vw, 60vw" width="1280" height="720" alt="Phoenix with metallic wings and orange embers" loading="lazy" /><span className="edge-label edge-image-label">PHOENIX / HUMAN–AI EXPERIMENT</span></div><div className="edge-phoenix-copy"><p className="edge-label">FEATURED CASE STUDY</p><h3>The Phoenix<br /><em>Experiment.</em></h3><p>A text-only reply in an existing thread. Phoenix images across later exchanges. A recovered archive that lets us revisit what happened.</p><p>{PHOENIX.caveat}</p><p className="edge-label">{PHOENIX.status}</p><p className="edge-label">FOLLOW-UP: {PHOENIX_FOLLOW_UP.status}</p><p><a href="/22/" className="edge-text-link">The part that never went on HackerNoon is the book. <Arrow /></a></p><div className="edge-phoenix-links"><a href="/phoenix-experiment/" className="edge-text-link">Explore the Evidence Room <Arrow /></a><a href={PHOENIX.article} target="_blank" rel="noopener noreferrer" className="edge-text-link">Read the article on HackerNoon <Arrow diagonal /></a><a href={PHOENIX_FOLLOW_UP.article} target="_blank" rel="noopener noreferrer" className="edge-text-link">Read the follow-up on HackerNoon <Arrow diagonal /></a></div><div className="edge-tags"><span>RECOVERED ARCHIVE</span><span>HUMAN JUDGMENT</span></div></div></article>
      <div className="edge-projects"><a href="/method/" className="edge-project"><div className="edge-project-image"><img src="/media/terrace-1024.webp" alt="Mist over still water from a terrace" width="1024" height="520" loading="lazy" /><span className="edge-project-index">01 / THE METHOD</span><span className="edge-project-arrow"><Arrow diagonal /></span></div><div className="edge-project-body"><h3>Phoenix Soulfire</h3><p>A judgment framework: five tests for evaluating ideas.</p><div className="edge-tests">{tests.map(test => <span key={test}>{test}</span>)}</div></div></a>
      <a href="/phoenix/" className="edge-project"><div className="edge-project-image edge-signal" aria-hidden="true"><div className="edge-signal-grid" /><div className="edge-signal-ring ring-one" /><div className="edge-signal-ring ring-two" /><div className="edge-signal-ring ring-three" /><span className="edge-signal-core">PHX<span>RANKING SIMULATOR</span></span><span className="edge-project-index">02 / THE SYSTEM</span><span className="edge-project-arrow"><Arrow diagonal /></span></div><div className="edge-project-body"><h3>Phoenix Simulator</h3><p>An illustrative simulator exploring possible distribution signals, not X’s actual algorithm.</p><span className="edge-label">OPEN THE INTERACTIVE LAB <Arrow /></span></div></a>
      <a href="/test/" className="edge-project" style={{ gridColumn: '1 / -1' }}><div className="edge-project-body"><span className="edge-label">03 / THE TEST</span><h3>Does your AI always agree with you?</h3><p>Nine trap prompts to paste into your own AI assistant, and an Agreement Index from 0 to 100. A playful self-assessment, not a scientific measure. Your answers never leave the page.</p><span className="edge-label">TAKE THE TEST <Arrow /></span></div></a></div>
    </section>
    <section id="art" className="edge-art"><div className="edge-art-image"><img src="/media/nocturne-1600.webp" alt="Still water at night beneath the building" width="1600" height="812" loading="lazy" /></div><div className="edge-wrap edge-art-content"><p className="edge-label">03 / ART, VALUE & PROVENANCE</p><h2>Images are infinite.<br /><em>Meaning is not.</em></h2><p>Authorship. Provenance. The human story behind value.<br />What makes a work worth remembering when images are everywhere?</p><a href="/art/" className="edge-button">Explore art & provenance <Arrow diagonal /></a></div></section>
    <section id="writing" className="edge-writing edge-wrap"><div className="edge-section-heading"><div><p className="edge-label">04 / SELECTED WRITING</p><h2>Curiosity. <em>On the record.</em></h2></div><div className="edge-heading-links"><a href="/writing/" className="edge-text-link">All writing <Arrow /></a><a href="/guides/" className="edge-text-link">Guides: when your AI always agrees <Arrow /></a><a href="/writing/what-an-ai-detector-can-prove-and-what-it-cant/" className="edge-text-link">What an AI detector can prove <Arrow /></a><a href="/writing/claude-opus-5-vs-pangram/" className="edge-text-link">Claude Opus 5 vs Pangram: my public test <Arrow /></a><a href={WRITING.profile} target="_blank" rel="noopener noreferrer" className="edge-text-link">HackerNoon <Arrow diagonal /></a><a href="https://muckrack.com/bj_beyond" target="_blank" rel="noopener noreferrer" className="edge-text-link">Muck Rack portfolio <Arrow diagonal /></a></div></div>
      <div className="edge-articles">
        <p className="edge-label mt-10 mb-5">AI &amp; TECHNOLOGY / HACKERNOON</p>
        {articles.map(renderArticle)}
      </div>
      <div className="edge-articles mt-14" aria-labelledby="tamago-home-heading">
        <div className="mb-8">
          <p className="edge-label">ART &amp; CULTURE / TAMAGO-ZINE</p>
          <h3 id="tamago-home-heading" className="mt-4 text-title text-paper">Art, authorship and cultural history</h3>
        </div>
        <article className="edge-article" aria-labelledby="kostabi-home-title">
          <div className="edge-article-body">
            <p className="edge-label">ART &amp; MUSIC · TAMAGO-ZINE <time dateTime="2026-10-18">18.10.2026</time></p>
            <h3 id="kostabi-home-title">Use Your Illusion: The Painting, the Title, and the Unverified $75,000</h3>
            <p>Mark Kostabi, Axl Rose and the Guns N’ Roses album covers: the documented story behind the disputed payment.</p>
            <a href="/art/use-your-illusion/" className="edge-article-link">Read the English translation <Arrow /></a>
          </div>
        </article>
        <article className="edge-article" aria-labelledby="kounellis-preview-title">
          <div className="edge-article-body">
            <p className="edge-label">ART &amp; HISTORY · TAMAGO-ZINE <time dateTime={KOUNELLIS.published}>14.10.2026</time></p>
            <h3 id="kounellis-preview-title">{KOUNELLIS.title}</h3>
            <p>{KOUNELLIS.standfirst}</p>
            <div className="edge-article-link flex-wrap gap-x-6 gap-y-3">
              <a href={KOUNELLIS.href} className="inline-flex min-h-11 items-center gap-3">English translation <Arrow /></a>
            </div>
          </div>
        </article>
        <a href="/art/" className="edge-text-link mt-8 inline-flex">Explore Art &amp; Culture <Arrow /></a>
      </div>
    </section>
    <section id="work" className="edge-capabilities edge-wrap"><div className="edge-section-heading"><div><p className="edge-label">05 / LINES OF INQUIRY</p><h2>Questions worth <em>pursuing.</em></h2></div><div className="edge-heading-links"><a href="/focus/" className="edge-text-link">Research focus <Arrow /></a><a href="/about/" className="edge-text-link">About BJ Beyond <Arrow diagonal /></a></div></div><div className="edge-capability-list">{inquiries.map(item=><a href={item.href} className="edge-capability" key={item.n}><span className="edge-label">{item.n}</span><h3>{item.title}</h3><div><p>{item.text}</p><span className="edge-label">{item.words}</span></div><Arrow diagonal /></a>)}</div></section>
    <section id="faq" className="edge-faq edge-wrap" aria-labelledby="faq-title"><div className="edge-section-heading"><div><p className="edge-label">06 / IN SHORT</p><h2 id="faq-title">BJ Beyond, <em>in five answers.</em></h2></div><div className="edge-heading-links"><a href="/about/" className="edge-text-link">More about BJ Beyond <Arrow /></a><a href="/glossary/" className="edge-text-link">Glossary <Arrow /></a></div></div><div className="edge-faq-list">{homeFaq.map((item) => <div className="edge-faq-item" key={item.q}><h3>{item.q}</h3><p>{item.a}</p></div>)}</div></section>
    <section id="contact" className="edge-contact"><div className="edge-wrap"><p className="edge-label"><span className="edge-dot" /> READ. QUESTION. DISCUSS.</p><div className="edge-contact-row"><h2>Read the work.<br /><em>Join the conversation.</em></h2><EmailLink className="edge-contact-button" ariaLabel="Contact BJ Beyond by email"><Arrow diagonal /></EmailLink></div><div className="edge-contact-services"><a href="/writing/">READ THE WORK <Arrow /></a><a href="/phoenix-experiment/">EXAMINE THE EVIDENCE <Arrow /></a><a href="https://x.com/Bj_Beyond">JOIN THE CONVERSATION <Arrow /></a></div><div className="edge-contact-bottom"><EmailLink /><span className="edge-label">VERONA, ITALY / OPEN TO THE WORLD</span></div></div></section>
    <section id="selected-by-bj-beyond" className="edge-wrap" aria-labelledby="myfo-title" style={{ paddingBlock: '48px' }}>
      <div style={{ border: '1px solid var(--edge-line)', borderRadius: '5px', padding: 'clamp(24px, 4vw, 40px)', background: '#181c18' }}>
        <p className="edge-label" style={{ color: 'var(--edge-accent)', marginBottom: '20px' }}>SELECTED BY BJ BEYOND</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '24px 40px' }}>
          <div>
            {/* Not a heading: a friend's studio is a side note, and an h2 here made it
                one of the page's main topics in the outline search engines read. */}
            <p id="myfo-title" style={{ marginBottom: '20px' }}><img src="/media/myfo-logo.png" alt="MYFO" width="400" height="200" loading="lazy" style={{ width: '180px', maxWidth: '100%', height: 'auto', objectFit: 'contain' }} /></p>
            <p style={{ color: 'var(--edge-muted)', fontSize: '15px' }}>Product design &amp; hardware engineering. From idea to production.</p>
            <p style={{ color: 'var(--edge-muted)', fontSize: '15px', maxWidth: '640px', marginTop: '16px' }}>MYFO brings industrial design, engineering and prototyping together to develop new physical products and improve existing ones. The same team follows each project through testing and into production.</p>
            <p style={{ fontSize: '15px', maxWidth: '640px', marginTop: '12px' }}>An approach that connects with the questions explored here: how ideas take shape through human judgment, practical decisions and real-world testing.</p>
            <p className="edge-label" style={{ color: 'var(--edge-muted)', marginTop: '16px' }}>A friend’s studio, featured independently. No collaboration, sponsorship or compensation.</p>
          </div>
          <a href="https://myfodesign.com/" target="_blank" rel="noopener noreferrer" className="edge-text-link">Explore MYFO <Arrow diagonal /></a>
        </div>
      </div>
    </section>
  </main><Footer /></IntroProvider>;
}
