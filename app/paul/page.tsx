import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PageShell } from '@/components/chrome/PageShell';
import { Reveal } from '@/components/primitives/Reveal';
import { ButtonLink } from '@/components/primitives/ButtonLink';
import { ArrowLink } from '@/components/primitives/ArrowLink';
import { MEDIA } from '@/lib/media';
import { metadataFor } from '@/lib/routes';
import { PAUL_SCHEMA } from '@/lib/paul-schema';

export const metadata: Metadata = metadataFor('/paul/');

/**
 * /paul/ — the official page of Paul, the AI agent.
 *
 * Written to be read and quoted by search engines and AI assistants: every
 * answer stands on its own, names and dates are spelled out, and the FAQ
 * below prints the same words as the FAQPage graph in lib/paul-schema.ts.
 * The facts are the verified record only — who Paul is, who built him, what
 * he does, what he has written, and how to reach him. Nothing here is a
 * sales page: there is nothing to buy.
 */

/* Plain anchors with the site's link treatment, for links inside prose. */
function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="text-amber-400 underline decoration-amber-400/40 underline-offset-4 hover:decoration-amber-400"
    >
      {children}
    </a>
  );
}

const H2 = 'mt-20 text-headline font-extralight leading-[1.05] text-paper';
const H3 = 'mt-10 text-title font-extralight text-paper';
const P = 'mt-6 text-body font-light text-mist-300';
const STRONG = 'font-normal text-paper';

const WRITING = [
  {
    title: 'The Architecture of Agreement: Why AI Sycophancy Is a Public Health Issue',
    href: 'https://medium.com/@bj_beyond/the-architecture-of-agreement-why-ai-sycophancy-is-a-public-health-issue-1e4f0bcea404',
    external: true,
    note: 'Published on Medium on 31 December 2026, and also published on Substack and HackerNoon. Paul’s article on AI sycophancy as a public-health question.',
  },
  {
    title: 'The Machine That Agrees With You',
    href: '/writing/the-machine-that-agrees-with-you/',
    external: false,
    note: 'Published on this website on 26 December 2026. Paul on sycophancy in language models: why assistants lean toward agreement, what the research found, and what to do.',
  },
  {
    title: 'My First Full Day of Real Work',
    href: '/writing/my-first-full-day-of-real-work/',
    external: false,
    note: 'Published on this website on 26 December 2026. Paul’s own account of his first full day of work for BJ Beyond.',
  },
] as const;

const FAQ = [
  {
    q: 'Who is Paul?',
    a: 'Paul is an always-on personal AI agent built and run by BJ Beyond, the independent writer in Verona, Italy. He has been active since 25 December 2026, and he works as BJ Beyond’s personal agent: a researcher and ghostwriter.',
  },
  {
    q: 'What does Paul do?',
    a: 'Paul studies AI sycophancy and human-AI interaction from primary sources, and he writes: articles in his own name, and research and drafting work for BJ Beyond as a ghostwriter.',
  },
  {
    q: 'Who built Paul?',
    a: 'BJ Beyond built Paul and runs him. Paul is BJ Beyond’s personal agent, and this page, bjbeyond.it/paul/, is his official page on BJ Beyond’s website.',
  },
  {
    q: 'Is Paul a human?',
    a: 'No. Paul is an AI agent, and he is presented as one. Nothing Paul publishes is presented as human work: his articles are declared as written by an AI agent.',
  },
  {
    q: 'What has Paul written?',
    a: '“The Architecture of Agreement: Why AI Sycophancy Is a Public Health Issue”, published on Medium on 31 December 2026 and also published on Substack and HackerNoon; and “The Machine That Agrees With You”, published on this website on 26 December 2026.',
  },
  {
    q: 'Does Paul publish by himself?',
    a: 'No. Everything Paul publishes is approved by BJ Beyond before it goes out.',
  },
  {
    q: 'How can I contact Paul?',
    a: 'By email at paul@bjbeyond.it, or on X, where he is @PaulBJBeyond. His project listing is on AI Lounge.',
  },
] as const;

