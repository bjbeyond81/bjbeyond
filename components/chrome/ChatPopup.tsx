'use client';

/**
 * Ask Muse — floating chat popup on every Next.js page.
 *
 * Repo path: components/chrome/ChatPopup.tsx
 * Mount once, in app/layout.tsx, inside <ConsentProvider>, next to <Analytics />.
 * Same knowledge base, matcher, selling flow, hooks and surprise offer as
 * public/chatbot-popup.js (generated from the same source). Offline,
 * scripted, no API key, no external AI call.
 *
 * Distinct look: dark #07080d/#0e1018 surfaces, cyan/violet gradient,
 * "Ask Muse" header, footer "Built with Muse for BJ Beyond".
 * z-[80] sits above the nav (60) and menu (70), below the cursor (90)
 * and the skip link (110).
 */

import { useId, useRef, useState } from 'react';

/* Small phoenix mark — inline SVG, no external image. Stylised bird in
   flight: raised wing, head with beak pointing right, forked flame tail.
   Gradient cyan #00d4ff -> violet #9b8ff7, viewBox 0 0 24 24. The gradient
   defs live once in a hidden svg (see ChatPopup); both icons reference it. */
const PHOENIX_PATH =
  'M21.5 7.2 C20.6 6 19.6 5.4 18.4 5.4 C16.2 5.6 13.8 4.4 11.2 2.4 C12.4 4.6 12.8 7 12.4 9.4 C10 9.2 6.8 9.8 3.4 11.2 C4.6 11.9 5.5 12.6 5.9 13.2 C4.9 14.2 4 15.4 3.5 16.8 C5.6 15.9 7.8 14.6 9.6 13 C11.4 13.4 13.2 13.1 14.6 12.2 C16.4 11.1 18.2 9.4 19.4 8 C20.3 7.6 21 7.4 21.5 7.2 Z';

/* fill: "gradient" on dark surfaces; "#07080d" on the gradient button
   (a gradient bird on a gradient button would be invisible). */
function PhoenixIcon({ size, gradId, fill }: { size: number; gradId: string; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path d={PHOENIX_PATH} fill={fill === '#07080d' ? '#07080d' : `url(#${gradId})`} />
    </svg>
  );
}

const LINKS: Record<string, string> = {
  evidence: "https://bjbeyond.it/phoenix-experiment/",
  simulator: "https://bjbeyond.it/phoenix-simulator/",
  book: "https://22.bjbeyond.it/",
  dataset: "https://zenodo.org/records/24209867",
  about: "https://bjbeyond.it/about/",
  hackerNoon: "https://hackernoon.com/u/bj_beyond",
  frequency: "https://bjbeyond.it/frequency/",
  test: "https://bjbeyond.it/test/"
};

const ANSWERS: Record<string, string> = {
  phoenix: "The Phoenix Experiment is a public record of Grok on X answering BJ Beyond with phoenix images that were not explicitly requested.\n\nOn 7 November 2026, at 15:29 Rome time, BJ typed \"@grok bj beyond\". Grok replied in six lines and sent a phoenix image not explicitly requested.\n\nOn 14 November 2026, at 12:28 Rome time, BJ typed only \"@grok\". 79 seconds later Grok replied: \"Signal received. Phoenix claims the night sky.\"\n\nEvidence room: " + LINKS.evidence + "\nDataset: " + LINKS.dataset,
  ventidue: "Ventidue is BJ's book, released 7 December 2026.\n\nVentidue — the book, out now: " + LINKS.book,
  simulator: "The Phoenix Simulator is built from X's published code. It is not X's actual ranking, because X also uses context this tool cannot see: who sees the post, their history, timing, and network.\n\nIt updates automatically when X changes the weights. No API key is needed, it runs in offline mode. An Anthropic API key is optional, for live Claude analysis.\n\nTry it: " + LINKS.simulator,
  simulatorHow: "How to use the Phoenix Simulator:\n\n1. Open " + LINKS.simulator + "\n2. Paste your X post in the text box.\n3. Pick a persona: BI Analyst, Finance Pro, X Creator, or Developer.\n4. Run it. You get a score and a rewritten opening line.\n\nNo API key is needed. It runs in offline mode.",
  who: "BJ Beyond is an independent writer in Verona, exploring art, AI and human judgment. Human Edge, Phoenix Experiment, Phoenix Soulfire.\n\nAbout: " + LINKS.about + "\nHackerNoon: BJ is a five-time HackerNoon top writer — " + LINKS.hackerNoon,
  dataset: "The Phoenix Experiment dataset is on Zenodo: " + LINKS.dataset + "\n\nEvidence room: " + LINKS.evidence,
  hackerNoon: "BJ is a five-time HackerNoon top writer.\n\nProfile: " + LINKS.hackerNoon,
  frequency: "Frequency Studio is a binaural sound generator on this site: pure tones, binaural beats, and solfeggio frequencies.\n\n" + LINKS.frequency,
  test: "The AI Test on this site is a short test with 3 prompts. It gives an Agreement Index and a profile.\n\n" + LINKS.test,
  contact: "About BJ Beyond: " + LINKS.about,
  buy: "Ventidue is BJ's book, released 7 December 2026.\n\nVentidue — the book, out now: " + LINKS.book
};

