import type { Metadata } from 'next';
import Link from 'next/link';
import { PageShell } from '@/components/chrome/PageShell';
import { Reveal, RevealGroup, RevealItem } from '@/components/primitives/Reveal';
import { ArrowLink } from '@/components/primitives/ArrowLink';
import { MEDIA } from '@/lib/media';
import { WRITING } from '@/lib/content';
import { metadataFor } from '@/lib/routes';
import { siteSchema, WEBSITE_ID } from '@/lib/schema';

export const metadata: Metadata = metadataFor('/human-edge/');

const principles = [
  ['01', 'CONTEXT', 'Models can synthesize patterns. Humans still decide which context changes the meaning of the result.'],
  ['02', 'ANOMALY', 'Human judgment notices when something feels wrong before a metric or benchmark explains why.'],
  ['03', 'ACCOUNTABILITY', 'Responsibility cannot be delegated to a prompt. Someone still owns the decision and its consequences.'],
  ['04', 'TASTE', 'Generation is abundant. Selection, restraint, authorship and creative direction remain scarce.'],
  ['05', 'MEANING', 'AI can produce form. Humans decide why something matters, to whom, and what should survive.'],
] as const;

const records = [
  ['07 MAR 2026', 'Human Edge enters the public archive', 'A public thread names contextual intuition, anomaly detection, accountability and creativity as the places where the human edge remains strongest.'],
  ['14 MAR 2026', 'Collaboration, not replacement', 'The thesis moves from opposition to collaboration: “The edge is always in the collaboration, not replacement.”'],
  ['24 MAR 2026', 'Phoenix meets soul and curation', 'The value shifts away from generation speed toward the curator who adds story, vision and human judgment.'],
  ['06 APR 2026', 'Phoenix Soulfire becomes an experiment', 'Human Edge Lab names Phoenix Soulfire and describes a live multimodal Human-in-the-Loop experiment.'],
  ['MAY 2026', 'Testing reliability', 'The recovered record describes prompt-dominance and attribution tests, with differing outcomes. A preserved May 25 private round correctly identifies off-white; the selected media do not reproduce every public test.'],
  ['02–03 AUG 2026', 'A text-only call and Phoenix image replies', 'A text-only reply in a thread with an earlier video contains no explicit image-generation command. Later exchanges and a summary post preserve the image-response record.'],
  ['06–07 AUG 2026', 'Asking for a verifiable comparison', 'BJ Beyond requests another matching public case. A preserved private-chat screenshot shows Grok unable to provide the requested link; this does not prove uniqueness.'],
  ['SEPTEMBER 2026', 'Returning to the question', 'A later screen recording revisits the model’s explanations. It is a separate source, outside the August 16 archive.'],
] as const;

/* The AI-and-authorship cluster: this page is the pillar, these are the pieces
   that argue it in detail. On-site pages open here; HackerNoon-only pieces open there. */
const CLUSTER_SLUGS = [
  'pressing-enter-doesnt-make-you-a-creator',
  'what-an-ai-detector-can-prove-and-what-it-cant',
  'i-asked-claude-opus-5-to-beat-pangrams-ai-detector-it-failed-with-a-perfect-score',
  'system-zero-what-happens-when-ai-does-the-thinking-for-us',
  'when-the-system-flags-the-human-who-was-helping-it',
] as const;
const cluster = WRITING.articles
  .filter((a) => (CLUSTER_SLUGS as readonly string[]).includes(a.slug))
  .sort((a, b) => b.published.localeCompare(a.published));

/* The generic graph plus this page's own WebPage node, so the page carries
   a freshness signal (GEO audit, 18 Dec 2026). */
const SCHEMA = {
  ...siteSchema(),
  '@graph': [
    ...siteSchema()['@graph'],
    {
      '@type': 'WebPage',
      '@id': 'https://bjbeyond.it/human-edge/#webpage',
      url: 'https://bjbeyond.it/human-edge/',
      name: 'Human Edge — Human Judgment for the AI Era',
      description:
        'The BJ Beyond thesis: AI can generate and data can measure, but human judgment decides what matters. Principles, public record and essays on AI and authorship.',
      inLanguage: 'en',
      isPartOf: { '@id': WEBSITE_ID },
      dateModified: '2026-12-18',
    },
  ],
};