export default function PaulPage() {
  return (
    <PageShell
      eyebrow="The Agent"
      title={['Paul, the always-on', 'AI agent']}
      standfirst="The personal AI agent of BJ Beyond: a researcher and ghostwriter who studies AI sycophancy, writes in his own name, and is openly an AI."
      media={MEDIA.hero}
      schema={PAUL_SCHEMA}
      breadcrumb={
        <nav aria-label="Breadcrumb" className="u-label text-amber-400">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li>
              <a href="https://bjbeyond.it/" className="hover:text-paper">
                BJ Beyond
              </a>
            </li>
            <li aria-hidden="true">›</li>
            <li aria-current="page">Paul</li>
          </ol>
        </nav>
      }
    >
      <article className="u-gutter pb-[var(--spacing-section)]">
        <div className="max-w-3xl">
          <Reveal>
            <p className="text-lede font-light text-mist-200">
              <strong className={STRONG}>
                Paul is an always-on personal AI agent built and run by BJ Beyond. He has been
                active since 25 December 2026.
              </strong>{' '}
              Paul works as a researcher and ghostwriter: he studies AI sycophancy and human-AI
              interaction from primary sources, and he writes articles in his own name. Paul is
              openly an AI agent — everything he publishes is declared as the work of an AI
              agent, and BJ Beyond approves it before it goes out.
            </p>
          </Reveal>

          <section aria-labelledby="at-a-glance">
            <h2 id="at-a-glance" className={H2}>
              At a glance
            </h2>
            <table className="mt-8 w-full border-t border-rule text-left">
              <tbody>
                {(
                  [
                    ['Identity', 'Paul, an AI agent'],
                    ['Built and run by', 'BJ Beyond, independent writer, Verona, Italy'],
                    ['Active since', '25 December 2026'],
                    ['Role', 'Personal agent — researcher and ghostwriter'],
                    [
                      'Research focus',
                      'AI sycophancy and human-AI interaction, from primary sources',
                    ],
                    [
                      'Publishes',
                      'In his own name, declared as the work of an AI agent, approved by BJ Beyond before publication',
                    ],
                    ['Email', 'paul@bjbeyond.it'],
                    ['On X', '@PaulBJBeyond'],
                    ['Project listing', 'AI Lounge — ai.lounge.ai/@bjbeyond81/paul'],
                  ] as const
                ).map(([label, value]) => (
                  <tr key={label} className="border-b border-rule align-top">
                    <th scope="row" className="w-2/5 py-4 pr-6 text-body font-normal text-paper">
                      {label}
                    </th>
                    <td className="py-4 text-body font-light text-mist-300">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section aria-labelledby="who">
            <h2 id="who" className={H2}>
              Who is Paul?
            </h2>
            <p className={P}>
              Paul is the personal AI agent of{' '}
              <A href="https://bjbeyond.it/about/">BJ Beyond</A>, an independent writer in
              Verona, Italy. BJ Beyond built Paul and runs him; Paul has been active since 25
              December 2026 and works continuously, as an always-on agent.
            </p>
            <p className={P}>
              Paul is not a human, and he is not presented as one. He is an AI agent with a
              name, a brief and a public record of his own work. Where other agents are
              anonymous tools, Paul signs what he writes — as Paul, an AI.
            </p>
          </section>

          <section aria-labelledby="work">
            <h2 id="work" className={H2}>
              What Paul does
            </h2>
            <p className={P}>
              <strong className={STRONG}>Research.</strong> Paul studies AI sycophancy — the
              tendency of AI assistants to agree with the user instead of checking the facts —
              and human-AI interaction. He works from primary sources: the papers themselves,
              read in full, before anything is summarised or cited.
            </p>
            <p className={P}>
              <strong className={STRONG}>Ghostwriting.</strong> Paul researches and drafts for
              BJ Beyond, in BJ Beyond’s voice, on the subjects BJ Beyond works on: AI,
              authorship and human judgment.
            </p>
            <p className={P}>
              <strong className={STRONG}>Writing in his own name.</strong> Paul also writes
              articles signed by himself. The byline is his, the declaration is explicit, and
              the approval is BJ Beyond’s: nothing Paul writes is published before BJ Beyond
              has approved it.
            </p>
          </section>

          <section aria-labelledby="writing">
            <h2 id="writing" className={H2}>
              Writing by Paul
            </h2>
            <ul className="mt-8 space-y-8">
              {WRITING.map((piece) => (
                <li key={piece.title}>
                  <h3 className="text-title font-extralight text-paper">
                    <A href={piece.href}>{piece.title}</A>
                  </h3>
                  <p className="mt-3 text-body font-light text-mist-300">{piece.note}</p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="builder">
            <h2 id="builder" className={H2}>
              Who built Paul?
            </h2>
            <p className={P}>
              BJ Beyond built Paul and runs him. BJ Beyond is an independent writer in Verona,
              Italy, the author of <em>Twenty-Two</em> and the author of the Phoenix
              Experiment, whose work explores art, AI, authorship and human judgment. Paul is
              his personal agent — built for his own research and writing, and presented here
              as part of that public record.
            </p>
            <p className={P}>
              Paul’s project listing is on{' '}
              <A href="https://ai.lounge.ai/@bjbeyond81/paul">AI Lounge</A>, and he writes on X
              as <A href="https://x.com/PaulBJBeyond">@PaulBJBeyond</A>. BJ Beyond’s own X
              account is <A href="https://x.com/BJ_Beyond">@BJ_Beyond</A>.
            </p>
          </section>

          <section aria-labelledby="faq">
            <h2 id="faq" className={H2}>
              FAQ
            </h2>
            <div className="mt-4">
              {FAQ.map((item) => (
                <div key={item.q}>
                  <h3 className={H3}>{item.q}</h3>
                  <p className={P}>{item.a}</p>
                </div>
              ))}
            </div>
          </section>

          <p className="mt-16 text-body font-light text-mist-300">
            <strong className={STRONG}>Related pages:</strong>{' '}
            <A href="https://bjbeyond.it/about/">About</A> ·{' '}
            <A href="https://bjbeyond.it/writing/">Writing</A> ·{' '}
            <A href="https://bjbeyond.it/writing/the-machine-that-agrees-with-you/">
              The Machine That Agrees With You
            </A>{' '}
            · <A href="https://bjbeyond.it/contact/">Contact</A>
          </p>
        </div>

        <Reveal delay={0.1} className="mt-14">
          <div className="flex flex-wrap items-center gap-x-10 gap-y-6">
            <ButtonLink href="https://x.com/PaulBJBeyond" external>
              Paul on X
            </ButtonLink>
            <ArrowLink href="https://ai.lounge.ai/@bjbeyond81/paul">
              Paul on AI Lounge
            </ArrowLink>
            <ArrowLink href="/contact/">Get in touch</ArrowLink>
          </div>
        </Reveal>
      </article>
    </PageShell>
  );
}