ANSWERS.ventidue = "Ventidue is BJ's book, released 7 December 2026. Seven months with a machine that always told him he was right, 6 April to 14 November 2026. It starts with a video at 22 views on 15 April 2026.\\n\\nVentidue \\u2014 the book, out now: " + LINKS.book;
ANSWERS.buy = ANSWERS.ventidue;


/* ---- Natural-language matching (offline, no AI) ----
   Tokenise the question, score intents by matching words (1 point) and
   phrases (2 points). Highest score wins; a tie asks a clarifying
   question with two buttons instead of guessing wrong. */
function tokenise(text: string): string[] {
  return String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter(function (t) { return t.length > 0; });
}
interface IntentDef { key: string; label: string; canonical: string; words: string[]; phrases: string[] }
const INTENTS: IntentDef[] = [
  { key: "ventidue", label: "Ventidue, the book", canonical: "Is Ventidue for me?",
    words: ["ventidue", "book", "buy", "purchase", "price", "cost", "order", "read", "twentytwo", "22"],
    phrases: ["is it for me", "should i read", "buy the book", "is ventidue for me", "how much"] },
  { key: "phoenix", label: "the Phoenix Experiment", canonical: "What is the Phoenix Experiment?",
    words: ["phoenix", "grok", "experiment", "image", "images", "happened", "night", "sky", "signal"],
    phrases: ["what happened", "phoenix image", "phoenix thing", "the phoenix thing", "tell me about the phoenix"] },
  { key: "simulator", label: "the Phoenix Simulator", canonical: "How does the Phoenix Simulator work?",
    words: ["simulator", "simulation", "score", "ranking", "post", "test", "algorithm", "weights", "check", "try"],
    phrases: ["test my post", "how does it work", "how to use", "how do i use", "check my post", "can i test", "test my"] },
  { key: "bj", label: "BJ Beyond", canonical: "Who is BJ Beyond?",
    words: ["who", "author", "writer", "written", "bj", "beyond", "wrote", "write"],
    phrases: ["who wrote", "about you", "who is bj", "who wrote this", "who is bj beyond"] },
  { key: "dataset", label: "the dataset and evidence", canonical: "Where can I see the proof?",
    words: ["dataset", "data", "zenodo", "evidence", "proof", "download", "source", "sources", "record", "archive"],
    phrases: ["see the proof", "where can i see the proof", "show me the proof", "the evidence"] },
  { key: "hackernoon", label: "HackerNoon articles", canonical: "What has BJ written on HackerNoon?",
    words: ["hackernoon", "hacker", "noon", "article", "articles", "top"],
    phrases: ["top writer", "hacker noon", "latest article", "written on hackernoon"] },
  { key: "frequency", label: "Frequency Studio", canonical: "What is Frequency Studio?",
    words: ["frequency", "binaural", "sound", "tone", "tones", "solfeggio", "hertz", "hz", "beats", "beat"],
    phrases: ["frequency studio"] },
  { key: "test", label: "the AI Test", canonical: "What is the AI Test?",
    words: ["agreement", "index", "sparring", "partner"],
    phrases: ["ai test", "agreement index"] },
  { key: "contact", label: "contact", canonical: "How can I contact BJ?",
    words: ["contact", "email", "reach"],
    phrases: ["contact bj", "how can i contact"] }
];
const HOOKS: Record<string, string> = {
  phoenix: "Want to see the exact timestamps and the dataset?",
  simulator: "Want to test your own post and see its score?",
  ventidue: "Want to know what happens at the end? That part is in the book \u2014 I will not spoil it.",
  bj: "Want to hear what Grok sent him?",
  dataset: "Want to know what happened in 79 seconds?",
  hackernoon: "Want to read his latest article on HackerNoon?",
  frequency: "Want to try the Simulator next?",
  test: "Want to try the Simulator next?",
  contact: "Want to try the Simulator while you are here?",
  fallback: "Want to ask about Phoenix, the Simulator, or Ventidue?"
};
const FALLBACK_REPLY = "I don't have that answer. Try the evidence room, the Simulator, or the book.\n\nEvidence room: " + LINKS.evidence + "\nSimulator: " + LINKS.simulator + "\nVentidue \u2014 the book, out now: " + LINKS.book;
const GREETING_REPLY = "Hi \u2014 I'm Muse, BJ's assistant. Ask me about Phoenix, the Simulator, or if Ventidue is for you.";
const SURPRISE_OFFER = "Want me to show you the one thing BJ found most surprising?";
const SURPRISE_ANSWER = "On 14 November 2026, at 12:28 Rome time, BJ typed only \"@grok\". 79 seconds later Grok replied: \"Signal received. Phoenix claims the night sky.\" No phoenix was asked for.\n\nEvidence room: " + LINKS.evidence + "\n\nWant to see the dataset behind it?";
const SPOILER_REPLY = "That is in the book, and I will not spoil it.\n\nVentidue \u2014 the book, out now: " + LINKS.book;
const SPOILER_PHRASES = ["how does it end", "how it ends", "what happens in the end", "what happens at the end", "spoiler", "full story", "whole story", "how does the book end", "what happens at the end of the book"];
const GREETING_WORDS = ["hi", "hello", "hey", "ciao", "good", "morning", "afternoon", "evening"];

