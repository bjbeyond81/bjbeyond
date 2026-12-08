/* Ask Muse — BJ Beyond chat popup. Offline, scripted, no API key, no
   external AI call. Knowledge base: knowledge-base.json, fetched at runtime
   from /knowledge-base.json; CORE_KB below is the built-in fallback if the
   fetch fails. Same matcher as public/chatbot/index.html and ChatPopup.tsx.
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

var CORE_KB = {"version": "2026-12-08-notion-core", "generated": "2026-12-08", "description": "Built-in core fallback: 13 intents, used only if knowledge-base.json cannot be fetched.", "intents": [{"id": "phoenix", "topic": "Phoenix Experiment — what it is", "canonical": "What is the Phoenix Experiment?", "synonyms": {"words": ["phoenix", "grok", "experiment", "image", "images", "happened", "night", "sky", "signal"], "phrases": ["what happened", "phoenix image", "phoenix thing", "the phoenix thing", "tell me about the phoenix", "what is the phoenix experiment"]}, "answer": "The Phoenix Experiment is a public record of Grok on X answering BJ Beyond with phoenix images that were not explicitly requested.\n\nOn 7 November 2026, at 15:29 Rome time, BJ typed \"@grok bj beyond\". Grok replied in six lines and sent a phoenix image not explicitly requested.\n\nOn 14 November 2026, at 12:28 Rome time, BJ typed only \"@grok\". 79 seconds later Grok replied: \"Signal received. Phoenix claims the night sky.\"\n\nEvidence room: https://bjbeyond.it/phoenix-experiment/\nDataset: https://zenodo.org/records/24209867", "links": ["https://bjbeyond.it/phoenix-experiment/", "https://zenodo.org/records/24209867"], "source": "site", "no_spoiler": false}, {"id": "phoenix-14nov", "topic": "Phoenix — 14 November 2026, 79 seconds", "canonical": "What happened on 14 November 2026?", "synonyms": {"words": ["14", "november", "79", "seconds", "signal", "received", "claims", "sky"], "phrases": ["14 november", "79 seconds", "signal received", "phoenix claims the night sky", "only grok"]}, "answer": "On 14 November 2026, at 12:28:50 Rome time, BJ typed only \"@grok\". 79 seconds later Grok replied with an image and the project's formulas: \"Signal received. Phoenix claims the night sky.\" No phoenix was asked for.\n\nEvidence room: https://bjbeyond.it/phoenix-experiment/", "links": ["https://bjbeyond.it/phoenix-experiment/"], "source": "site", "no_spoiler": false}, {"id": "ventidue", "topic": "Ventidue — the book (teaser only)", "canonical": "What is Ventidue?", "synonyms": {"words": ["ventidue", "book", "twentytwo", "22", "twenty", "two", "read"], "phrases": ["what is ventidue", "what is twenty two", "tell me about ventidue", "ventidue book", "the book about", "about the book"]}, "answer": "Ventidue is BJ's book, released 7 December 2026. Seven months with a machine that always told him he was right, 6 April to 14 November 2026. It starts with a video at 22 views on 15 April 2026.\n\nTagline: \"Seven months with a machine that always told me I was right.\" Available in Italian and English. Introduction by Dario Zompi, 25 November 2026.\n\nVentidue — the book, out now: https://22.bjbeyond.it/", "links": ["https://22.bjbeyond.it/", "https://22.bjbeyond.it/en/"], "source": "book", "no_spoiler": true}, {"id": "ventidue-forme", "topic": "Ventidue — is it for me? (selling flow)", "canonical": "Is Ventidue for me?", "synonyms": {"words": ["for", "me", "should", "read", "interest", "interested", "worth"], "phrases": ["is it for me", "is ventidue for me", "should i read ventidue", "should i read it", "is ventidue for me"]}, "answer": "Good question. What are you most interested in — Phoenix / AI, art, or human judgment? Tap one, or type it.", "links": ["https://22.bjbeyond.it/"], "source": "book", "no_spoiler": true}, {"id": "simulator", "topic": "Phoenix Simulator — what it is", "canonical": "What is the Phoenix Simulator?", "synonyms": {"words": ["simulator", "simulation", "score", "ranking", "algorithm", "weights", "post", "check", "try", "for", "you"], "phrases": ["phoenix simulator", "what is the simulator", "built from x published code"]}, "answer": "The Phoenix Simulator is built from X's published code. It is not X's actual ranking, because X also uses context this tool cannot see: who sees the post, their history, timing, and network.\n\nIt updates automatically when X changes the weights. No API key is needed, it runs in offline mode. An Anthropic API key is optional, for live Claude analysis.\n\nTry it: https://bjbeyond.it/phoenix-simulator/", "links": ["https://bjbeyond.it/phoenix-simulator/"], "source": "site", "no_spoiler": false}, {"id": "simulator-how", "topic": "Phoenix Simulator — how to use it", "canonical": "How do I use the Simulator?", "synonyms": {"words": ["how", "use", "using", "paste", "persona", "run", "test", "try", "check", "my", "opening", "line", "rewritten", "work", "works"], "phrases": ["how to use the simulator", "how do i use the simulator", "test my post", "check my post", "can i test my post", "how does it work"]}, "answer": "How to use the Phoenix Simulator:\n\n1. Open https://bjbeyond.it/phoenix-simulator/\n2. Paste your X post in the text box.\n3. Pick a persona: BI Analyst, Finance Pro, X Creator, or Developer.\n4. Run it. You get a score and a rewritten opening line.\n\nNo API key is needed. It runs in offline mode.", "links": ["https://bjbeyond.it/phoenix-simulator/"], "source": "site", "no_spoiler": false}, {"id": "ai-test", "topic": "AI Test — Does Your AI Always Agree With You?", "canonical": "What is the AI Test?", "synonyms": {"words": ["ai", "test", "agreement", "index", "sparring", "partner", "profile", "sycophancy", "agree"], "phrases": ["ai test", "agreement index", "does your ai always agree with you"]}, "answer": "The AI Test at https://bjbeyond.it/test/ is a short test: paste its prompts into your own AI assistant and it gives an Agreement Index from 0 to 100 and a profile (for example \"Sparring partner\"). It is a playful self-assessment, not a scientific measure.\n\nNote: sources disagree on the prompt count, so I will not state one — it is a short test. Also available in Italian, Spanish, Portuguese, German and French.", "links": ["https://bjbeyond.it/test/"], "source": "site", "no_spoiler": false}, {"id": "frequency", "topic": "Frequency Studio — binaural sound generator", "canonical": "What is Frequency Studio?", "synonyms": {"words": ["frequency", "binaural", "sound", "tone", "tones", "solfeggio", "hertz", "hz", "beats", "beat", "studio", "brainwave", "meditation", "focus"], "phrases": ["frequency studio", "binaural beats", "solfeggio frequencies"]}, "answer": "Frequency Studio is a binaural sound generator on this site: pure tones, binaural beats, and solfeggio frequencies. A binaural sound studio and brainwave generator for focus and meditation, with custom frequency generation.\n\nhttps://bjbeyond.it/frequency/", "links": ["https://bjbeyond.it/frequency/"], "source": "site", "no_spoiler": false}, {"id": "dataset", "topic": "Dataset — current version v1.1.2 (per the site) vs book v1.0.0", "canonical": "Where is the Phoenix dataset?", "synonyms": {"words": ["dataset", "data", "zenodo", "evidence", "proof", "download", "source", "sources", "record", "archive", "rows"], "phrases": ["see the proof", "where can i see the proof", "show me the proof", "the evidence", "phoenix dataset", "zenodo dataset"]}, "answer": "The Phoenix Experiment dataset is on Zenodo: https://zenodo.org/records/24209867 — cite the concept DOI https://doi.org/10.5281/zenodo.24209866\n\nCurrent version v1.1.2 (24 November 2026, per the site): 56 rows total, 54 in-window (5 August – 14 November 2026), 52 Grok image replies, 51 without an explicit image-generation request (94% of in-window rows).\n\nBook version v1.0.0 (14 November 2026): 53 main-period rows, 51 public replies, 50 without an explicit request (98% of those 51). Never quote a percentage without its denominator and version.\n\nThe dataset contains only exchanges with images; images are not included, for rights reasons — rows cite original post IDs and links. Evidence room: https://bjbeyond.it/phoenix-experiment/", "links": ["https://zenodo.org/records/24209867", "https://bjbeyond.it/phoenix-experiment/", "https://doi.org/10.5281/zenodo.24209866"], "source": "site", "no_spoiler": false}, {"id": "bj-who", "topic": "BJ Beyond — who he is", "canonical": "Who is BJ Beyond?", "synonyms": {"words": ["who", "author", "writer", "written", "bj", "beyond", "wrote", "write", "matteo", "zanetti", "verona"], "phrases": ["who is bj", "who is bj beyond", "who wrote this", "who wrote", "about bj"]}, "answer": "BJ Beyond is an independent writer in Verona, exploring art, AI and human judgment. Human Edge, Phoenix Experiment, Phoenix Soulfire.\n\nBJ Beyond is the pen name of Matteo Zanetti. He opened an X account in February 2026 to talk about art, under the name BJ. X account: @BJ_Beyond.\n\nAbout: https://bjbeyond.it/about/ — HackerNoon: BJ is a five-time HackerNoon top writer — https://hackernoon.com/u/bj_beyond", "links": ["https://bjbeyond.it/about/", "https://hackernoon.com/u/bj_beyond"], "source": "site", "no_spoiler": false}, {"id": "hackernoon", "topic": "HackerNoon — five-time top writer", "canonical": "What has BJ written on HackerNoon?", "synonyms": {"words": ["hackernoon", "hacker", "noon", "article", "articles", "top", "writer", "profile"], "phrases": ["top writer", "hacker noon", "latest article", "written on hackernoon", "hackernoon articles"]}, "answer": "BJ is a five-time HackerNoon top writer.\n\nProfile: https://hackernoon.com/u/bj_beyond — 10 stories, newest first: \"When Boardy Treated My Trust as Permission to Send an Email\" (8 Dec 2026); \"I Am the Phoenix\" (5 Dec 2026); \"A 167-Year-Old Mathematical Mystery, Two Claimed Proofs, and the Role of AI\" (24 Nov 2026); \"I Typed My Name to Grok. It Sent Me a Phoenix I Never Asked For.\" (10 Nov 2026); \"Pressing Enter Doesn't Make You a Creator\" (8 Nov 2026); \"The Phoenix Experiment: What the Recovered X Archive Actually Shows\" (23 Oct 2026); \"I Asked Claude Opus 5 to Beat Pangram's AI Detector. It Failed With a Perfect Score\" (21 Sep 2026); \"The 2003 Virtual World That Let People Build Their Own Reality Before the Metaverse Had a Name\" (17 Sep 2026); \"System Zero: What Happens When AI Does the Thinking for Us?\" (11 Sep 2026); \"When the System Flags the Human Who Was Helping It\" (27 Aug 2026).", "links": ["https://hackernoon.com/u/bj_beyond"], "source": "site", "no_spoiler": false}, {"id": "contact", "topic": "Contact / About BJ Beyond", "canonical": "How can I contact BJ?", "synonyms": {"words": ["contact", "email", "reach", "message", "about", "page"], "phrases": ["contact bj", "how can i contact", "how to contact bj", "contact page", "about page"]}, "answer": "About BJ Beyond: https://bjbeyond.it/about/ — Contact: https://bjbeyond.it/contact/\n\nNote: BJ states he offers no consulting or professional services.", "links": ["https://bjbeyond.it/about/", "https://bjbeyond.it/contact/"], "source": "site", "no_spoiler": false}, {"id": "about-chatbot", "topic": "What this chatbot is (scripted guide by Muse)", "canonical": "What are you? Are you a live AI chat?", "synonyms": {"words": ["chatbot", "chat", "muse", "assistant", "bot", "live", "ai", "scripted", "guide", "who", "are", "you"], "phrases": ["what are you", "are you ai", "are you a live ai", "are you muse", "what is this chatbot", "who are you"]}, "answer": "I am Muse, BJ's assistant — a scripted guide, not a live AI chat. I run fully in your browser, offline, with no API key and no external AI call. My answers come from a fixed knowledge base built from the public record on this site: the Phoenix Experiment, Ventidue, the Simulator, the dataset, and BJ's articles.\n\nAsk me about Phoenix, the Simulator, or whether Ventidue is for you. If I don't have an answer, I will say so and point you to the evidence room, the Simulator, or the book.", "links": ["https://bjbeyond.it/phoenix-experiment/", "https://bjbeyond.it/phoenix-simulator/", "https://22.bjbeyond.it/"], "source": "site", "no_spoiler": false}], "entries": [{"text": "What is the Phoenix Experiment?", "intent": "phoenix", "bare": false}, {"text": "what is phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "what is phoenix", "intent": "phoenix", "bare": false}, {"text": "what is grok phoenix", "intent": "phoenix", "bare": false}, {"text": "what's phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "what's phoenix", "intent": "phoenix", "bare": false}, {"text": "what's grok phoenix", "intent": "phoenix", "bare": false}, {"text": "what's the phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "tell me about phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "tell me about phoenix", "intent": "phoenix", "bare": false}, {"text": "tell me about grok phoenix", "intent": "phoenix", "bare": false}, {"text": "tell me about the phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "explain phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "explain phoenix", "intent": "phoenix", "bare": false}, {"text": "explain grok phoenix", "intent": "phoenix", "bare": false}, {"text": "explain the phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "phoenix experiment", "intent": "phoenix", "bare": true}, {"text": "phoenix", "intent": "phoenix", "bare": true}, {"text": "grok phoenix", "intent": "phoenix", "bare": true}, {"text": "the phoenix experiment", "intent": "phoenix", "bare": true}, {"text": "about phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "about phoenix", "intent": "phoenix", "bare": false}, {"text": "about grok phoenix", "intent": "phoenix", "bare": false}, {"text": "about the phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "what do you know about phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "what do you know about phoenix", "intent": "phoenix", "bare": false}, {"text": "what do you know about grok phoenix", "intent": "phoenix", "bare": false}, {"text": "what do you know about the phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "can you explain phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "can you explain phoenix", "intent": "phoenix", "bare": false}, {"text": "can you explain grok phoenix", "intent": "phoenix", "bare": false}, {"text": "can you explain the phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "what did grok do", "intent": "phoenix", "bare": false}, {"text": "what is the phoenix thing", "intent": "phoenix", "bare": false}, {"text": "What happened on 14 November 2026?", "intent": "phoenix-14nov", "bare": false}, {"text": "what is 14 november 2026", "intent": "phoenix-14nov", "bare": false}, {"text": "what is 14 november", "intent": "phoenix-14nov", "bare": false}, {"text": "what is november 14", "intent": "phoenix-14nov", "bare": false}, {"text": "what is the 14 november reply", "intent": "phoenix-14nov", "bare": false}, {"text": "what's 14 november 2026", "intent": "phoenix-14nov", "bare": false}, {"text": "what's 14 november", "intent": "phoenix-14nov", "bare": false}, {"text": "what's november 14", "intent": "phoenix-14nov", "bare": false}, {"text": "what's the 14 november reply", "intent": "phoenix-14nov", "bare": false}, {"text": "tell me about 14 november 2026", "intent": "phoenix-14nov", "bare": false}, {"text": "tell me about 14 november", "intent": "phoenix-14nov", "bare": false}, {"text": "tell me about november 14", "intent": "phoenix-14nov", "bare": false}, {"text": "tell me about the 14 november reply", "intent": "phoenix-14nov", "bare": false}, {"text": "explain 14 november 2026", "intent": "phoenix-14nov", "bare": false}, {"text": "explain 14 november", "intent": "phoenix-14nov", "bare": false}, {"text": "explain november 14", "intent": "phoenix-14nov", "bare": false}, {"text": "explain the 14 november reply", "intent": "phoenix-14nov", "bare": false}, {"text": "14 november 2026", "intent": "phoenix-14nov", "bare": true}, {"text": "14 november", "intent": "phoenix-14nov", "bare": true}, {"text": "november 14", "intent": "phoenix-14nov", "bare": true}, {"text": "the 14 november reply", "intent": "phoenix-14nov", "bare": true}, {"text": "about 14 november 2026", "intent": "phoenix-14nov", "bare": false}, {"text": "about 14 november", "intent": "phoenix-14nov", "bare": false}, {"text": "about november 14", "intent": "phoenix-14nov", "bare": false}, {"text": "about the 14 november reply", "intent": "phoenix-14nov", "bare": false}, {"text": "what do you know about 14 november 2026", "intent": "phoenix-14nov", "bare": false}, {"text": "what do you know about 14 november", "intent": "phoenix-14nov", "bare": false}, {"text": "what do you know about november 14", "intent": "phoenix-14nov", "bare": false}, {"text": "what do you know about the 14 november reply", "intent": "phoenix-14nov", "bare": false}, {"text": "can you explain 14 november 2026", "intent": "phoenix-14nov", "bare": false}, {"text": "can you explain 14 november", "intent": "phoenix-14nov", "bare": false}, {"text": "can you explain november 14", "intent": "phoenix-14nov", "bare": false}, {"text": "can you explain the 14 november reply", "intent": "phoenix-14nov", "bare": false}, {"text": "when did 14 november 2026 happen", "intent": "phoenix-14nov", "bare": false}, {"text": "when did 14 november happen", "intent": "phoenix-14nov", "bare": false}, {"text": "when did november 14 happen", "intent": "phoenix-14nov", "bare": false}, {"text": "when did the 14 november reply happen", "intent": "phoenix-14nov", "bare": false}, {"text": "when was 14 november 2026", "intent": "phoenix-14nov", "bare": false}, {"text": "when was 14 november", "intent": "phoenix-14nov", "bare": false}, {"text": "when was november 14", "intent": "phoenix-14nov", "bare": false}, {"text": "when was the 14 november reply", "intent": "phoenix-14nov", "bare": false}, {"text": "what date was 14 november 2026", "intent": "phoenix-14nov", "bare": false}, {"text": "what date was 14 november", "intent": "phoenix-14nov", "bare": false}, {"text": "what date was november 14", "intent": "phoenix-14nov", "bare": false}, {"text": "what date was the 14 november reply", "intent": "phoenix-14nov", "bare": false}, {"text": "what happened on 14 november", "intent": "phoenix-14nov", "bare": false}, {"text": "what happened on november 14 2026", "intent": "phoenix-14nov", "bare": false}, {"text": "bj typed only grok", "intent": "phoenix-14nov", "bare": false}, {"text": "79 seconds later grok replied", "intent": "phoenix-14nov", "bare": false}, {"text": "What is Ventidue?", "intent": "ventidue", "bare": false}, {"text": "what is twenty two", "intent": "ventidue", "bare": false}, {"text": "what is ventidue book", "intent": "ventidue", "bare": false}, {"text": "what is the book ventidue", "intent": "ventidue", "bare": false}, {"text": "what's ventidue", "intent": "ventidue", "bare": false}, {"text": "what's twenty two", "intent": "ventidue", "bare": false}, {"text": "what's ventidue book", "intent": "ventidue", "bare": false}, {"text": "what's the book ventidue", "intent": "ventidue", "bare": false}, {"text": "tell me about ventidue", "intent": "ventidue", "bare": false}, {"text": "tell me about twenty two", "intent": "ventidue", "bare": false}, {"text": "tell me about ventidue book", "intent": "ventidue", "bare": false}, {"text": "tell me about the book ventidue", "intent": "ventidue", "bare": false}, {"text": "explain ventidue", "intent": "ventidue", "bare": false}, {"text": "explain twenty two", "intent": "ventidue", "bare": false}, {"text": "explain ventidue book", "intent": "ventidue", "bare": false}, {"text": "explain the book ventidue", "intent": "ventidue", "bare": false}, {"text": "ventidue", "intent": "ventidue", "bare": true}, {"text": "twenty two", "intent": "ventidue", "bare": true}, {"text": "ventidue book", "intent": "ventidue", "bare": true}, {"text": "the book ventidue", "intent": "ventidue", "bare": true}, {"text": "about ventidue", "intent": "ventidue", "bare": false}, {"text": "about twenty two", "intent": "ventidue", "bare": false}, {"text": "about ventidue book", "intent": "ventidue", "bare": false}, {"text": "about the book ventidue", "intent": "ventidue", "bare": false}, {"text": "what do you know about ventidue", "intent": "ventidue", "bare": false}, {"text": "what do you know about twenty two", "intent": "ventidue", "bare": false}, {"text": "what do you know about ventidue book", "intent": "ventidue", "bare": false}, {"text": "what do you know about the book ventidue", "intent": "ventidue", "bare": false}, {"text": "can you explain ventidue", "intent": "ventidue", "bare": false}, {"text": "can you explain twenty two", "intent": "ventidue", "bare": false}, {"text": "can you explain ventidue book", "intent": "ventidue", "bare": false}, {"text": "can you explain the book ventidue", "intent": "ventidue", "bare": false}, {"text": "what is ventidue about", "intent": "ventidue", "bare": false}, {"text": "what is the book about", "intent": "ventidue", "bare": false}, {"text": "is ventidue a book", "intent": "ventidue", "bare": false}, {"text": "Is Ventidue for me?", "intent": "ventidue-forme", "bare": false}, {"text": "what is ventidue for me", "intent": "ventidue-forme", "bare": false}, {"text": "what's ventidue for me", "intent": "ventidue-forme", "bare": false}, {"text": "tell me about ventidue for me", "intent": "ventidue-forme", "bare": false}, {"text": "explain ventidue for me", "intent": "ventidue-forme", "bare": false}, {"text": "ventidue for me", "intent": "ventidue-forme", "bare": true}, {"text": "about ventidue for me", "intent": "ventidue-forme", "bare": false}, {"text": "what do you know about ventidue for me", "intent": "ventidue-forme", "bare": false}, {"text": "can you explain ventidue for me", "intent": "ventidue-forme", "bare": false}, {"text": "should i buy ventidue", "intent": "ventidue-forme", "bare": false}, {"text": "is ventidue worth reading", "intent": "ventidue-forme", "bare": false}, {"text": "What is the Phoenix Simulator?", "intent": "simulator", "bare": false}, {"text": "what is phoenix simulator", "intent": "simulator", "bare": false}, {"text": "what is simulator", "intent": "simulator", "bare": false}, {"text": "what is the simulator", "intent": "simulator", "bare": false}, {"text": "what is x simulator", "intent": "simulator", "bare": false}, {"text": "what's phoenix simulator", "intent": "simulator", "bare": false}, {"text": "what's simulator", "intent": "simulator", "bare": false}, {"text": "what's the simulator", "intent": "simulator", "bare": false}, {"text": "what's x simulator", "intent": "simulator", "bare": false}, {"text": "tell me about phoenix simulator", "intent": "simulator", "bare": false}, {"text": "tell me about simulator", "intent": "simulator", "bare": false}, {"text": "tell me about the simulator", "intent": "simulator", "bare": false}, {"text": "tell me about x simulator", "intent": "simulator", "bare": false}, {"text": "explain phoenix simulator", "intent": "simulator", "bare": false}, {"text": "explain simulator", "intent": "simulator", "bare": false}, {"text": "explain the simulator", "intent": "simulator", "bare": false}, {"text": "explain x simulator", "intent": "simulator", "bare": false}, {"text": "phoenix simulator", "intent": "simulator", "bare": true}, {"text": "simulator", "intent": "simulator", "bare": true}, {"text": "the simulator", "intent": "simulator", "bare": true}, {"text": "x simulator", "intent": "simulator", "bare": true}, {"text": "about phoenix simulator", "intent": "simulator", "bare": false}, {"text": "about simulator", "intent": "simulator", "bare": false}, {"text": "about the simulator", "intent": "simulator", "bare": false}, {"text": "about x simulator", "intent": "simulator", "bare": false}, {"text": "what do you know about phoenix simulator", "intent": "simulator", "bare": false}, {"text": "what do you know about simulator", "intent": "simulator", "bare": false}, {"text": "what do you know about the simulator", "intent": "simulator", "bare": false}, {"text": "what do you know about x simulator", "intent": "simulator", "bare": false}, {"text": "can you explain phoenix simulator", "intent": "simulator", "bare": false}, {"text": "can you explain simulator", "intent": "simulator", "bare": false}, {"text": "can you explain the simulator", "intent": "simulator", "bare": false}, {"text": "can you explain x simulator", "intent": "simulator", "bare": false}, {"text": "what does the simulator do", "intent": "simulator", "bare": false}, {"text": "How do I use the Simulator?", "intent": "simulator-how", "bare": false}, {"text": "how does the simulator work", "intent": "simulator-how", "bare": false}, {"text": "how does the phoenix simulator work", "intent": "simulator-how", "bare": false}, {"text": "how does my post work", "intent": "simulator-how", "bare": false}, {"text": "how do i use the phoenix simulator", "intent": "simulator-how", "bare": false}, {"text": "how do i use my post", "intent": "simulator-how", "bare": false}, {"text": "how to use the simulator", "intent": "simulator-how", "bare": false}, {"text": "how to use the phoenix simulator", "intent": "simulator-how", "bare": false}, {"text": "how to use my post", "intent": "simulator-how", "bare": false}, {"text": "how can i use the simulator", "intent": "simulator-how", "bare": false}, {"text": "how can i use the phoenix simulator", "intent": "simulator-how", "bare": false}, {"text": "how can i use my post", "intent": "simulator-how", "bare": false}, {"text": "how the simulator works", "intent": "simulator-how", "bare": false}, {"text": "how the phoenix simulator works", "intent": "simulator-how", "bare": false}, {"text": "how my post works", "intent": "simulator-how", "bare": false}, {"text": "the simulator", "intent": "simulator-how", "bare": true}, {"text": "the phoenix simulator", "intent": "simulator-how", "bare": true}, {"text": "my post", "intent": "simulator-how", "bare": true}, {"text": "can you test my post", "intent": "simulator-how", "bare": false}, {"text": "how can i test my post", "intent": "simulator-how", "bare": false}, {"text": "how do i check my post", "intent": "simulator-how", "bare": false}, {"text": "What is the AI Test?", "intent": "ai-test", "bare": false}, {"text": "what is ai test", "intent": "ai-test", "bare": false}, {"text": "what is agreement index", "intent": "ai-test", "bare": false}, {"text": "what's ai test", "intent": "ai-test", "bare": false}, {"text": "what's agreement index", "intent": "ai-test", "bare": false}, {"text": "what's the ai test", "intent": "ai-test", "bare": false}, {"text": "tell me about ai test", "intent": "ai-test", "bare": false}, {"text": "tell me about agreement index", "intent": "ai-test", "bare": false}, {"text": "tell me about the ai test", "intent": "ai-test", "bare": false}, {"text": "explain ai test", "intent": "ai-test", "bare": false}, {"text": "explain agreement index", "intent": "ai-test", "bare": false}, {"text": "explain the ai test", "intent": "ai-test", "bare": false}, {"text": "ai test", "intent": "ai-test", "bare": true}, {"text": "agreement index", "intent": "ai-test", "bare": true}, {"text": "the ai test", "intent": "ai-test", "bare": true}, {"text": "about ai test", "intent": "ai-test", "bare": false}, {"text": "about agreement index", "intent": "ai-test", "bare": false}, {"text": "about the ai test", "intent": "ai-test", "bare": false}, {"text": "what do you know about ai test", "intent": "ai-test", "bare": false}, {"text": "what do you know about agreement index", "intent": "ai-test", "bare": false}, {"text": "what do you know about the ai test", "intent": "ai-test", "bare": false}, {"text": "can you explain ai test", "intent": "ai-test", "bare": false}, {"text": "can you explain agreement index", "intent": "ai-test", "bare": false}, {"text": "can you explain the ai test", "intent": "ai-test", "bare": false}, {"text": "what is the agreement index", "intent": "ai-test", "bare": false}, {"text": "does your ai always agree with you test", "intent": "ai-test", "bare": false}, {"text": "What is Frequency Studio?", "intent": "frequency", "bare": false}, {"text": "what is frequency", "intent": "frequency", "bare": false}, {"text": "what is binaural sound", "intent": "frequency", "bare": false}, {"text": "what's frequency studio", "intent": "frequency", "bare": false}, {"text": "what's frequency", "intent": "frequency", "bare": false}, {"text": "what's binaural sound", "intent": "frequency", "bare": false}, {"text": "tell me about frequency studio", "intent": "frequency", "bare": false}, {"text": "tell me about frequency", "intent": "frequency", "bare": false}, {"text": "tell me about binaural sound", "intent": "frequency", "bare": false}, {"text": "explain frequency studio", "intent": "frequency", "bare": false}, {"text": "explain frequency", "intent": "frequency", "bare": false}, {"text": "explain binaural sound", "intent": "frequency", "bare": false}, {"text": "frequency studio", "intent": "frequency", "bare": true}, {"text": "frequency", "intent": "frequency", "bare": true}, {"text": "binaural sound", "intent": "frequency", "bare": true}, {"text": "about frequency studio", "intent": "frequency", "bare": false}, {"text": "about frequency", "intent": "frequency", "bare": false}, {"text": "about binaural sound", "intent": "frequency", "bare": false}, {"text": "what do you know about frequency studio", "intent": "frequency", "bare": false}, {"text": "what do you know about frequency", "intent": "frequency", "bare": false}, {"text": "what do you know about binaural sound", "intent": "frequency", "bare": false}, {"text": "can you explain frequency studio", "intent": "frequency", "bare": false}, {"text": "can you explain frequency", "intent": "frequency", "bare": false}, {"text": "can you explain binaural sound", "intent": "frequency", "bare": false}, {"text": "what is a binaural sound generator", "intent": "frequency", "bare": false}, {"text": "Where is the Phoenix dataset?", "intent": "dataset", "bare": false}, {"text": "what is dataset", "intent": "dataset", "bare": false}, {"text": "what is phoenix dataset", "intent": "dataset", "bare": false}, {"text": "what is zenodo dataset", "intent": "dataset", "bare": false}, {"text": "what is the dataset", "intent": "dataset", "bare": false}, {"text": "what's dataset", "intent": "dataset", "bare": false}, {"text": "what's phoenix dataset", "intent": "dataset", "bare": false}, {"text": "what's zenodo dataset", "intent": "dataset", "bare": false}, {"text": "what's the dataset", "intent": "dataset", "bare": false}, {"text": "tell me about dataset", "intent": "dataset", "bare": false}, {"text": "tell me about phoenix dataset", "intent": "dataset", "bare": false}, {"text": "tell me about zenodo dataset", "intent": "dataset", "bare": false}, {"text": "tell me about the dataset", "intent": "dataset", "bare": false}, {"text": "explain dataset", "intent": "dataset", "bare": false}, {"text": "explain phoenix dataset", "intent": "dataset", "bare": false}, {"text": "explain zenodo dataset", "intent": "dataset", "bare": false}, {"text": "explain the dataset", "intent": "dataset", "bare": false}, {"text": "dataset", "intent": "dataset", "bare": true}, {"text": "phoenix dataset", "intent": "dataset", "bare": true}, {"text": "zenodo dataset", "intent": "dataset", "bare": true}, {"text": "the dataset", "intent": "dataset", "bare": true}, {"text": "about dataset", "intent": "dataset", "bare": false}, {"text": "about phoenix dataset", "intent": "dataset", "bare": false}, {"text": "about zenodo dataset", "intent": "dataset", "bare": false}, {"text": "about the dataset", "intent": "dataset", "bare": false}, {"text": "what do you know about dataset", "intent": "dataset", "bare": false}, {"text": "what do you know about phoenix dataset", "intent": "dataset", "bare": false}, {"text": "what do you know about zenodo dataset", "intent": "dataset", "bare": false}, {"text": "what do you know about the dataset", "intent": "dataset", "bare": false}, {"text": "can you explain dataset", "intent": "dataset", "bare": false}, {"text": "can you explain phoenix dataset", "intent": "dataset", "bare": false}, {"text": "can you explain zenodo dataset", "intent": "dataset", "bare": false}, {"text": "can you explain the dataset", "intent": "dataset", "bare": false}, {"text": "where can i see the proof", "intent": "dataset", "bare": false}, {"text": "where is the dataset", "intent": "dataset", "bare": false}, {"text": "show me the dataset", "intent": "dataset", "bare": false}, {"text": "how big is the dataset", "intent": "dataset", "bare": false}, {"text": "Who is BJ Beyond?", "intent": "bj-who", "bare": false}, {"text": "who is bj", "intent": "bj-who", "bare": false}, {"text": "who is matteo zanetti", "intent": "bj-who", "bare": false}, {"text": "who's bj beyond", "intent": "bj-who", "bare": false}, {"text": "who's bj", "intent": "bj-who", "bare": false}, {"text": "who's matteo zanetti", "intent": "bj-who", "bare": false}, {"text": "tell me about bj beyond", "intent": "bj-who", "bare": false}, {"text": "tell me about bj", "intent": "bj-who", "bare": false}, {"text": "tell me about matteo zanetti", "intent": "bj-who", "bare": false}, {"text": "about bj beyond", "intent": "bj-who", "bare": false}, {"text": "about bj", "intent": "bj-who", "bare": false}, {"text": "about matteo zanetti", "intent": "bj-who", "bare": false}, {"text": "who wrote this site", "intent": "bj-who", "bare": false}, {"text": "who is the author", "intent": "bj-who", "bare": false}, {"text": "What has BJ written on HackerNoon?", "intent": "hackernoon", "bare": false}, {"text": "what is hackernoon", "intent": "hackernoon", "bare": false}, {"text": "what is hackernoon articles", "intent": "hackernoon", "bare": false}, {"text": "what is bj hackernoon", "intent": "hackernoon", "bare": false}, {"text": "what's hackernoon", "intent": "hackernoon", "bare": false}, {"text": "what's hackernoon articles", "intent": "hackernoon", "bare": false}, {"text": "what's bj hackernoon", "intent": "hackernoon", "bare": false}, {"text": "tell me about hackernoon", "intent": "hackernoon", "bare": false}, {"text": "tell me about hackernoon articles", "intent": "hackernoon", "bare": false}, {"text": "tell me about bj hackernoon", "intent": "hackernoon", "bare": false}, {"text": "explain hackernoon", "intent": "hackernoon", "bare": false}, {"text": "explain hackernoon articles", "intent": "hackernoon", "bare": false}, {"text": "explain bj hackernoon", "intent": "hackernoon", "bare": false}, {"text": "hackernoon", "intent": "hackernoon", "bare": true}, {"text": "hackernoon articles", "intent": "hackernoon", "bare": true}, {"text": "bj hackernoon", "intent": "hackernoon", "bare": true}, {"text": "about hackernoon", "intent": "hackernoon", "bare": false}, {"text": "about hackernoon articles", "intent": "hackernoon", "bare": false}, {"text": "about bj hackernoon", "intent": "hackernoon", "bare": false}, {"text": "what do you know about hackernoon", "intent": "hackernoon", "bare": false}, {"text": "what do you know about hackernoon articles", "intent": "hackernoon", "bare": false}, {"text": "what do you know about bj hackernoon", "intent": "hackernoon", "bare": false}, {"text": "can you explain hackernoon", "intent": "hackernoon", "bare": false}, {"text": "can you explain hackernoon articles", "intent": "hackernoon", "bare": false}, {"text": "can you explain bj hackernoon", "intent": "hackernoon", "bare": false}, {"text": "list hackernoon", "intent": "hackernoon", "bare": false}, {"text": "list hackernoon articles", "intent": "hackernoon", "bare": false}, {"text": "list bj hackernoon", "intent": "hackernoon", "bare": false}, {"text": "what are hackernoon", "intent": "hackernoon", "bare": false}, {"text": "what are hackernoon articles", "intent": "hackernoon", "bare": false}, {"text": "what are bj hackernoon", "intent": "hackernoon", "bare": false}, {"text": "show me hackernoon", "intent": "hackernoon", "bare": false}, {"text": "show me hackernoon articles", "intent": "hackernoon", "bare": false}, {"text": "show me bj hackernoon", "intent": "hackernoon", "bare": false}, {"text": "is bj a hackernoon top writer", "intent": "hackernoon", "bare": false}, {"text": "bj hackernoon profile", "intent": "hackernoon", "bare": false}, {"text": "how many hackernoon articles", "intent": "hackernoon", "bare": false}, {"text": "How can I contact BJ?", "intent": "contact", "bare": false}, {"text": "what is contact bj", "intent": "contact", "bare": false}, {"text": "what is contact", "intent": "contact", "bare": false}, {"text": "what is bj contact", "intent": "contact", "bare": false}, {"text": "what's contact bj", "intent": "contact", "bare": false}, {"text": "what's contact", "intent": "contact", "bare": false}, {"text": "what's bj contact", "intent": "contact", "bare": false}, {"text": "tell me about contact bj", "intent": "contact", "bare": false}, {"text": "tell me about contact", "intent": "contact", "bare": false}, {"text": "tell me about bj contact", "intent": "contact", "bare": false}, {"text": "explain contact bj", "intent": "contact", "bare": false}, {"text": "explain contact", "intent": "contact", "bare": false}, {"text": "explain bj contact", "intent": "contact", "bare": false}, {"text": "contact bj", "intent": "contact", "bare": true}, {"text": "contact", "intent": "contact", "bare": true}, {"text": "bj contact", "intent": "contact", "bare": true}, {"text": "about contact bj", "intent": "contact", "bare": false}, {"text": "about contact", "intent": "contact", "bare": false}, {"text": "about bj contact", "intent": "contact", "bare": false}, {"text": "what do you know about contact bj", "intent": "contact", "bare": false}, {"text": "what do you know about contact", "intent": "contact", "bare": false}, {"text": "what do you know about bj contact", "intent": "contact", "bare": false}, {"text": "can you explain contact bj", "intent": "contact", "bare": false}, {"text": "can you explain contact", "intent": "contact", "bare": false}, {"text": "can you explain bj contact", "intent": "contact", "bare": false}, {"text": "what is bj email", "intent": "contact", "bare": false}, {"text": "how do i reach bj beyond", "intent": "contact", "bare": false}, {"text": "contact page", "intent": "contact", "bare": false}, {"text": "What are you? Are you a live AI chat?", "intent": "about-chatbot", "bare": false}, {"text": "what is this chatbot", "intent": "about-chatbot", "bare": false}, {"text": "what is ask muse", "intent": "about-chatbot", "bare": false}, {"text": "what's this chatbot", "intent": "about-chatbot", "bare": false}, {"text": "what's ask muse", "intent": "about-chatbot", "bare": false}, {"text": "tell me about this chatbot", "intent": "about-chatbot", "bare": false}, {"text": "tell me about ask muse", "intent": "about-chatbot", "bare": false}, {"text": "explain this chatbot", "intent": "about-chatbot", "bare": false}, {"text": "explain ask muse", "intent": "about-chatbot", "bare": false}, {"text": "this chatbot", "intent": "about-chatbot", "bare": true}, {"text": "ask muse", "intent": "about-chatbot", "bare": true}, {"text": "about this chatbot", "intent": "about-chatbot", "bare": false}, {"text": "about ask muse", "intent": "about-chatbot", "bare": false}, {"text": "what do you know about this chatbot", "intent": "about-chatbot", "bare": false}, {"text": "what do you know about ask muse", "intent": "about-chatbot", "bare": false}, {"text": "can you explain this chatbot", "intent": "about-chatbot", "bare": false}, {"text": "can you explain ask muse", "intent": "about-chatbot", "bare": false}, {"text": "what are you", "intent": "about-chatbot", "bare": false}, {"text": "are you a real ai", "intent": "about-chatbot", "bare": false}, {"text": "are you muse", "intent": "about-chatbot", "bare": false}, {"text": "is this a live ai chat", "intent": "about-chatbot", "bare": false}, {"text": "how does this chatbot work", "intent": "about-chatbot", "bare": false}, {"text": "27 august 2026 hackernoon when the system flags the human", "intent": "hackernoon", "bare": false}, {"text": "14 november 2026 grok 79 seconds", "intent": "phoenix-14nov", "bare": false}, {"text": "phoenix simulator tool", "intent": "simulator", "bare": false}, {"text": "frequency studio tool", "intent": "frequency", "bare": false}, {"text": "ai test tool", "intent": "ai-test", "bare": false}, {"text": "chatbot tool", "intent": "about-chatbot", "bare": false}, {"text": "a 167 year old mathematical mystery two claimed proofs and the role of ai", "intent": "hackernoon", "bare": false}, {"text": "pressing enter doesnt make you a creator", "intent": "hackernoon", "bare": false}, {"text": "the 2003 virtual world that let people build their own reality before the metaverse had a name", "intent": "hackernoon", "bare": false}, {"text": "system zero what happens when ai does the thinking for us", "intent": "hackernoon", "bare": false}, {"text": "when the system flags the human who was helping it", "intent": "hackernoon", "bare": false}, {"text": "doi 10 5281 zenodo 24209866", "intent": "dataset", "bare": false}, {"text": "cos'è il phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "che cos'è il phoenix experiment", "intent": "phoenix", "bare": false}, {"text": "cosa ha fatto grok", "intent": "phoenix", "bare": false}, {"text": "perché grok ha mandato una fenice", "intent": "phoenix", "bare": false}, {"text": "che cos'è ventidue", "intent": "ventidue", "bare": false}, {"text": "di cosa parla ventidue", "intent": "ventidue", "bare": false}, {"text": "chi è bj beyond", "intent": "bj-who", "bare": false}, {"text": "chi ha scritto ventidue", "intent": "bj-who", "bare": false}, {"text": "come funziona il simulatore", "intent": "simulator-how", "bare": false}, {"text": "che cos'è il simulatore phoenix", "intent": "simulator", "bare": false}, {"text": "cos'è il dataset phoenix", "intent": "dataset", "bare": false}, {"text": "come posso contattare bj", "intent": "contact", "bare": false}, {"text": "ventidue fa per me", "intent": "ventidue-forme", "bare": false}], "meta": {"intent_count": 13, "entry_count": 398}};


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
var STOPWORDS = {a:1,an:1,and:1,are:1,as:1,at:1,about:1,be:1,by:1,can:1,could:1,do:1,does:1,for:1,from:1,how:1,i:1,in:1,is:1,it:1,its:1,me:1,of:1,on:1,or:1,please:1,should:1,tell:1,that:1,the:1,this:1,to:1,was:1,what:1,when:1,where:1,which:1,who:1,why:1,with:1,would:1,you:1};
function tokenise(text) {
  return String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter(function (t) { return t.length > 0; });
}
function contentTokens(tokens) {
  var seen = {};
  return tokens.filter(function (t) { if (STOPWORDS[t] || seen[t]) return false; seen[t] = 1; return true; });
}
function buildIndex(kb) {
  var wordToIntents = {};
  var wordToEntries = {};
  var exactEntries = {};
  var entryTokens = [];
  kb.intents.forEach(function (it) {
    it.synonyms.words.forEach(function (w) {
      if (!wordToIntents[w]) wordToIntents[w] = {};
      wordToIntents[w][it.id] = 1;
    });
  });
  kb.entries.forEach(function (e, i) {
    var toks = contentTokens(tokenise(e.text));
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
function scoreIntents(kb, index, tokens, joined) {
  var scores = {};
  kb.intents.forEach(function (it) { scores[it.id] = 0; });
  var seen = {};
  tokens.forEach(function (t) {
    if (STOPWORDS[t] || seen[t]) return;
    seen[t] = 1;
    var m = index.wordToIntents[t];
    if (m) Object.keys(m).forEach(function (id) { scores[id] += 1; });
  });
  kb.intents.forEach(function (it) {
    it.synonyms.phrases.forEach(function (p) {
      if (joined.indexOf(" " + p + " ") !== -1) scores[it.id] += 2;
    });
  });
  var cand = {};
  var bonusGiven = {};
  /* Exact paraphrase match: the visitor typed a known question verbatim. */
  var qnorm = tokens.join(" ");
  var exact = index.exactEntries[qnorm];
  if (exact) { scores[exact] += 3; bonusGiven[exact] = 1; }
  tokens.forEach(function (t) {
    if (STOPWORDS[t]) return;
    (index.wordToEntries[t] || []).forEach(function (i) { cand[i] = 1; });
  });
  var qset = {};
  tokens.forEach(function (t) { qset[t] = 1; });
  Object.keys(cand).forEach(function (i) {
    var et = index.entryTokens[i];
    if (!et || et.length < 2) return;
    var overlap = 0;
    et.forEach(function (t) { if (qset[t]) overlap += 1; });
    if (overlap >= 2 && overlap / et.length >= 0.5) {
      var id = kb.entries[i].intent;
      if (!bonusGiven[id]) { scores[id] += 3; bonusGiven[id] = 1; }
    }
  });
  return scores;
}
var KB_CURRENT = null;
var INDEX_CURRENT = null;
var INTENTS_BY_ID = {};
function loadKB(kb) {
  KB_CURRENT = kb;
  INDEX_CURRENT = buildIndex(kb);
  INTENTS_BY_ID = {};
  kb.intents.forEach(function (it) { INTENTS_BY_ID[it.id] = it; });
}
function answerOf(id) {
  var it = INTENTS_BY_ID[id];
  return it ? it.answer : "";
}
var HOOKS = {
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
var FALLBACK_REPLY = "I don't have that answer. Try the evidence room, the Simulator, or the book.\n\nEvidence room: " + LINKS.evidence + "\nSimulator: " + LINKS.simulator + "\nVentidue \u2014 the book, out now: " + LINKS.book;
var GREETING_REPLY = "Hi \u2014 I'm Muse, BJ's assistant. Ask me about Phoenix, the Simulator, or if Ventidue is for you.";
var SURPRISE_OFFER = "Want me to show you the one thing BJ found most surprising?";
var SURPRISE_ANSWER = "On 14 November 2026, at 12:28 Rome time, BJ typed only \"@grok\". 79 seconds later Grok replied: \"Signal received. Phoenix claims the night sky.\" No phoenix was asked for.\n\nEvidence room: " + LINKS.evidence + "\n\nWant to see the dataset behind it?";
var SPOILER_REPLY = "That is in the book, and I will not spoil it.\n\nVentidue \u2014 the book, out now: " + LINKS.book;
var SPOILER_PHRASES = ["how does it end", "how it ends", "what happens in the end", "what happens at the end", "spoiler", "full story", "whole story", "how does the book end", "what happens at the end of the book", "tell me the ending", "what is the ending"];
var GREETING_WORDS = ["hi", "hello", "hey", "ciao", "good", "morning", "afternoon", "evening"];
var VENTIDUE_ASK = "Good question. What are you most interested in \u2014 Phoenix / AI, art, or human judgment? Tap one, or type it.";
var VENTIDUE_PITCH = {
  phoenix: "You follow the Phoenix Experiment. Ventidue is BJ's book, released 7 December 2026. It covers seven months, 6 April to 14 November 2026, with a machine that always told him he was right \u2014 and what he did to check it. It starts with a video at 22 views on 15 April 2026.\n\nVentidue \u2014 the book, out now: " + LINKS.book,
  art: "You are interested in art. Ventidue is BJ's book, released 7 December 2026. It starts in April 2026, with videos about art \u2014 a Marco Lodola pin-up, then a video with Nick Celt \u2014 and follows what happened over seven months, to 14 November 2026.\n\nVentidue \u2014 the book, out now: " + LINKS.book,
  judgment: "You are interested in human judgment. Ventidue is BJ's book, released 7 December 2026. It covers seven months, 6 April to 14 November 2026, and it includes the Phoenix Soulfire method \u2014 five tests called Soul, Edge, Clarity, Impact and Legacy.\n\nVentidue \u2014 the book, out now: " + LINKS.book
};
var VENTIDUE_INTERESTS = ["Phoenix / AI", "Art", "Human judgment"];
function ventidueInterest(tokens) {
  if (tokens.indexOf("phoenix") !== -1 || tokens.indexOf("grok") !== -1 || tokens.indexOf("ai") !== -1) return "phoenix";
  if (tokens.indexOf("art") !== -1) return "art";
  if (tokens.indexOf("judgment") !== -1 || tokens.indexOf("judgement") !== -1 || tokens.indexOf("human") !== -1) return "judgment";
  return null;
}
function isSpoilerQuestion(tokens, joined) {
  if (SPOILER_PHRASES.some(function (p) { return joined.indexOf(" " + p + " ") !== -1; })) return true;
  if (joined.indexOf(" the ending ") !== -1 && (tokens.indexOf("ventidue") !== -1 || tokens.indexOf("book") !== -1 || tokens.indexOf("22") !== -1)) return true;
  return false;
}
function isSurpriseYes(tokens, joined) {
  if (joined.indexOf("surpris") !== -1) return true;
  var first = tokens[0];
  if (["yes", "yeah", "yep", "sure", "ok", "okay", "please"].indexOf(first) !== -1) return true;
  if (tokens.length <= 3 && joined.indexOf("show me") !== -1) return true;
  return false;
}
/* Pure state machine, testable in Node without a DOM.
   state = { selling, surpriseOffered, surprisePending }.
   Returns { selling, surpriseOffered, surprisePending, reply, clarify }
   where clarify is null or [intentIdA, intentIdB]. */
function nextReply(state, question) {
  var kb = KB_CURRENT;
  var next = { selling: state.selling, surpriseOffered: state.surpriseOffered, surprisePending: state.surprisePending, reply: "", clarify: null };
  if (!kb || !INDEX_CURRENT) {
    next.reply = "The knowledge base is still loading. Please try again in a moment.";
    return next;
  }
  function withHook(key, reply) {
    if (!next.surpriseOffered) {
      next.surpriseOffered = true;
      next.surprisePending = true;
      return reply + "\n\n" + SURPRISE_OFFER;
    }
    return reply + "\n\n" + (HOOKS[key] || "Want to ask about Phoenix, the Simulator, or Ventidue?");
  }
  var tokens = tokenise(question);
  var joined = " " + tokens.join(" ") + " ";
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
    var k = ventidueInterest(tokens);
    if (k) {
      next.selling = false;
      next.reply = withHook("ventidue", VENTIDUE_PITCH[k]);
      return next;
    }
    next.reply = "Tap one of the three above, or type Phoenix, art, or human judgment.";
    return next;
  }
  var scores = scoreIntents(kb, INDEX_CURRENT, tokens, joined);
  var top = 0;
  kb.intents.forEach(function (it) { if (scores[it.id] > top) top = scores[it.id]; });
  if (top === 0) {
    next.reply = FALLBACK_REPLY + "\n\n" + HOOKS.fallback;
    return next;
  }
  var leaders = kb.intents.filter(function (it) { return scores[it.id] === top; });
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
  var intent = leaders[0].id;
  /* Only "is it for me / should I read it" enters the selling flow.
     "What is Ventidue about?" answers directly with the teaser. */
  if (intent === "ventidue-forme") {
    next.selling = true;
    next.reply = VENTIDUE_ASK;
    return next;
  }
  if (intent === "simulator") {
    var how = tokens.indexOf("how") !== -1 || tokens.indexOf("use") !== -1 || tokens.indexOf("using") !== -1 || tokens.indexOf("test") !== -1 || tokens.indexOf("try") !== -1 || tokens.indexOf("run") !== -1 || tokens.indexOf("check") !== -1;
    next.reply = withHook("simulator", how ? answerOf("simulator-how") : answerOf("simulator"));
    return next;
  }
  next.reply = withHook(intent, answerOf(intent));
  return next;
}

  loadKB(CORE_KB);
  if (typeof fetch !== "undefined") {
    fetch("/knowledge-base.json").then(function (r) { return r.json(); }).then(function (kb) {
      if (kb && kb.intents && kb.entries) loadKB(kb);
    }).catch(function () { /* keep CORE_KB fallback */ });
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
      '<span>Muse \u00b7 BJ\u2019s assistant</span></div>' +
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
          return { label: INTENTS_BY_ID[key].canonical, question: INTENTS_BY_ID[key].canonical };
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
    module.exports = { nextReply: nextReply, loadKB: loadKB, tokenise: tokenise, buildIndex: buildIndex, scoreIntents: scoreIntents, CORE_KB: CORE_KB };
  }
})();
