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
      { '@type': 'Person', name: 'Quantum Fusion', url: PROFILE },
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
    >
      <section className="u-gutter pb-[var(--spacing-section)]">
        <Reveal className="max-w-3xl">
          <p className="u-label text-amber-400">AUTHOR PROFILE / HACKERNOON</p>
          <img src="/collab/quantum-fusion.webp" alt="Quantum Fusion’s HackerNoon profile picture" width={160} height={160} loading="lazy" className="mt-6 h-40 w-40" />
          <h2 className="mt-5 text-title font-extralight text-paper">Quantum Fusion</h2>
          <p className="u-label mt-3 text-mist-500">@hck3remmyp3ncil</p>
          <p className="mt-5 text-body font-light text-mist-200">CEO/President at Gugu Robotics · Africa</p>
          <blockquote className="mt-6 border-l border-amber-400 pl-5 text-body font-light text-mist-300">
            Crypto Trader 💹 | REALTOR | Bitcoin Capitalist 🪙 | Building Africa&apos;s Super AI Robotics Company | Gugu Robotics
          </blockquote>
          <p className="mt-3 text-meta text-mist-400">Bio as written on the HackerNoon profile.</p>
          <div className="mt-6">
            <ArrowLink href={PROFILE} external>View the profile on HackerNoon</ArrowLink>
          </div>
        </Reveal>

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