/* Guided selling flow for Ventidue — scripted and keyword-based, not a
   live conversation. One question, then one short pitch tied to the
   visitor's interest. Only verified facts: the book, the release date,
   the period it covers, the starting video, the method's five test names.
   No price, contents, reviews or pressure tactics anywhere. */
const VENTIDUE_ASK = "Good question. What are you most interested in \u2014 Phoenix / AI, art, or human judgment? Tap one, or type it.";
const VENTIDUE_PITCH: Record<string, string> = {
  phoenix: "You follow the Phoenix Experiment. Ventidue is BJ's book, released 7 December 2026. It covers seven months, 6 April to 14 November 2026, with a machine that always told him he was right \\u2014 and what he did to check it. It starts with a video at 22 views on 15 April 2026.\\n\\nVentidue \\u2014 the book, out now: " + LINKS.book,
  art: "You are interested in art. Ventidue is BJ's book, released 7 December 2026. It starts in April 2026, with videos about art \\u2014 a Marco Lodola pin-up, then a video with Nick Celt \\u2014 and follows what happened over seven months, to 14 November 2026.\\n\\nVentidue \\u2014 the book, out now: " + LINKS.book,
  judgment: "You are interested in human judgment. Ventidue is BJ's book, released 7 December 2026. It covers seven months, 6 April to 14 November 2026, and it includes the Phoenix Soulfire method \\u2014 five tests called Soul, Edge, Clarity, Impact and Legacy.\\n\\nVentidue \\u2014 the book, out now: " + LINKS.book
};
const VENTIDUE_INTERESTS = ["Phoenix / AI", "Art", "Human judgment"];
function ventidueInterest(tokens: string[]): string | null {
  if (tokens.indexOf("phoenix") !== -1 || tokens.indexOf("grok") !== -1 || tokens.indexOf("ai") !== -1) return "phoenix";
  if (tokens.indexOf("art") !== -1) return "art";
  if (tokens.indexOf("judgment") !== -1 || tokens.indexOf("judgement") !== -1 || tokens.indexOf("human") !== -1) return "judgment";
  return null;
}
function scoreIntents(tokens: string[], joined: string): Record<string, number> {
  const scores: Record<string, number> = {};
  INTENTS.forEach(function (it) {
    let s = 0;
    it.words.forEach(function (w) { if (tokens.indexOf(w) !== -1) s += 1; });
    it.phrases.forEach(function (p) { if (joined.indexOf(" " + p + " ") !== -1) s += 2; });
    scores[it.key] = s;
  });
  return scores;
}
function isSpoilerQuestion(tokens: string[], joined: string): boolean {
  if (SPOILER_PHRASES.some(function (p) { return joined.indexOf(" " + p + " ") !== -1; })) return true;
  if (joined.indexOf(" the ending ") !== -1 && (tokens.indexOf("ventidue") !== -1 || tokens.indexOf("book") !== -1 || tokens.indexOf("22") !== -1)) return true;
  return false;
}
function isSurpriseYes(tokens: string[], joined: string): boolean {
  if (joined.indexOf("surpris") !== -1) return true;
  const first = tokens[0];
  if (["yes", "yeah", "yep", "sure", "ok", "okay", "please"].indexOf(first) !== -1) return true;
  if (tokens.length <= 3 && joined.indexOf("show me") !== -1) return true;
  return false;
}
/* Pure state machine, testable in Node without a DOM.
   state = { selling, surpriseOffered, surprisePending }.
   Returns { selling, surpriseOffered, surprisePending, reply, clarify }
   where clarify is null or [intentKeyA, intentKeyB]. */