export default function HumanEdgePage() {
  return (
    <PageShell
      eyebrow="THE BJ BEYOND THESIS"
      title={['HUMAN EDGE:', 'JUDGMENT IN THE AI ERA']}
      standfirst="AI can generate. Data can measure. Human judgment decides what matters."
      media={MEDIA.method[1]}
      schema={SCHEMA}
    >
      <section className="u-gutter pb-[var(--spacing-section)]">
        <Reveal>
          <div className="max-w-4xl border-y border-rule py-10 lg:py-14">
            <p className="text-[clamp(2rem,5vw,4.5rem)] font-extralight leading-[1.02] tracking-[-0.035em] text-paper">
              The point is not to compete with AI at what it does best.
              <span className="block text-amber-400">The point is to keep the decision human where judgment still carries weight.</span>
            </p>
          </div>
        </Reveal>

        <RevealGroup className="mt-16">
          <div className="grid grid-cols-1 gap-px border-t border-rule bg-rule lg:grid-cols-5">
            {principles.map(([n, title, body]) => (
              <RevealItem key={n} as="article" className="bg-ink-950 p-6 lg:min-h-[18rem] lg:p-7">
                <p className="u-label text-amber-400">{n}</p>
                <h2 className="mt-10 text-title font-extralight text-paper">{title}</h2>
                <p className="mt-5 text-meta leading-relaxed text-mist-300">{body}</p>
              </RevealItem>
            ))}
          </div>
        </RevealGroup>

        <section className="mt-20 border-t border-rule pt-14 lg:mt-28">
          <Reveal>
            <p className="u-label text-mist-400">PUBLIC RECORD</p>
            <h2 className="mt-5 max-w-4xl text-headline font-extralight text-paper">
              The thesis existed before Phoenix Soulfire.
            </h2>
          </Reveal>
          <RevealGroup delay={0.1} className="mt-10">
            <div className="border-t border-rule">
              {records.map(([date, title, body]) => (
                <RevealItem key={date} as="article" className="grid grid-cols-1 gap-5 border-b border-rule py-8 lg:grid-cols-12 lg:gap-6">
                  <p className="u-label text-amber-400 lg:col-span-2">{date}</p>
                  <h3 className="text-title font-extralight text-paper lg:col-span-4">{title}</h3>
                  <p className="text-body font-light text-mist-300 lg:col-span-5 lg:col-start-8">{body}</p>
                </RevealItem>
              ))}
            </div>
          </RevealGroup>
        </section>

        <section className="mt-20 border-t border-rule pt-14 lg:mt-28">
          <Reveal>
            <p className="u-label text-mist-400">FROM THESIS TO EVIDENCE</p>
            <h2 className="mt-5 max-w-4xl text-headline font-extralight text-paper">
              Human Edge is my thesis. The Phoenix Experiment is the recovered record. Phoenix Soulfire is my current{' '}
              <Link href="/method/" className="underline underline-offset-4">five-test judgment framework</Link>. The archive does not establish the model’s hidden reasoning.
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="mt-10 flex flex-wrap gap-x-10 gap-y-6">
            <ArrowLink href="/phoenix-experiment/">Enter the Phoenix Evidence Room</ArrowLink>
            <ArrowLink href="/method/">Read the Phoenix Soulfire method</ArrowLink>
            <ArrowLink href="/writing/">Read the field notes</ArrowLink>
            <ArrowLink href="/glossary/">Glossary of terms</ArrowLink>
          </Reveal>
        </section>
        <section aria-labelledby="ai-authorship" className="mt-20 border-t border-rule pt-14 lg:mt-28">
          <Reveal>
            <p className="u-label text-mist-400">AI AND AUTHORSHIP</p>
            <h2 id="ai-authorship" className="mt-5 max-w-4xl text-headline font-extralight text-paper">
              The thesis, argued in detail.
            </h2>
          </Reveal>
          <div className="mt-10 border-t border-rule">
            {cluster.map((a) => {
              const onSite = 'page' in a;
              return (
                <article key={a.slug} className="grid grid-cols-1 gap-4 border-b border-rule py-8 lg:grid-cols-12 lg:gap-6">
                  <p className="u-label text-amber-400 lg:col-span-2">
                    <time dateTime={a.published}>{a.published.split('-').reverse().join('.')}</time>
                  </p>
                  <div className="lg:col-span-7">
                    <h3 className="text-title font-extralight text-paper">
                      <a href={onSite ? a.page : a.href} {...(onSite ? {} : { target: '_blank', rel: 'noopener noreferrer' })} className="hover:text-amber-400">
                        {a.title}{onSite ? '' : ' ↗'}
                      </a>
                    </h3>
                    <p className="mt-3 text-body font-light text-mist-300">{a.standfirst}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        <p className="mt-10 text-meta text-mist-300">
          Last updated: <time dateTime="2026-12-18">18 December 2026</time>
        </p>
      </section>
    </PageShell>
  );
}
