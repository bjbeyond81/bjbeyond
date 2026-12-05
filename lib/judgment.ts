/**
 * The Judgment Layer filter, ported verbatim from public/judgment/index.html
 * so /tool/ and /judgment/ give the same score for the same text. Change the
 * rules in both places, or not at all.
 */
export interface Sample { text: string; lower: string; words: string[]; sentences: string[]; firstPerson: number }
export interface Rule { id: number; label: string; weight: number; test: (s: Sample) => boolean }

export const EXAMPLES = {
  farmed: "Excited to announce my journey into the AI art space. In today's fast-paced world, creativity knows no bounds. Let's unlock your potential together. Drop a fire if you agree.",
  mine: 'I wrote four words. No generate. No imagine. Three images came back unasked. The signal was enough. I still decide which one stands.',
  model: 'Art in the age of AI is a profound dance between human intuition and machine capability, inviting us to reimagine creativity while staying true to our authentic selves.',
} as const;
export type ExampleKey = keyof typeof EXAMPLES;

export const RULES: readonly Rule[] = [
    { id: 1, label: "Launch-post opener", weight: 16, test: (s: Sample) => s.lower.includes("excited to announce") },
    { id: 2, label: "Journey framing", weight: 10, test: (s: Sample) => s.lower.includes("my journey") },
    { id: 3, label: "Fast-paced cliché", weight: 14, test: (s: Sample) => s.lower.includes("fast-paced") },
    { id: 4, label: "No-bounds cliché", weight: 14, test: (s: Sample) => s.lower.includes("no bounds") },
    { id: 5, label: "Potential CTA", weight: 16, test: (s: Sample) => s.lower.includes("unlock your potential") },
    { id: 6, label: "Engagement bait", weight: 14, test: (s: Sample) => s.lower.includes("drop a fire") || s.lower.includes("drop a 🔥") },
    { id: 7, label: "Agreement bait", weight: 8, test: (s: Sample) => s.lower.includes("if you agree") },
    { id: 8, label: "Today's opener", weight: 10, test: (s: Sample) => s.lower.includes("in today's") },
    { id: 9, label: "Profound metaphor", weight: 12, test: (s: Sample) => s.lower.includes("profound") },
    { id: 10, label: "Reimagine verb", weight: 10, test: (s: Sample) => s.lower.includes("reimagine") },
    { id: 11, label: "Authentic-self close", weight: 12, test: (s: Sample) => /authentic self/.test(s.lower) },
    { id: 12, label: "Inviting-us cadence", weight: 10, test: (s: Sample) => s.lower.includes("inviting us") },
    { id: 13, label: "Staying-true close", weight: 8, test: (s: Sample) => s.lower.includes("staying true") },
    { id: 14, label: "Stock conclusion", weight: 10, test: (s: Sample) => s.lower.includes("in conclusion") },
    { id: 15, label: "Stock summary", weight: 10, test: (s: Sample) => s.lower.includes("to summarize") || s.lower.includes("in summary") },
    { id: 16, label: "Worth-noting filler", weight: 10, test: (s: Sample) => s.lower.includes("worth noting") },
    { id: 17, label: "Crucial filler", weight: 8, test: (s: Sample) => /\bcrucial\b/.test(s.lower) },
    { id: 18, label: "Important-to-note filler", weight: 10, test: (s: Sample) => s.lower.includes("important to note") },
    { id: 19, label: "Stock contrast", weight: 8, test: (s: Sample) => s.lower.includes("on the other hand") },
    { id: 20, label: "Takeaways framing", weight: 10, test: (s: Sample) => s.lower.includes("key takeaway") },
    { id: 21, label: "Delve", weight: 9, test: (s: Sample) => /\bdelve\b/.test(s.lower) },
    { id: 22, label: "Tapestry", weight: 9, test: (s: Sample) => /\btapestry\b/.test(s.lower) },
    { id: 23, label: "Realm", weight: 8, test: (s: Sample) => /\brealm\b/.test(s.lower) },
    { id: 24, label: "Testament", weight: 8, test: (s: Sample) => /\btestament\b/.test(s.lower) },
    { id: 25, label: "Leverage", weight: 7, test: (s: Sample) => /\bleverage\b/.test(s.lower) },
    { id: 26, label: "Landscape", weight: 7, test: (s: Sample) => /\blandscape\b/.test(s.lower) },
    { id: 27, label: "Pivotal", weight: 7, test: (s: Sample) => /\bpivotal\b/.test(s.lower) },
    { id: 28, label: "Underscore", weight: 7, test: (s: Sample) => /\bunderscore\b/.test(s.lower) },
    { id: 29, label: "Moreover", weight: 6, test: (s: Sample) => /\bmoreover\b/.test(s.lower) },
    { id: 30, label: "Furthermore", weight: 6, test: (s: Sample) => /\bfurthermore\b/.test(s.lower) },
    { id: 31, label: "Additionally", weight: 6, test: (s: Sample) => /\badditionally\b/.test(s.lower) },
    { id: 32, label: "Consequently", weight: 6, test: (s: Sample) => /\bconsequently\b/.test(s.lower) },
    { id: 33, label: "Nevertheless", weight: 6, test: (s: Sample) => /\bnevertheless\b/.test(s.lower) },
    { id: 34, label: "Dive-in opener", weight: 10, test: (s: Sample) => s.lower.includes("dive into") || s.lower.includes("let's dive") },
    { id: 35, label: "End-of-the-day close", weight: 8, test: (s: Sample) => s.lower.includes("at the end of the day") },
    { id: 36, label: "Game-changer", weight: 9, test: (s: Sample) => s.lower.includes("game-changer") || s.lower.includes("game changer") },
    { id: 37, label: "Not-only pivot", weight: 7, test: (s: Sample) => s.lower.includes("not only") },
    { id: 38, label: "Polish verb", weight: 7, test: (s: Sample) => /\b(seamless|robust|elevate)\b/.test(s.lower) },
    { id: 39, label: "Age-of framing", weight: 8, test: (s: Sample) => s.lower.includes("in the age of") || s.lower.includes("in the era of") },
    { id: 40, label: "Human-machine pairing", weight: 10, test: (s: Sample) => s.lower.includes("human intuition") && s.lower.includes("machine") },
    { id: 41, label: "Uniform sentence length", weight: 8, test: (s: Sample) => {
        if (s.sentences.length < 4) return false;
        const lengths = s.sentences.map(x => x.length);
        const avg = lengths.reduce((a, b) => a + b, 0) / lengths.length;
        const variance = lengths.reduce((sum, len) => sum + (len - avg) ** 2, 0) / lengths.length;
        return variance < 280 && avg > 40;
    } },
    { id: 42, label: "No first person in a long paste", weight: 8, test: (s: Sample) => s.firstPerson === 0 && s.words.length > 45 }
];