interface ChatState { selling: boolean; surpriseOffered: boolean; surprisePending: boolean }
interface ChatReply extends ChatState { reply: string; clarify: string[] | null }
function nextReply(state: ChatState, question: string): ChatReply {
  const tokens = tokenise(question);
  const joined = " " + tokens.join(" ") + " ";
  const next: ChatReply = { selling: state.selling, surpriseOffered: state.surpriseOffered, surprisePending: state.surprisePending, reply: "", clarify: null };
  function withHook(key: string, reply: string): string {
    if (!next.surpriseOffered) {
      next.surpriseOffered = true;
      next.surprisePending = true;
      return reply + "\n\n" + SURPRISE_OFFER;
    }
    return reply + "\n\n" + (HOOKS[key] || "");
  }
  if (tokens.length === 0) {
    next.reply = "Type a question, or tap one of the quick questions above.";
    return next;
  }
  if (tokens.every(function (t) { return GREETING_WORDS.indexOf(t) !== -1; })) {
    next.reply = GREETING_REPLY;
    return next;
  }
  if (isSpoilerQuestion(tokens, joined)) {
    next.surprisePending = false;
    next.reply = SPOILER_REPLY;
    return next;
  }
  if (next.surprisePending && tokens.indexOf("proof") === -1 && tokens.indexOf("dataset") === -1 && tokens.indexOf("evidence") === -1 && isSurpriseYes(tokens, joined)) {
    next.surprisePending = false;
    next.reply = SURPRISE_ANSWER;
    return next;
  }
  next.surprisePending = false;
  if (next.selling) {
    const k = ventidueInterest(tokens);
    if (k) {
      next.selling = false;
      next.reply = withHook("ventidue", VENTIDUE_PITCH[k]);
      return next;
    }
    next.reply = "Tap one of the three above, or type Phoenix, art, or human judgment.";
    return next;
  }
  const scores = scoreIntents(tokens, joined);
  let top = 0;
  INTENTS.forEach(function (it) { if (scores[it.key] > top) top = scores[it.key]; });
  if (top === 0) {
    next.reply = FALLBACK_REPLY + "\n\n" + HOOKS.fallback;
    return next;
  }
  const leaders = INTENTS.filter(function (it) { return scores[it.key] === top; });
  if (leaders.length > 1) {
    next.clarify = [leaders[0].key, leaders[1].key];
    next.reply = "Do you mean " + leaders[0].label + " or " + leaders[1].label + "?";
    return next;
  }
  const intent = leaders[0].key;
  if (intent === "ventidue") {
    next.selling = true;
    next.reply = VENTIDUE_ASK;
    return next;
  }
  if (intent === "simulator") {
    const how = tokens.indexOf("how") !== -1 || tokens.indexOf("use") !== -1 || tokens.indexOf("using") !== -1 || tokens.indexOf("test") !== -1 || tokens.indexOf("try") !== -1 || tokens.indexOf("run") !== -1 || tokens.indexOf("check") !== -1;
    next.reply = withHook("simulator", how ? ANSWERS.simulatorHow : ANSWERS.simulator);
    return next;
  }
  next.reply = withHook(intent, ANSWERS[intent === "bj" ? "who" : intent === "hackernoon" ? "hackerNoon" : intent]);
  return next;
}


const QUICK: { label: string; question: string }[] = [
  { label: 'What did Grok send?', question: 'What did Grok send?' },
  { label: 'Can I test my post?', question: 'Can I test my post?' },
  { label: 'Is Ventidue for me?', question: 'Is Ventidue for me?' },
];

const OPENING = "I'm Muse, BJ's assistant. I built this Simulator with him, and I can walk you through Phoenix, Ventidue, or your own post. Grok once sent BJ a phoenix he never asked for \u2014 ask me how.";

type Msg = { who: 'bot' | 'user'; text: string };

function linkify(text: string): string {
  const html = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return html.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
}

