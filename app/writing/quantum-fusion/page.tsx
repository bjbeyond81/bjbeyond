import type { Metadata } from 'next';
import { PageShell } from '@/components/chrome/PageShell';
import { Reveal } from '@/components/primitives/Reveal';
import { ArrowLink } from '@/components/primitives/ArrowLink';
import { MEDIA } from '@/lib/media';
import { absoluteUrl, metadataFor } from '@/lib/routes';
import { PERSON_ID } from '@/lib/schema';

const PATH = '/writing/quantum-fusion/';
const PROFILE = 'https://hackernoon.com/u/hck3remmyp3ncil';
const ARTICLE = {
  title: 'A 167-Year-Old Mathematical Mystery, Two Claimed Proofs, and the Role of AI',
  href: 'https://hackernoon.com/a-167-year-old-mathematical-mystery-two-claimed-proofs-and-the-role-of-ai',
  published: '2026-11-24',
  publishedLabel: '24 November 2026',
};

export const metadata: Metadata = metadataFor(PATH);

const SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${absoluteUrl(PATH)}#webpage`,
  url: absoluteUrl(PATH),
  name: 'Writing with Quantum Fusion',
  inLanguage: 'en',
  mainEntity: {
    '@type': 'BlogPosting',
    '@id': ARTICLE.href,
    url: ARTICLE.href,
    headline: ARTICLE.title,
    datePublished: ARTICLE.published,
    author: [
      { '@type': 'Person', name: 'Quantum Fusion', alternateName: ['Emmy Pencil', 'MECH Pencil', 'Emmy'], url: PROFILE, sameAs: ['https://emmypencil.one/'] },
      { '@type': 'Person', '@id': PERSON_ID, name: 'BJ Beyond', url: absoluteUrl('/') },
    ],
    publisher: { '@type': 'Organization', name: 'HackerNoon', url: 'https://hackernoon.com/' },
  },
};

