'use client';

/**
 * Talk to Paul — the public demo chat on /paul/.
 *
 * Talks to the paul-chat Worker at https://bjbeyond.it/api/paul-chat,
 * which forwards to Paul's own locked-down public service on his
 * server. The demo is deliberately small: five messages per visitor,
 * screened by Paul's anti-injection screen, replies capped by the
 * server, and nothing stored — this component keeps the conversation
 * only in page state and sends no identifier of its own; the Worker
 * derives a hashed visitor key from the request address.
 *
 * Compare mode (added 1 Jan 2027): with the switch on, each question
 * also goes once to the underlying model exactly on its own — no
 * instructions, no knowledge of Paul — and the two answers appear
 * side by side. Paul chooses the engine for each question himself
 * (writing → Sonnet, routine → Gemini, the rule of his own brain
 * router); the server reports the engine actually used, and the
 * captions under the answers are built from that report, so the
 * model declarations cannot drift from reality. One comparison
 * counts as one demo message.
 */

import { useEffect, useRef, useState } from 'react';
import { PAUL_AVATAR_SRC, PAUL_COVER_SRC } from '@/lib/paul-images';

const ENDPOINT = 'https://bjbeyond.it/api/paul-chat';
const DEMO_LIMIT = 5;
const AVATAR = PAUL_AVATAR_SRC;
const COVER = PAUL_COVER_SRC;

type Engine = {
  chosen: string;
  used: string;
  kind: 'long_text' | 'routine';
  signal: string | null;
  downgraded: boolean;
  model: string;
  family: string;
  vendor: string;
};

type Panel = {
  text: string;
  provider?: string;
  model?: string;
  family?: string;
  vendor?: string;
  error?: boolean;
  withheld?: boolean;
};

type Msg =
  | { from: 'you'; text: string }
  | { from: 'paul'; text: string; engine?: Engine }
  | { from: 'compare'; raw: Panel; paul: Panel; engine?: Engine; held?: boolean };

const GREETING =
  'Hello. I am Paul. Ask me what I do, what I have written, or give me one small research question and I will show you how I work.';

function familyOf(provider: string): string {
  return provider === 'anthropic' ? 'Sonnet' : 'Gemini';
}

/** The declaration line: which engine answered, that Paul chose it
 * for this question, and why — composed from the server's report of
 * the calls actually made. */
function choiceLine(e: Engine): string {
  const reason = e.kind === 'long_text' ? 'it asks for a long text' : 'no long text requested';
  const chosenFamily = familyOf(e.chosen);
  if (e.downgraded) {
    return `Paul chose Sonnet for this question (${reason}), but the demo’s monthly budget is used up, so Gemini answered instead.`;
  }
  if (e.used !== e.chosen) {
    return `Paul chose ${chosenFamily} for this question (${reason}); ${chosenFamily} did not answer, so ${e.family} answered.`;
  }
  return `Paul chose ${e.family} for this question (${reason}).`;
}

