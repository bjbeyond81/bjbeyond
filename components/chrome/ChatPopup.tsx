'use client';

/**
 * Ask Muse — floating chat popup on every Next.js page.
 *
 * Repo path: components/chrome/ChatPopup.tsx
 * Mount once, in app/layout.tsx, inside <ConsentProvider>, next to <Analytics />.
 * Knowledge base: ./knowledge-base.json — imported at build time, so the
 * full expanded KB (intents + paraphrase entries) is bundled with the
 * component. No fetch, no API key, no external AI call. Copy
 * knowledge-base.json next to this file (or adjust the import path).
 * Same matcher, selling flow, hooks and surprise offer as
 * public/chatbot-popup.js and public/chatbot/index.html.
 *
 * Distinct look: dark #07080d/#0e1018 surfaces, cyan/violet gradient,
 * "Ask Muse" header, footer "Built with Muse for BJ Beyond".
 * z-[80] sits above the nav (60) and menu (70), below the cursor (90)
 * and the skip link (110).
 */

import { useId, useRef, useState } from 'react';
import KB_DATA from './knowledge-base.json';


/* Small phoenix mark — inline SVG, no external image. Stylised bird in
   flight: raised wing, head with beak pointing right, forked flame tail.
   Gradient cyan #00d4ff -> violet #9b8ff7, viewBox 0 0 24 24. The gradient
   defs live once in a hidden svg (see ChatPopup); both icons reference it. */
const PHOENIX_PATH =
  'M21.5 7.2 C20.6 6 19.6 5.4 18.4 5.4 C16.2 5.6 13.8 4.4 11.2 2.4 C12.4 4.6 12.8 7 12.4 9.4 C10 9.2 6.8 9.8 3.4 11.2 C4.6 11.9 5.5 12.6 5.9 13.2 C4.9 14.2 4 15.4 3.5 16.8 C5.6 15.9 7.8 14.6 9.6 13 C11.4 13.4 13.2 13.1 14.6 12.2 C16.4 11.1 18.2 9.4 19.4 8 C20.3 7.6 21 7.4 21.5 7.2 Z';

function PhoenixIcon({ size, gradId, fill }: { size: number; gradId: string; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path d={PHOENIX_PATH} fill={fill === '#07080d' ? '#07080d' : `url(#${gradId})`} />
    </svg>
  );
}

interface KBIntent {
  id: string;
  topic: string;
  canonical: string;
  synonyms: { words: string[]; phrases: string[] };
  answer: string;
  links: string[];
  source: string;
  no_spoiler: boolean;
}
interface KBEntry { text: string; intent: string; bare: boolean }
interface KBData {
  version: string;
  generated: string;
  description: string;
  intents: KBIntent[];
  entries: KBEntry[];
  meta: { intent_count: number; entry_count: number };
}
interface KBIndex {
  wordToIntents: Record<string, Record<string, number>>;
  wordToEntries: Record<string, number[]>;
  exactEntries: Record<string, string | null>;
  entryTokens: string[][];
}
interface ChatState { selling: boolean; surpriseOffered: boolean; surprisePending: boolean }
interface ChatReply extends ChatState { reply: string; clarify: string[] | null }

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


/* ---- Shared Ask Muse matcher (offline, no AI) ----
   Data-driven: intents, synonyms and answers come from knowledge-base.json.
   Tokenise the question, score intents (matching word 1 point, matching
   phrase 2 points, close paraphrase-entry match 3 points via the inverted
   index built at load — never a linear scan per keystroke). A question that
   is exactly a known paraphrase entry (normalised) gets +3 outright: a
   visitor typing a natural question gets a direct answer, not a clarifying
   question. Highest score wins; a tie asks a clarifying question with two
   buttons instead of guessing wrong — except a tie between "simulator" and
   "simulator-how", which is answered directly with both answers merged. */