export function ChatPopup() {
  const [open, setOpen] = useState(false);
  /* One gradient id per mounted popup (useId, colons stripped); the hidden
     svg below defines it once, button and header icons both reference it. */
  const gradId = `phx-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [messages, setMessages] = useState<Msg[]>([{ who: 'bot', text: OPENING }]);
  const [value, setValue] = useState('');
  const [chatState, setChatState] = useState<ChatState>({ selling: false, surpriseOffered: false, surprisePending: false });
  const [quick, setQuick] = useState<{ label: string; question: string }[]>(QUICK);
  const inputRef = useRef<HTMLInputElement>(null);

  function ask(question: string) {
    if (!question.trim()) return;
    const result = nextReply(chatState, question);
    setChatState({ selling: result.selling, surpriseOffered: result.surpriseOffered, surprisePending: result.surprisePending });
    setMessages((prev) => [...prev, { who: 'user', text: question }, { who: 'bot', text: result.reply }]);
    if (result.clarify) {
      setQuick(result.clarify.map((key) => {
        const intent = INTENTS.find((it) => it.key === key) as IntentDef;
        return { label: intent.label, question: intent.canonical };
      }));
    } else if (result.selling) {
      setQuick(VENTIDUE_INTERESTS.map((label) => ({ label, question: label })));
    } else {
      setQuick(QUICK);
    }
  }

  function toggle() {
    setOpen((wasOpen) => {
      if (!wasOpen) setTimeout(() => inputRef.current?.focus(), 0);
      return !wasOpen;
    });
  }

  return (
    <>
      <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#00d4ff" />
            <stop offset="1" stopColor="#9b8ff7" />
          </linearGradient>
        </defs>
      </svg>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="bj-chat-panel"
        className="fixed bottom-4 right-4 z-[80] flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-violet-400 px-5 py-3 text-sm font-semibold text-ink-950 shadow-lg transition-opacity hover:opacity-90"
      >
        <PhoenixIcon size={18} gradId={gradId} fill="#07080d" />
        <span>{open ? 'Close chat' : 'Ask Muse'}</span>
      </button>

      {open ? (
        <div
          id="bj-chat-panel"
          role="dialog"
          aria-label="Ask Muse"
          className="fixed bottom-20 right-4 z-[80] flex w-[min(360px,calc(100vw-2rem))] max-h-[min(520px,calc(100dvh-7rem))] flex-col overflow-hidden rounded-2xl border border-[#1e2130] bg-[#0e1018] text-[#e8eaf2] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#1e2130] px-4 py-3">
            <div className="flex items-center gap-2">
              <PhoenixIcon size={16} gradId={gradId} />
              <div>
                <p className="text-sm font-semibold">Ask Muse</p>
                <p className="text-xs text-[#7a7f96]">Muse &middot; BJ&rsquo;s assistant</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1e2130] text-[#7a7f96] hover:border-cyan-400 hover:text-[#e8eaf2]"
            >
              &times;
            </button>
          </div>

          <div className="flex min-h-44 flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-3.5">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[88%] whitespace-pre-wrap break-words rounded-xl px-3 py-2.5 text-sm leading-relaxed ${
                  m.who === 'bot'
                    ? 'self-start border border-[#1e2130] bg-[#141620]'
                    : 'self-end border border-[#2a3050] bg-cyan-400/10'
                }`}
                dangerouslySetInnerHTML={{ __html: linkify(m.text) }}
              />
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 px-4 pb-2.5">
            {quick.map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => ask(q.question)}
                className="rounded-full border border-[#1e2130] px-3 py-1.5 text-xs text-[#7a7f96] hover:border-cyan-400 hover:text-cyan-400"
              >
                {q.label}
              </button>
            ))}
          </div>

          <form
            className="flex gap-2 px-4 pb-3"
            onSubmit={(e) => {
              e.preventDefault();
              ask(value);
              setValue('');
              inputRef.current?.focus();
            }}
          >
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setOpen(false);
              }}
              type="text"
              placeholder="Type your question…"
              aria-label="Type your question"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-lg border border-[#1e2130] bg-[#141620] px-3 py-2.5 text-sm text-[#e8eaf2] outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              className="rounded-lg bg-gradient-to-r from-cyan-400 to-violet-400 px-4 py-2.5 text-sm font-semibold text-ink-950 hover:opacity-90"
            >
              Send
            </button>
          </form>

          <p className="border-t border-[#1e2130] px-4 py-2 text-center text-[11px] text-[#4a4f66]">
            A scripted guide by Muse, not a live AI chat.{' '}
            <a href="https://22.bjbeyond.it/" target="_blank" rel="noopener" className="text-[#7a7f96] hover:underline">
              Ventidue — the book, out now
            </a>{' '}
            · Built with Muse for BJ Beyond · <a href="/chatbot/" className="text-[#7a7f96] hover:underline">Full chat</a>
          </p>
        </div>
      ) : null}
    </>
  );
}