export default function QuantumFusionPage() {
  return (
    <PageShell
      eyebrow="WRITING COLLABORATION / HACKERNOON"
      title={['Writing with', 'Quantum Fusion']}
      standfirst="A shared byline on HackerNoon: Quantum Fusion and BJ Beyond."
      media={MEDIA.method[4]}
      schema={SCHEMA}
      compact
    >
      <section className="u-gutter pt-12 pb-[var(--spacing-section)] sm:pt-16">
        <div className="grid grid-cols-1 gap-y-14 md:grid-cols-2 md:gap-x-10">
        <Reveal>
          <p className="u-label text-amber-400">AUTHOR PROFILE / HACKERNOON</p>
          <img src="/collab/quantum-fusion-2026.webp" alt="Portrait of Quantum Fusion" width={160} height={160} loading="lazy" className="mt-6 h-40 w-40 rounded-full" />
          <h2 className="mt-5 text-title font-extralight text-paper">Quantum Fusion</h2>
          <p className="u-label mt-3 text-mist-500">@hck3remmyp3ncil</p>
          <p className="mt-5 text-body font-light text-mist-200">Emmy Pencil · Founder &amp; CEO, Gugu Robotics</p>
          <div className="mt-6 space-y-4 border-l border-amber-400 pl-5 text-body font-light text-mist-300">
            <p>Emmy Pencil is a Nigerian-born Deep Tech Founder, robotics engineer, rocket scientist, inventor, and entrepreneur building next-generation technologies for Africa and beyond.</p>
            <p>He is the Founder &amp; CEO of Gugu Robotics, an African deep-tech company developing AI-powered robotics, autonomous systems, drones, defense technologies, aerospace systems, and sustainable energy solutions. He is also behind ventures including Nexus Mars, focused on aerospace and space technology, and Gugu Labs, an AI-powered practical education platform designed to train the next generation of Earth engineers.</p>
            <p>Emmy’s work sits at the intersection of Robotics, Artificial Intelligence, Aerospace, Defense, Energy, Blockchain, and Advanced Engineering. His projects include autonomous exploration rovers, UAV systems, AI-driven platforms, tactical robotics, and experimental energy technologies.</p>
            <p>With a strong focus on functional, affordable, and scalable engineering, Emmy is committed to proving that world-class deep technology can be designed, built, and manufactured from Africa.</p>
            <p>His vision is simple but ambitious:</p>
            <p className="text-paper">Build the technologies Africa needs today, and the technologies humanity will need tomorrow.</p>
          </div>
          <p className="mt-5 text-meta text-mist-400">Also known as: Quantum Fusion, MECH Pencil, Emmy.</p>
          <div className="mt-6 flex flex-wrap gap-6">
            <ArrowLink href="https://emmypencil.one/" external>emmypencil.one</ArrowLink>
            <ArrowLink href="https://gugurobotics.com.ng/" external>Gugu Robotics</ArrowLink>
          </div>
          <div className="mt-6">
            <ArrowLink href={PROFILE} external>View the profile on HackerNoon</ArrowLink>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="u-label text-amber-400">AUTHOR PROFILE / BJ BEYOND</p>
          <img src="/collab/bj-beyond.webp" alt="Portrait of BJ Beyond" width={160} height={160} loading="lazy" className="mt-6 h-40 w-40 rounded-full" />
          <h2 className="mt-5 text-title font-extralight text-paper">BJ Beyond</h2>
          <p className="u-label mt-3 text-mist-500">@bj_beyond</p>
          <p className="mt-5 text-body font-light text-mist-200">Independent writer · Verona, Italy</p>
          <div className="mt-6 space-y-4 border-l border-amber-400 pl-5 text-body font-light text-mist-300">
            <p>BJ Beyond is an independent writer in Verona, Italy, exploring art, AI, authorship and human judgment through essays and public experiments.</p>
            <p>His work connects contemporary art, authorship and technology. Who gives an image meaning? What makes a work worth remembering? And when a machine supplies an answer, how do we decide whether to trust it?</p>
            <p className="text-paper">One step beyond. Always human.</p>
            <p className="text-paper">“The biggest lie of the AI era? Believing that anyone who knows how to hit ‘enter’ will become an author, a designer, or a thinker.”</p>
            <p className="text-meta text-mist-400">From <a href="https://hackernoon.com/pressing-enter-doesnt-make-you-a-creator" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline underline-offset-4">Pressing Enter Doesn’t Make You a Creator</a>.</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-6">
            <ArrowLink href="/about/">About BJ Beyond</ArrowLink>
            <ArrowLink href="https://hackernoon.com/u/bj_beyond" external>View the profile on HackerNoon</ArrowLink>
          </div>
        </Reveal>
        </div>

        <Reveal className="mt-14 border-y border-rule py-10">
          <p className="u-label text-amber-400">AI & MATHEMATICS / CO-AUTHORED</p>
          <time className="u-label mt-3 block text-mist-500" dateTime={ARTICLE.published}>{ARTICLE.publishedLabel}</time>
          <img src="/collab/riemann-article.webp" alt="Blackboard covered in handwritten equations and graphs" width={1280} height={800} loading="lazy" className="mt-6 h-auto w-full max-w-4xl" />
          <h2 className="mt-5 max-w-4xl text-headline font-extralight text-paper">{ARTICLE.title}</h2>
          <p className="mt-6 max-w-3xl text-body font-light text-mist-300">
            On claimed proofs of the Riemann hypothesis and of its generalised form: one checked in the Lean proof language and associated with AI-assisted work, one written by a human alone. The article looks at what has been verified and what is still open.
          </p>
          <p className="mt-4 max-w-3xl text-meta text-mist-400">By Quantum Fusion and BJ Beyond. The claims are reported as they stood at publication.</p>
          <div className="mt-8 flex flex-wrap gap-6">
            <ArrowLink href={ARTICLE.href} external>Read the article on HackerNoon</ArrowLink>
            <ArrowLink href="/writing/">All writing</ArrowLink>
          </div>
        </Reveal>
      </section>
    </PageShell>
  );
}