export type Verdict = 'machine' | 'mixed' | 'human';
export interface Analysis { score: number; human: number; confidence: number; verdict: Verdict; hits: readonly Rule[] }

export function analyze(input: string): Analysis {
  const text = input.trim();
  const lower = text.toLowerCase();
  const words = lower.match(/\b[a-z0-9']+\b/g) || [];
  const sentences = text.split(/[.!?]+/).map((s) => s.trim()).filter((s) => s.length > 2);
  const sample: Sample = { text, lower, words, sentences, firstPerson: (lower.match(/\bi\b/g) || []).length };

  const hits = RULES.filter((rule) => rule.test(sample));
  let score = 4 + hits.reduce((sum, rule) => sum + rule.weight, 0);
  if (hits.length >= 4) score += 12;
  if (sample.firstPerson >= 1) score -= 14;
  if (sample.firstPerson >= 2) score -= 8;
  const fragments = sentences.filter((s) => s.split(/\s+/).length <= 5).length;
  if (fragments >= 2) score -= 12;
  if ((text.match(/\d+/) || []).length >= 1 && sample.firstPerson >= 1) score -= 6;
  if (text.includes('?')) score -= 4;
  score = Math.max(2, Math.min(98, Math.round(score)));

  const human = 100 - score;
  const confidence = Math.round(Math.max(42, Math.min(90, 46 + hits.length * 5 + Math.min(words.length, 80) / 8)));
  const verdict: Verdict = score >= 68 ? 'machine' : score >= 40 ? 'mixed' : 'human';
  return { score, human, confidence, verdict, hits };
}