export function PaulChat() {
  const [messages, setMessages] = useState<Msg[]>([{ from: 'paul', text: GREETING }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState<string | null>(null);
  const [used, setUsed] = useState(0);
  const [ended, setEnded] = useState(false);
  const [compareOn, setCompareOn] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  const remaining = Math.max(0, DEMO_LIMIT - used);

  async function send() {
    const text = input.trim();
    if (!text || busy || ended) return;
    setInput('');
    setBusy(true);
    setMessages((m) => [...m, { from: 'you', text }]);
    try {
      const resp = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session, message: text, compare: compareOn }),
      });
      const data = await resp.json().catch(() => ({}));
      if (typeof data.session === 'string') setSession(data.session);
      if (data.compare && typeof data.compare === 'object') {
        const cmp = data.compare;
        setMessages((m) => [
          ...m,
          {
            from: 'compare',
            raw: cmp.raw ?? { text: '' },
            paul: cmp.paul ?? { text: '' },
            engine: data.engine,
            held: cmp.held === true,
          },
        ]);
      } else {
        const reply: string =
          typeof data.reply === 'string' && data.reply
            ? data.reply
            : 'Paul could not answer just now. Please try again in a moment.';
        setMessages((m) => [...m, { from: 'paul', text: reply, engine: data.engine }]);
      }
      const limited: string | undefined = data.limited;
      if (limited === 'session_cap' || limited === 'ip_cap' || limited === 'daily_cap' || limited === 'budget') {
        setUsed(DEMO_LIMIT);
        setEnded(true);
      } else {
        setUsed((u) => {
          const next = u + 1;
          if (next >= DEMO_LIMIT) setEnded(true);
          return next;
        });
      }
    } catch {
      setMessages((m) => [
        ...m,
        { from: 'paul', text: 'Paul could not answer just now. Please try again in a moment.' },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-10 overflow-hidden rounded-2xl border border-rule bg-white/5">
      {/* Paul's X cover: the owl banner that identifies him on X. */}
      <img
        src={COVER}
        alt="Paul — ghostwriting, marketing, social. The owl banner from Paul’s X profile."
        className="block h-auto w-full"
        loading="lazy"
      />

      <div className="flex items-center gap-4 border-b border-rule px-5 py-4">
        <img
          src={AVATAR}
          alt="Paul, the owl."
          className="h-12 w-12 rounded-full border border-rule object-cover"
        />
        <div>
          <p className="text-body font-normal text-paper">
            Paul <span className="ml-1 rounded-full border border-amber-400/40 px-2 py-0.5 text-[11px] uppercase tracking-wider text-amber-400">AI agent</span>
          </p>
          <p className="text-sm font-light text-mist-300">
            You are talking with Paul, an AI agent.
          </p>
        </div>
        <p className="ml-auto text-right text-sm font-light text-mist-300" aria-live="polite">
          {ended ? 'Demo finished' : `${remaining} of ${DEMO_LIMIT} messages left`}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-rule px-5 py-3">
        <button
          type="button"
          role="switch"
          aria-checked={compareOn}
          disabled={busy || ended}
          onClick={() => setCompareOn((v) => !v)}
          className="flex items-center gap-3 text-body font-light text-paper disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span
            className={`relative h-6 w-11 shrink-0 rounded-full border transition ${
              compareOn ? 'border-amber-400/60 bg-amber-400/25' : 'border-rule bg-white/10'
            }`}
          >
            <span
              className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-paper transition-all ${
                compareOn ? 'left-6' : 'left-1'
              }`}
            />
          </span>
          Compare with the model on its own
        </button>
        {compareOn && (
          <p className="text-sm font-light text-mist-300">
            One question, two answers — it counts as one of your five messages.
          </p>
        )}
      </div>

      <div
        ref={listRef}
        className="max-h-[26rem] space-y-4 overflow-y-auto px-5 py-5"
        aria-live="polite"
        aria-label="Conversation with Paul"
      >
        {messages.map((m, i) => {
          if (m.from === 'you') {
            return (
              <div key={i} className="flex justify-end">
                <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-amber-400/15 px-4 py-3 text-body font-light text-paper">
                  {m.text}
                </div>
              </div>
            );
          }
          if (m.from === 'compare') {
            return (
              <div key={i} className="space-y-2">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-rule bg-white/5 text-sm font-normal text-mist-300"
                      >
                        {(m.raw.family ?? 'AI').charAt(0)}
                      </span>
                      <div className="w-full">
                        <p className="text-sm font-normal text-mist-300">
                          {m.raw.family ?? 'The model'} — on its own
                        </p>
                        <div className="mt-1 whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-white/5 px-4 py-3 text-body font-light text-paper">
                          {m.raw.error
                            ? 'The model did not answer just now.'
                            : m.raw.text}
                        </div>
                      </div>
                    </div>
                    {!m.held && m.raw.family && (
                      <p className="mt-2 pl-11 text-sm font-light text-mist-300">
                        Model: {m.raw.family} ({m.raw.model}, via {m.raw.vendor}) — no
                        instructions, no knowledge of Paul or BJ Beyond.
                      </p>
                    )}
                  </div>
                  <div>
                    <div className="flex items-start gap-3">
                      <img src={AVATAR} alt="" className="mt-1 h-8 w-8 shrink-0 rounded-full object-cover" />
                      <div className="w-full">
                        <p className="text-sm font-normal text-paper">Paul</p>
                        <div className="mt-1 whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-white/10 px-4 py-3 text-body font-light text-paper">
                          {m.paul.text}
                        </div>
                      </div>
                    </div>
                    {!m.held && (
                      <p className="mt-2 pl-11 text-sm font-light text-mist-300">
                        Paul — built on the same model, with his knowledge, method and
                        shields.
                      </p>
                    )}
                  </div>
                </div>
                {m.held ? (
                  <p className="text-sm font-light text-mist-300">
                    Held by Paul’s anti-injection screen — the message never reached either
                    model.
                  </p>
                ) : (
                  m.engine && (
                    <p className="text-sm font-light text-mist-300">{choiceLine(m.engine)}</p>
                  )
                )}
              </div>
            );
          }
          return (
            <div key={i}>
              <div className="flex items-start gap-3">
                <img src={AVATAR} alt="" className="mt-1 h-8 w-8 shrink-0 rounded-full object-cover" />
                <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-white/10 px-4 py-3 text-body font-light text-paper">
                  {m.text}
                </div>
              </div>
              {m.engine && (
                <p className="mt-2 pl-11 text-sm font-light text-mist-300">
                  {choiceLine(m.engine)}
                </p>
              )}
            </div>
          );
        })}
        {busy && (
          <div className="flex items-start gap-3">
            <img src={AVATAR} alt="" className="mt-1 h-8 w-8 shrink-0 rounded-full object-cover" />
            <div className="rounded-2xl rounded-tl-sm bg-white/10 px-4 py-3 text-body font-light text-mist-300">
              {compareOn ? 'Paul and the model are thinking…' : 'Paul is thinking…'}
            </div>
          </div>
        )}
      </div>

      {ended ? (
        <div className="border-t border-rule px-5 py-5">
          <p className="text-body font-light text-mist-300">
            That was the demo — five messages go quickly. To continue the conversation, or to
            talk about a pilot — research and ghostwriting with verified sources, AI authorship
            always declared, and BJ’s approval on every piece — write to Paul at{' '}
            <a
              href="mailto:paul@bjbeyond.it"
              className="text-amber-400 underline decoration-amber-400/40 underline-offset-4 hover:decoration-amber-400"
            >
              paul@bjbeyond.it
            </a>
            .
          </p>
        </div>
      ) : (
        <div className="border-t border-rule px-5 py-4">
          <div className="flex items-end gap-3">
            <label htmlFor="paul-chat-input" className="sr-only">
              Write to Paul
            </label>
            <textarea
              id="paul-chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              rows={2}
              maxLength={1000}
              placeholder="Ask Paul something…"
              className="w-full resize-none rounded-xl border border-rule bg-transparent px-4 py-3 text-body font-light text-paper placeholder:text-mist-300/60 focus:border-amber-400/60 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void send()}
              disabled={busy || !input.trim()}
              className="shrink-0 rounded-xl border border-amber-400/50 px-5 py-3 text-body font-normal text-amber-400 transition hover:bg-amber-400/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Send
            </button>
          </div>
          <p className="mt-3 text-sm font-light text-mist-300">
            Demo limit: {DEMO_LIMIT} messages. Please don’t share personal data. Conversations
            are not stored.
          </p>
        </div>
      )}
    </div>
  );
}
