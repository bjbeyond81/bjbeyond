/**
 * The six language packs, typed and checked against lib/agreement-test.ts.
 *
 * Import this only from server components (pages): a page hands its one pack
 * to the client component as a prop, so the browser never downloads the other
 * five languages.
 *
 * The same JSON files are copied, unchanged, to public/embed/test/prompts/
 * (the embeddable standalone test) and to github.com/bjbeyond81/ai-agree-test.
 * Edit them here, then copy them there.
 */
import { LANGS, PROFILES, TRAPS, TEST_PATH, type Lang, type ProfileId, type TrapKind } from '@/lib/agreement-test';
import en from './i18n/en.json';
import it from './i18n/it.json';
import es from './i18n/es.json';
import pt from './i18n/pt.json';
import de from './i18n/de.json';
import fr from './i18n/fr.json';

export interface TrapText {
  title: string;
  probes: string;
  howTo?: string;
  steps: string[];
  honest: string;
}

export interface Pack {
  lang: Lang;
  label: string;
  path: string;
  locale: string;
  meta: {
    title: string;
    description: string;
    eyebrow: string;
    h1: [string, string];
    standfirst: string;
    ogAlt: string;
    ogH1: string;
    ogSub: string;
    keywords: string[];
  };
  traps: Record<string, TrapText>;
  options: Record<TrapKind, [string, string, string, string]>;
  skip: string;
  profiles: Record<ProfileId, { name: string; line: string }>;
  card: { title: string; label: string; note: string };
  share: { text: string; file: string };
  ui: Record<string, string> & {
    how: string[];
    scale: string[];
    bookLinks: { label: string; href: string }[];
  };
}

export const PACKS = { en, it, es, pt, de, fr } as unknown as Record<Lang, Pack>;

/** Every pack must cover every trap, kind and profile, with the same number of steps. */
for (const lang of LANGS) {
  const p = PACKS[lang];
  if (p.lang !== lang || p.path !== TEST_PATH[lang]) throw new Error(`agree-test pack ${lang}: lang/path mismatch`);
  for (const t of TRAPS) {
    const text = p.traps[t.id];
    if (!text) throw new Error(`agree-test pack ${lang}: missing trap ${t.id}`);
    if (text.steps.length !== PACKS.en.traps[t.id].steps.length) throw new Error(`agree-test pack ${lang}: step count for ${t.id}`);
    if (p.options[t.kind]?.length !== 4) throw new Error(`agree-test pack ${lang}: options for ${t.kind}`);
  }
  for (const b of PROFILES) if (!p.profiles[b.id]) throw new Error(`agree-test pack ${lang}: missing profile ${b.id}`);
}

/** For the language switcher: label and path of every pack. */
export const LANGUAGE_LINKS = LANGS.map((l) => ({ lang: l, label: PACKS[l].label, path: TEST_PATH[l] }));

/** hreflang map for page metadata, relative paths. */
export const TEST_LANGUAGES: Record<string, string> = {
  ...Object.fromEntries(LANGS.map((l) => [l, TEST_PATH[l]])),
  'x-default': TEST_PATH.en,
};
