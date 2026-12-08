/* Ask Muse — BJ Beyond chat popup. Offline, scripted, no API key, no
   external AI call. Knowledge base copied from public/chatbot/index.html.
   Load once per page: <script src="/chatbot-popup.js" defer></script>
   Repo path: public/chatbot-popup.js
*/
(function () {
  if (typeof window !== "undefined") {
    if (window.__bjChatPopupLoaded) return;
    window.__bjChatPopupLoaded = true;
  }

var LINKS = {
  evidence: "https://bjbeyond.it/phoenix-experiment/",
  simulator: "https://bjbeyond.it/phoenix-simulator/",
  book: "https://22.bjbeyond.it/",
  dataset: "https://zenodo.org/records/24209867",
  about: "https://bjbeyond.it/about/",
  hackerNoon: "https://hackernoon.com/u/bj_beyond",
  frequency: "https://bjbeyond.it/frequency/",
  test: "https://bjbeyond.it/test/"
};

var ANSWERS = {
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
function tokenise(text) {
  return String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter(function (t) { return t.length > 0; });
}
const INTENTS = [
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
const HOOKS = {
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
const VENTIDUE_PITCH = {
  phoenix: "You follow the Phoenix Experiment. Ventidue is BJ's book, released 7 December 2026. It covers seven months, 6 April to 14 November 2026, with a machine that always told him he was right \\u2014 and what he did to check it. It starts with a video at 22 views on 15 April 2026.\\n\\nVentidue \\u2014 the book, out now: " + LINKS.book,
  art: "You are interested in art. Ventidue is BJ's book, released 7 December 2026. It starts in April 2026, with videos about art \\u2014 a Marco Lodola pin-up, then a video with Nick Celt \\u2014 and follows what happened over seven months, to 14 November 2026.\\n\\nVentidue \\u2014 the book, out now: " + LINKS.book,
  judgment: "You are interested in human judgment. Ventidue is BJ's book, released 7 December 2026. It covers seven months, 6 April to 14 November 2026, and it includes the Phoenix Soulfire method \\u2014 five tests called Soul, Edge, Clarity, Impact and Legacy.\\n\\nVentidue \\u2014 the book, out now: " + LINKS.book
};
const VENTIDUE_INTERESTS = ["Phoenix / AI", "Art", "Human judgment"];
function ventidueInterest(tokens) {
  const q = tokens.join(" ");
  if (tokens.indexOf("phoenix") !== -1 || tokens.indexOf("grok") !== -1 || tokens.indexOf("ai") !== -1) return "phoenix";
  if (tokens.indexOf("art") !== -1) return "art";
  if (tokens.indexOf("judgment") !== -1 || tokens.indexOf("judgement") !== -1 || tokens.indexOf("human") !== -1) return "judgment";
  return null;
}
function scoreIntents(tokens, joined) {
  const scores = {};
  INTENTS.forEach(function (it) {
    let s = 0;
    it.words.forEach(function (w) { if (tokens.indexOf(w) !== -1) s += 1; });
    it.phrases.forEach(function (p) { if (joined.indexOf(" " + p + " ") !== -1) s += 2; });
    scores[it.key] = s;
  });
  return scores;
}
function isSpoilerQuestion(tokens, joined) {
  if (SPOILER_PHRASES.some(function (p) { return joined.indexOf(" " + p + " ") !== -1; })) return true;
  if (joined.indexOf(" the ending ") !== -1 && (tokens.indexOf("ventidue") !== -1 || tokens.indexOf("book") !== -1 || tokens.indexOf("22") !== -1)) return true;
  return false;
}
function isSurpriseYes(tokens, joined) {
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
function nextReply(state, question) {
  const tokens = tokenise(question);
  const joined = " " + tokens.join(" ") + " ";
  const next = { selling: state.selling, surpriseOffered: state.surpriseOffered, surprisePending: state.surprisePending, reply: "", clarify: null };
  function withHook(key, reply) {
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



  /* Small phoenix mark — inline SVG, no external image. Stylised bird in
     flight: raised wing, head with beak pointing right, forked flame tail.
     Gradient cyan #00d4ff -> violet #9b8ff7, viewBox 0 0 24 24. Each
     instance carries its own gradient defs with a unique id, so the button
     and the header never share an id. */
  var PHOENIX_PATH = "M21.5 7.2 C20.6 6 19.6 5.4 18.4 5.4 C16.2 5.6 13.8 4.4 11.2 2.4 C12.4 4.6 12.8 7 12.4 9.4 C10 9.2 6.8 9.8 3.4 11.2 C4.6 11.9 5.5 12.6 5.9 13.2 C4.9 14.2 4 15.4 3.5 16.8 C5.6 15.9 7.8 14.6 9.6 13 C11.4 13.4 13.2 13.1 14.6 12.2 C16.4 11.1 18.2 9.4 19.4 8 C20.3 7.6 21 7.4 21.5 7.2 Z";
  /* fill: "gradient" for dark surfaces, "#07080d" for the gradient button
     (a gradient bird on a gradient button would be invisible). */
  function phoenixSVG(size, gradId, fill) {
    var f = fill === "#07080d" ? "#07080d" : "url(#" + gradId + ")";
    var defs = fill === "#07080d" ? "" : '<defs><linearGradient id="' + gradId + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00d4ff"/><stop offset="1" stop-color="#9b8ff7"/></linearGradient></defs>';
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="flex:none;display:block">' + defs + '<path d="' + PHOENIX_PATH + '" fill="' + f + '"/></svg>';
  }

  var QUICK = [
    { label: "What did Grok send?", question: "What did Grok send?" },
    { label: "Can I test my post?", question: "Can I test my post?" },
    { label: "Is Ventidue for me?", question: "Is Ventidue for me?" }
  ];

  function linkify(text) {
    var html = String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return html.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  }

  function init() {
    var style = document.createElement("style");
    style.textContent = "#b-bj-chat-btn{position:fixed;right:16px;bottom:16px;z-index:80;display:flex;align-items:center;gap:8px;padding:12px 18px;border-radius:999px;border:1px solid #2a3050;background:linear-gradient(135deg,#00d4ff,#9b8ff7);color:#07080d;font:600 14px/1 system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;cursor:pointer;box-shadow:0 8px 28px rgba(0,0,0,.5)}\n#b-bj-chat-btn svg{flex:none;display:block}\n#b-bj-chat-head svg{flex:none;display:block}\n#b-bj-chat-btn:hover{opacity:.9}\n#b-bj-chat-btn[aria-expanded=\"true\"]{background:#0e1018;color:#e8eaf2}\n#b-bj-chat-panel{position:fixed;right:16px;bottom:76px;z-index:80;width:min(360px,calc(100vw - 32px));max-height:min(520px,calc(100dvh - 110px));display:flex;flex-direction:column;background:#0e1018;border:1px solid #1e2130;border-radius:18px;overflow:hidden;box-shadow:0 16px 48px rgba(0,0,0,.6);font-family:system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;color:#e8eaf2}\n#b-bj-chat-panel[hidden]{display:none}\n#b-bj-chat-head{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-bottom:1px solid #1e2130}\n#b-bj-chat-head b{font-size:14px}\n#b-bj-chat-head span{display:block;font-size:11px;color:#7a7f96;font-weight:400}\n#b-bj-chat-close{background:transparent;border:1px solid #1e2130;border-radius:8px;color:#7a7f96;font-size:16px;line-height:1;width:30px;height:30px;cursor:pointer}\n#b-bj-chat-close:hover{color:#e8eaf2;border-color:#00d4ff}\n#b-bj-chat-msgs{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:14px;min-height:180px}\n#b-bj-chat-msgs .m{max-width:88%;padding:10px 12px;border-radius:12px;font-size:14px;line-height:1.65;white-space:pre-wrap;word-break:break-word}\n#b-bj-chat-msgs .m a{color:#00d4ff}\n#b-bj-chat-msgs .bot{background:#141620;border:1px solid #1e2130;align-self:flex-start}\n#b-bj-chat-msgs .user{background:rgba(0,212,255,.12);border:1px solid #2a3050;align-self:flex-end}\n#b-bj-chat-quick{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px}\n#b-bj-chat-quick button{background:transparent;border:1px solid #1e2130;border-radius:999px;padding:6px 10px;cursor:pointer;color:#7a7f96;font-size:12px;font-family:inherit}\n#b-bj-chat-quick button:hover{border-color:#00d4ff;color:#00d4ff}\n#b-bj-chat-row{display:flex;gap:8px;padding:0 14px 12px}\n#b-bj-chat-row input{flex:1;min-width:0;background:#141620;border:1px solid #1e2130;border-radius:10px;padding:11px;font-size:14px;color:#e8eaf2;outline:none;font-family:inherit}\n#b-bj-chat-row input:focus{border-color:#00d4ff}\n#b-bj-chat-row button{padding:11px 16px;background:linear-gradient(135deg,#00d4ff,#9b8ff7);border:none;border-radius:10px;font-size:14px;font-weight:600;color:#07080d;cursor:pointer;font-family:inherit}\n#b-bj-chat-foot{padding:8px 14px 10px;border-top:1px solid #1e2130;font-size:11px;color:#4a4f66;text-align:center}\n#b-bj-chat-foot a{color:#7a7f96}";
    document.head.appendChild(style);

    var btn = document.createElement("button");
    btn.id = "b-bj-chat-btn";
    btn.type = "button";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "b-bj-chat-panel");
    btn.innerHTML = phoenixSVG(18, "bj-phx-btn", "#07080d") + "<span>Ask Muse</span>";
    document.body.appendChild(btn);

    var panel = document.createElement("div");
    panel.id = "b-bj-chat-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Ask Muse");
    panel.hidden = true;
    panel.innerHTML =
      '<div id="b-bj-chat-head"><div style="display:flex;align-items:center;gap:8px">' + phoenixSVG(16, "bj-phx-head") + '<div><b>Ask Muse</b>' +
      '<span>Muse \u00b7 BJ\u2019s assistant</span></div></div>' +
      '<button type="button" id="b-bj-chat-close" aria-label="Close chat">\u00d7</button></div>' +
      '<div id="b-bj-chat-msgs"></div>' +
      '<div id="b-bj-chat-quick"></div>' +
      '<div id="b-bj-chat-row"><input type="text" id="b-bj-chat-input" placeholder="Type your question\u2026" autocomplete="off" aria-label="Type your question">' +
      '<button type="button" id="b-bj-chat-send">Send</button></div>' +
      '<div id="b-bj-chat-foot">A scripted guide by Muse, not a live AI chat. ' +
      '<a href="https://22.bjbeyond.it/" target="_blank" rel="noopener">Ventidue \u2014 the book, out now</a> \u00b7 ' +
      'Built with Muse for BJ Beyond \u00b7 <a href="/chatbot/">Full chat</a></div>';
    document.body.appendChild(panel);

    var msgs = panel.querySelector("#b-bj-chat-msgs");
    var input = panel.querySelector("#b-bj-chat-input");
    var quick = panel.querySelector("#b-bj-chat-quick");
    var chatState = { selling: false, surpriseOffered: false, surprisePending: false };

    function addMessage(text, who) {
      var div = document.createElement("div");
      div.className = "m " + who;
      div.innerHTML = linkify(text);
      msgs.appendChild(div);
      msgs.scrollTop = msgs.scrollHeight;
    }
    function renderQuick(buttons) {
      quick.innerHTML = "";
      buttons.forEach(function (b) {
        var el = document.createElement("button");
        el.type = "button";
        el.textContent = b.label;
        el.addEventListener("click", function () { ask(b.question); });
        quick.appendChild(el);
      });
    }
    function ask(question) {
      if (!question || !question.trim()) return;
      addMessage(question, "user");
      var result = nextReply(chatState, question);
      chatState = { selling: result.selling, surpriseOffered: result.surpriseOffered, surprisePending: result.surprisePending };
      addMessage(result.reply, "bot");
      if (result.clarify) {
        renderQuick(result.clarify.map(function (key) {
          const intent = INTENTS.find(function (it) { return it.key === key; });
          return { label: intent.label, question: intent.canonical };
        }));
      } else if (chatState.selling) {
        renderQuick(VENTIDUE_INTERESTS.map(function (label) { return { label: label, question: label }; }));
      } else {
        renderQuick(QUICK);
      }
    }
    function setOpen(open) {
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) input.focus();
    }

    renderQuick(QUICK);
    btn.addEventListener("click", function () { setOpen(panel.hidden); });
    panel.querySelector("#b-bj-chat-close").addEventListener("click", function () { setOpen(false); });
    panel.querySelector("#b-bj-chat-send").addEventListener("click", function () {
      var v = input.value; input.value = ""; ask(v); input.focus();
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var v = input.value; input.value = ""; ask(v); }
      if (e.key === "Escape") setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) setOpen(false);
    });

    addMessage("I'm Muse, BJ's assistant. I built this Simulator with him, and I can walk you through Phoenix, Ventidue, or your own post. Grok once sent BJ a phoenix he never asked for \u2014 ask me how.", "bot");
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { nextReply: nextReply, tokenise: tokenise, scoreIntents: scoreIntents, INTENTS: INTENTS, LINKS: LINKS, ANSWERS: ANSWERS };
  }
})();