const STOPWORDS: Record<string, number> = {a:1,an:1,and:1,are:1,as:1,at:1,about:1,be:1,by:1,can:1,could:1,do:1,does:1,for:1,from:1,how:1,i:1,in:1,is:1,it:1,its:1,me:1,of:1,on:1,or:1,please:1,should:1,tell:1,that:1,the:1,this:1,to:1,was:1,what:1,when:1,where:1,which:1,who:1,why:1,with:1,would:1,you:1};
function tokenise(text: string): string[] {
  return String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter(function (t) { return t.length > 0; });
}
function contentTokens(tokens: string[]): string[] {
  const seen: Record<string, number> = {};
  return tokens.filter(function (t) { if (STOPWORDS[t] || seen[t]) return false; seen[t] = 1; return true; });
}
function buildIndex(kb: KBData): KBIndex {
  const wordToIntents: Record<string, Record<string, number>> = {};
  const wordToEntries: Record<string, number[]> = {};
  const exactEntries: Record<string, string | null> = {};
  const entryTokens: string[][] = [];
  kb.intents.forEach(function (it) {
    it.synonyms.words.forEach(function (w) {
      if (!wordToIntents[w]) wordToIntents[w] = {};
      wordToIntents[w][it.id] = 1;
    });
  });
  kb.entries.forEach(function (e, i) {
    const toks = contentTokens(tokenise(e.text));
    entryTokens.push(toks);
    if (!e.bare) {
      /* Exact paraphrase lookup: normalised entry text -> intent, kept only
         when unambiguous (the same bare text can belong to two intents). */
      var n = e.text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (n) {
        if (exactEntries[n] === undefined) exactEntries[n] = e.intent;
        else if (exactEntries[n] !== e.intent) exactEntries[n] = null;
      }
    }
    if (e.bare) return;
    toks.forEach(function (t) {
      if (!wordToEntries[t]) wordToEntries[t] = [];
      wordToEntries[t].push(i);
    });
  });
  return { wordToIntents: wordToIntents, wordToEntries: wordToEntries, exactEntries: exactEntries, entryTokens: entryTokens };
}
function scoreIntents(kb: KBData, index: KBIndex, tokens: string[], joined: string): Record<string, number> {
  const scores: Record<string, number> = {};
  kb.intents.forEach(function (it) { scores[it.id] = 0; });
  const seen: Record<string, number> = {};
  tokens.forEach(function (t) {
    if (STOPWORDS[t] || seen[t]) return;
    seen[t] = 1;
    const m = index.wordToIntents[t];
    if (m) Object.keys(m).forEach(function (id) { scores[id] += 1; });
  });
  kb.intents.forEach(function (it) {
    it.synonyms.phrases.forEach(function (p) {
      if (joined.indexOf(" " + p + " ") !== -1) scores[it.id] += 2;
    });
  });
  const cand: Record<string, number> = {};
  const bonusGiven: Record<string, number> = {};
  /* Exact paraphrase match: the visitor typed a known question verbatim. */
  var qnorm = tokens.join(" ");
  var exact = index.exactEntries[qnorm];
  if (exact) { scores[exact] += 3; bonusGiven[exact] = 1; }
  tokens.forEach(function (t) {
    if (STOPWORDS[t]) return;
    (index.wordToEntries[t] || []).forEach(function (i) { cand[i] = 1; });
  });
  const qset: Record<string, number> = {};
  tokens.forEach(function (t) { qset[t] = 1; });
  Object.keys(cand).forEach(function (i) {
    const et = index.entryTokens[Number(i)];
    if (!et || et.length < 2) return;
    let overlap = 0;
    et.forEach(function (t) { if (qset[t]) overlap += 1; });
    if (overlap >= 2 && overlap / et.length >= 0.5) {
      const id = kb.entries[Number(i)].intent;
      if (!bonusGiven[id]) { scores[id] += 3; bonusGiven[id] = 1; }
    }
  });
  return scores;
}
let KB_CURRENT: KBData | null = null;
let INDEX_CURRENT: KBIndex | null = null;
let INTENTS_BY_ID: Record<string, KBIntent> = {};
function loadKB(kb: KBData): void {
  KB_CURRENT = kb;
  INDEX_CURRENT = buildIndex(kb);
  INTENTS_BY_ID = {};
  kb.intents.forEach(function (it) { INTENTS_BY_ID[it.id] = it; });
}
function answerOf(id: string): string {
  const it = INTENTS_BY_ID[id];
  return it ? it.answer : "";
}
const HOOKS: Record<string, string> = {
  phoenix: "Want to see the exact timestamps and the dataset?",
  "phoenix-14nov": "Want to see the dataset behind it?",
  "phoenix-7nov": "Want to see the dataset behind it?",
  simulator: "Want to test your own post and see its score?",
  "simulator-how": "Want to test your own post and see its score?",
  ventidue: "Want to know what happens at the end? That part is in the book \u2014 I will not spoil it.",
  "ventidue-price": "Prices are as verified on 8 December 2026 and may vary \u2014 want the book link?",
  "ventidue-buy": "Want to know what happens at the end? That part is in the book \u2014 I will not spoil it.",
  "bj-who": "Want to hear what Grok sent him?",
  dataset: "Want to know what happened in 79 seconds?",
  hackernoon: "Want to read his latest article on HackerNoon?",
  frequency: "Want to try the Simulator next?",
  "ai-test": "Want to try the Simulator next?",
  soulfire: "Want to take the five-question Soulfire Test?",
  contact: "Want to try the Simulator while you are here?",
  fallback: "Want to ask about Phoenix, the Simulator, or Ventidue?"
};
const FALLBACK_REPLY = "I don't have that answer. Try the evidence room, the Simulator, or the book.\n\nEvidence room: " + LINKS.evidence + "\nSimulator: " + LINKS.simulator + "\nVentidue \u2014 the book, out now: " + LINKS.book;
const GREETING_REPLY = "Hi \u2014 I'm Muse, BJ's assistant. Ask me about Phoenix, the Simulator, or if Ventidue is for you.";
const SURPRISE_OFFER = "Want me to show you the one thing BJ found most surprising?";
const SURPRISE_ANSWER = "On 14 November 2026, at 12:28 Rome time, BJ typed only \"@grok\". 79 seconds later Grok replied: \"Signal received. Phoenix claims the night sky.\" No phoenix was asked for.\n\nEvidence room: " + LINKS.evidence + "\n\nWant to see the dataset behind it?";
const SPOILER_REPLY = "That is in the book, and I will not spoil it.\n\nVentidue \u2014 the book, out now: " + LINKS.book;
const SPOILER_PHRASES: string[] = ["how does it end", "how it ends", "what happens in the end", "what happens at the end", "spoiler", "full story", "whole story", "how does the book end", "what happens at the end of the book", "tell me the ending", "what is the ending"];
const GREETING_WORDS: string[] = ["hi", "hello", "hey", "ciao", "good", "morning", "afternoon", "evening"];
const VENTIDUE_ASK = "Good question. What are you most interested in \u2014 Phoenix / AI, art, or human judgment? Tap one, or type it.";
const VENTIDUE_PITCH: Record<string, string> = {
  phoenix: "You follow the Phoenix Experiment. Ventidue is BJ's book, released 7 December 2026. It covers seven months, 6 April to 14 November 2026, with a machine that always told him he was right \u2014 and what he did to check it. It starts with a video at 22 views on 15 April 2026.\n\nVentidue \u2014 the book, out now: " + LINKS.book,
  art: "You are interested in art. Ventidue is BJ's book, released 7 December 2026. It starts in April 2026, with videos about art \u2014 a Marco Lodola pin-up, then a video with Nick Celt \u2014 and follows what happened over seven months, to 14 November 2026.\n\nVentidue \u2014 the book, out now: " + LINKS.book,
  judgment: "You are interested in human judgment. Ventidue is BJ's book, released 7 December 2026. It covers seven months, 6 April to 14 November 2026, and it includes the Phoenix Soulfire method \u2014 five tests called Soul, Edge, Clarity, Impact and Legacy.\n\nVentidue \u2014 the book, out now: " + LINKS.book
};
const VENTIDUE_INTERESTS: string[] = ["Phoenix / AI", "Art", "Human judgment"];
function ventidueInterest(tokens: string[]): string | null {
  if (tokens.indexOf("phoenix") !== -1 || tokens.indexOf("grok") !== -1 || tokens.indexOf("ai") !== -1) return "phoenix";
  if (tokens.indexOf("art") !== -1) return "art";
  if (tokens.indexOf("judgment") !== -1 || tokens.indexOf("judgement") !== -1 || tokens.indexOf("human") !== -1) return "judgment";
  return null;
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
   where clarify is null or [intentIdA, intentIdB]. */
function nextReply(state: ChatState, question: string): ChatReply {
  const kb = KB_CURRENT;
  const next: ChatReply = { selling: state.selling, surpriseOffered: state.surpriseOffered, surprisePending: state.surprisePending, reply: "", clarify: null };
  if (!kb || !INDEX_CURRENT) {
    next.reply = "The knowledge base is still loading. Please try again in a moment.";
    return next;
  }
  function withHook(key: string, reply: string): string {
    if (!next.surpriseOffered) {
      next.surpriseOffered = true;
      next.surprisePending = true;
      return reply + "\n\n" + SURPRISE_OFFER;
    }
    return reply + "\n\n" + (HOOKS[key] || "Want to ask about Phoenix, the Simulator, or Ventidue?");
  }
  const tokens = tokenise(question);
  const joined = " " + tokens.join(" ") + " ";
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
  const scores = scoreIntents(kb, INDEX_CURRENT, tokens, joined);
  let top = 0;
  kb.intents.forEach(function (it) { if (scores[it.id] > top) top = scores[it.id]; });
  if (top === 0) {
    next.reply = FALLBACK_REPLY + "\n\n" + HOOKS.fallback;
    return next;
  }
  const leaders = kb.intents.filter(function (it) { return scores[it.id] === top; });
  if (leaders.length === 2) {
    var ids = leaders.map(function (it) { return it.id; });
    if (ids.indexOf("simulator") !== -1 && ids.indexOf("simulator-how") !== -1) {
      /* "What is the Simulator and how does it work?" asks two things at
         once: answer directly with both answers merged, instead of asking
         the visitor to pick one. */
      next.reply = withHook("simulator", answerOf("simulator") + "\n\n" + answerOf("simulator-how"));
      return next;
    }
  }
  if (leaders.length > 1) {
    next.clarify = [leaders[0].id, leaders[1].id];
    next.reply = "Do you mean \u201c" + leaders[0].canonical + "\u201d or \u201c" + leaders[1].canonical + "\u201d?";
    return next;
  }
  const intent = leaders[0].id;
  /* Only "is it for me / should I read it" enters the selling flow.
     "What is Ventidue about?" answers directly with the teaser. */
  if (intent === "ventidue-forme") {
    next.selling = true;
    next.reply = VENTIDUE_ASK;
    return next;
  }
  if (intent === "simulator") {
    const how = tokens.indexOf("how") !== -1 || tokens.indexOf("use") !== -1 || tokens.indexOf("using") !== -1 || tokens.indexOf("test") !== -1 || tokens.indexOf("try") !== -1 || tokens.indexOf("run") !== -1 || tokens.indexOf("check") !== -1;
    next.reply = withHook("simulator", how ? answerOf("simulator-how") : answerOf("simulator"));
    return next;
  }
  next.reply = withHook(intent, answerOf(intent));
  return next;
}

loadKB(KB_DATA as unknown as KBData);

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
        const intent = INTENTS_BY_ID[key];
        return { label: intent.canonical, question: intent.canonical };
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

  /* One gradient id per mounted popup (useId, colons stripped). */
  const gradId = `phx-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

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
