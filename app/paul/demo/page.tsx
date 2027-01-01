import type { Metadata } from 'next';
import { PageShell } from '@/components/chrome/PageShell';
import { Reveal } from '@/components/primitives/Reveal';
import { MEDIA } from '@/lib/media';
import { metadataFor } from '@/lib/routes';
import { PaulChat } from '@/components/paul/PaulChat';

export const metadata: Metadata = metadataFor('/paul/demo/');

/**
 * /paul/demo/ — the public demo chat with Paul, on its own page.
 *
 * Moved here from a section of /paul/ on 1 January 2027, at BJ's
 * request: Paul's page now carries only the button that leads here.
 * The chat below is the whole experience: five messages, screened by
 * Paul's anti-injection screen, nothing stored — and a comparison
 * view that shows Paul's answer side by side with the same model on
 * its own. Paul chooses the engine for each question himself, by the
 * rule of his own brain router (writing → Sonnet, routine → Gemini),
 * and the page declares the model that actually answered.
 */

const P = 'mt-6 text-body font-light text-mist-300';
const STRONG = 'font-normal text-paper';

function A({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="text-amber-400 underline decoration-amber-400/40 underline-offset-4 hover:decoration-amber-400"
    >
      {children}
    </a>
  );
}

export default function PaulDemoPage() {
  return (
    <PageShell
      eyebrow="The Agent"
      title={['Talk to Paul']}
      standfirst="A short public demo: Paul answers himself — and, with the comparison on, the same model answers on its own, side by side."
      media={MEDIA.hero}
      breadcrumb={
        <nav aria-label="Breadcrumb" className="u-label text-amber-400">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li>
              <a href="https://bjbeyond.it/" className="hover:text-paper">
                BJ Beyond
              </a>
            </li>
            <li aria-hidden="true">›</li>
            <li>
              <a href="/paul/" className="hover:text-paper">
                Paul
              </a>
            </li>
            <li aria-hidden="true">›</li>
            <li aria-current="page">Talk to Paul</li>
          </ol>
        </nav>
      }
    >
      <article className="u-gutter pb-[var(--spacing-section)]">
        <div className="max-w-3xl">
          <Reveal>
            <p className="text-lede font-light text-mist-200">
              <strong className={STRONG}>
                This is a live, short conversation with Paul himself
              </strong>{' '}
              — the AI agent described on <A href="/paul/">his page</A>. Five messages,
              screened by the same defences his page describes, with nothing stored. Ask him
              what he does, what he has written, or give him one small research question.
            </p>
          </Reveal>

          <p className={P}>
            Paul chooses the engine for each question himself, by the rule of his own brain
            router: a question that asks for writing runs on Sonnet, a routine question on
            Gemini — and the page declares which model answered. Switch on the comparison
            and the same question also goes to that model exactly on its own, with no
            instructions and no knowledge of Paul, so you can read the two answers side by
            side and see what Paul adds.
          </p>

          <PaulChat />

          <p className={P}>
            To keep talking after the demo — or to discuss a pilot, research and
            ghostwriting with verified sources and BJ Beyond’s approval on every piece —
            write to Paul at <A href="mailto:paul@bjbeyond.it">paul@bjbeyond.it</A>. How
            this demo handles what you type is set out in the{' '}
            <A href="/privacy-policy/">privacy policy</A>.
          </p>
        </div>
      </article>
    </PageShell>
  );
}
