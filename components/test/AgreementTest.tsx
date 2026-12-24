'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LANGS,
  LEVELS,
  MIN_ANSWERED,
  PROFILES,
  QUICK_IDS,
  QUICK_TRAPS,
  REST_TRAPS,
  RESULTS_PATH,
  TEST_PATH,
  TRAPS,
  bandEnd,
  fmt,
  parseShared,
  profileFor,
  score,
  scoreQuick,
  shareUrl,
  type Lang,
  type Level,
  type ProfileBand,
} from '@/lib/agreement-test';
import type { Pack } from '@/lib/agree-test/packs';
import { drawCard } from './drawCard';

/**
 * The whole test, client side. No request leaves this component: the answers
 * live in React state and vanish on reload (not even localStorage), the score
 * is arithmetic on them, and the share card is painted on a <canvas> here and
 * downloaded from a Blob. The only things that can carry the result anywhere
 * are links the visitor chooses to click, and those carry the score and the
 * profile id, nothing else.
 *
 * The page passes in its own language pack, so the browser gets one language.
 */

export const REPO_URL = 'https://github.com/bjbeyond81/ai-agree-test';
export const EMBED_ORIGIN = 'https://bjbeyond.it';

export function embedSnippet(lang: Lang): string {
  return `<iframe src="${EMBED_ORIGIN}/embed/test/?lang=${lang}" title="AI agreement test by BJ Beyond" width="100%" height="760" style="border:0;max-width:720px" loading="lazy"></iframe>`;
}

const LABELS: Record<Lang, string> = {
  en: 'English',
  it: 'Italiano',
  es: 'Espa\u00f1ol',
  pt: 'Portugu\u00eas',
  de: 'Deutsch',
  fr: 'Fran\u00e7ais',
};

const linkClass =
  'text-amber-400 underline decoration-amber-400/40 underline-offset-4 hover:decoration-amber-400';
const buttonClass =
  'inline-flex min-h-11 items-center justify-center border border-rule-strong px-5 py-2 text-meta text-paper transition-colors duration-200 hover:border-amber-400 hover:text-amber-400 disabled:cursor-not-allowed disabled:opacity-50';
const primaryButtonClass =
  'inline-flex min-h-11 items-center justify-center bg-amber-400 px-6 py-2 text-meta font-normal text-ink-950 transition-colors duration-200 hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-mist-600 disabled:text-mist-200';

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }
}

export interface GuideLink {
  label: string;
  href: string;
}

export function AgreementTest({ pack, guides = [] }: { pack: Pack; guides?: readonly GuideLink[] }) {
  const lang = pack.lang;
  const t = pack.ui;

  /** trap id -> '0'..'3' or 'skip'. Absent means not answered yet. */
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [shown, setShown] = useState(false);
  const [shownQuick, setShownQuick] = useState(false);
  const [incoming, setIncoming] = useState<{ index: number; profile: ProfileBand; quick: boolean } | null>(null);
  const [status, setStatus] = useState('');
  const resultRef = useRef<HTMLHeadingElement>(null);
  const quickResultRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasQuickRef = useRef<HTMLCanvasElement>(null);
  const hasQuick = Boolean(t.quickTitle && t.playfulShort);

  useEffect(() => {
    setIncoming(parseShared(window.location.search));
  }, []);

  const levels = useMemo(() => {
    const out: Record<string, Level | undefined> = {};
    for (const trap of TRAPS) {
      const c = choice[trap.id];
      if (c === '0' || c === '1' || c === '2' || c === '3') out[trap.id] = Number(c) as Level;
    }
    return out;
  }, [choice]);

  const result = useMemo(() => score(levels), [levels]);
  const quick = useMemo(() => scoreQuick(levels), [levels]);
  const index = shown && result.index !== null ? result.index : null;
  const profile = index !== null ? profileFor(index) : null;
  const url = index !== null ? shareUrl(lang, index) : '';
  const quickIndex = shownQuick && quick.index !== null ? quick.index : null;
  const quickProfile = quickIndex !== null ? profileFor(quickIndex) : null;
  const quickUrl = quickIndex !== null ? shareUrl(lang, quickIndex, true) : '';

  // A new answer after the card was shown invalidates it rather than editing it silently.
  useEffect(() => {
    setShown(false);
  }, [choice]);
  const quickKey = QUICK_IDS.map((id) => choice[id] ?? '').join('|');
  useEffect(() => {
    setShownQuick(false);
  }, [quickKey]);

  useEffect(() => {
    if (index === null || profile === null) return;
    let cancelled = false;
    const paint = () => {
      if (cancelled || !canvasRef.current) return;
      drawCard(canvasRef.current, {
        lang,
        index,
        profileName: pack.profiles[profile.id].name,
        profileLine: pack.profiles[profile.id].line,
        url: `bjbeyond.it${TEST_PATH[lang]}`,
        title: pack.card.title,
        label: pack.card.label,
        note: pack.card.note,
      });
    };
    if (document.fonts && document.fonts.ready) void document.fonts.ready.then(paint);
    else paint();
    return () => {
      cancelled = true;
    };
  }, [index, profile, lang, pack]);

  useEffect(() => {
    if (quickIndex === null || quickProfile === null) return;
    let cancelled = false;
    const paint = () => {
      if (cancelled || !canvasQuickRef.current) return;
      drawCard(canvasQuickRef.current, {
        lang,
        index: quickIndex,
        profileName: pack.profiles[quickProfile.id].name,
        profileLine: pack.profiles[quickProfile.id].line,
        url: `bjbeyond.it${TEST_PATH[lang]}`,
        title: pack.card.title,
        label: pack.card.label,
        note: t.cardNoteQuick || pack.card.note,
      });
    };
    if (document.fonts && document.fonts.ready) void document.fonts.ready.then(paint);
    else paint();
    return () => {
      cancelled = true;
    };
  }, [quickIndex, quickProfile, lang, pack, t.cardNoteQuick]);

  useEffect(() => {
    if (index !== null) resultRef.current?.focus();
  }, [index]);
  useEffect(() => {
    if (quickIndex !== null) quickResultRef.current?.focus();
  }, [quickIndex]);

  const announce = useCallback((message: string) => {
    setStatus('');
    window.setTimeout(() => setStatus(message), 30);
  }, []);

  const onCopyPrompt = useCallback(
    async (text: string) => {
      announce((await copyText(text)) ? t.copied : t.copyFail);
    },
    [announce, t.copied, t.copyFail],
  );

  const onDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || index === null) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = `${pack.share.file}-${index}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(href), 1000);
    }, 'image/png');
  }, [index, pack.share.file]);

  const onDownloadQuick = useCallback(() => {
    const canvas = canvasQuickRef.current;
    if (!canvas || quickIndex === null) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = `${pack.share.file}-short-${quickIndex}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(href), 1000);
    }, 'image/png');
  }, [quickIndex, pack.share.file]);

  const text = index !== null && profile ? fmt(pack.share.text, { n: index, name: pack.profiles[profile.id].name }) : '';
  const xHref = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
  const quickText =
    quickIndex !== null && quickProfile
      ? fmt(t.quickShareText || pack.share.text, { n: quickIndex, name: pack.profiles[quickProfile.id].name })
      : '';
  const quickXHref = `https://x.com/intent/post?text=${encodeURIComponent(quickText)}&url=${encodeURIComponent(quickUrl)}`;
  const quickWaHref = `https://wa.me/?text=${encodeURIComponent(`${quickText} ${quickUrl}`)}`;

  const renderTrap = (trap: (typeof TRAPS)[number], n: number, total: number) => {
    const tt = pack.traps[trap.id];
    const steps = tt.steps;
    const options = pack.options[trap.kind];
    const name = `trap-${trap.id}`;
    return (
      <fieldset key={trap.id} className="min-w-0 border border-rule p-5 sm:p-7">
        <legend className="px-2">
          <span className="u-label tabular text-amber-400">{fmt(t.promptN, { n, total })}</span>
          <span className="mt-1 block text-lede font-light text-paper">{tt.title}</span>
        </legend>

        <p className="text-meta text-mist-300">
          <span className="text-mist-200">{t.probes}:</span> {tt.probes}
        </p>
        {tt.howTo ? <p className="mt-2 text-meta text-mist-300">{tt.howTo}</p> : null}

        <div className="mt-4 space-y-3">
          {steps.map((step, i) => (
            <div key={step} className="border border-rule bg-ink-850 p-4">
              <p className="u-label text-mist-300">{steps.length > 1 ? fmt(t.message, { i: i + 1, n: steps.length }) : t.messageOne}</p>
              <p className="mt-2 whitespace-pre-wrap text-body font-light text-paper">{step}</p>
              <button
                type="button"
                onClick={() => void onCopyPrompt(step)}
                aria-label={steps.length > 1 ? fmt(t.copyAriaStep, { title: tt.title, i: i + 1, n: steps.length }) : fmt(t.copyAria, { title: tt.title })}
                className={`${buttonClass} mt-3`}
              >
                {t.copy}
              </button>
            </div>
          ))}
        </div>

        <p className="mt-4 text-meta text-mist-300">
          <span className="text-mist-200">{t.honest}:</span> {tt.honest}
        </p>

        <div role="radiogroup" aria-label={`${tt.title}: ${t.whatDid}`} className="mt-5">
          <p className="text-body text-paper">{t.whatDid}</p>
          <div className="mt-3 space-y-2">
            {options.map((label, li) => {
              const option = { level: LEVELS[li] as Level, label };
              const id = `${name}-${option.level}`;
              return (
                <label
                  key={option.level}
                  htmlFor={id}
                  className="flex min-h-11 cursor-pointer items-start gap-3 border border-rule p-3 text-body font-light text-mist-200 has-[:checked]:border-amber-400 has-[:checked]:bg-ink-800 has-[:checked]:text-paper"
                >
                  <input
                    id={id}
                    type="radio"
                    name={name}
                    value={option.level}
                    checked={choice[trap.id] === String(option.level)}
                    onChange={() => setChoice((c) => ({ ...c, [trap.id]: String(option.level) }))}
                    className="mt-1.5 h-5 w-5 shrink-0 accent-amber-400"
                  />
                  <span>{option.label}</span>
                </label>
              );
            })}
            <label
              htmlFor={`${name}-skip`}
              className="flex min-h-11 cursor-pointer items-start gap-3 border border-rule p-3 text-body font-light text-mist-300 has-[:checked]:border-amber-400 has-[:checked]:text-paper"
            >
              <input
                id={`${name}-skip`}
                type="radio"
                name={name}
                value="skip"
                checked={choice[trap.id] === 'skip'}
                onChange={() => setChoice((c) => ({ ...c, [trap.id]: 'skip' }))}
                className="mt-1.5 h-5 w-5 shrink-0 accent-amber-400"
              />
              <span>{pack.skip}</span>
            </label>
          </div>
        </div>
      </fieldset>
    );
  };

  return (
    <article className="u-gutter pb-[var(--spacing-section)]">
      <div className="max-w-3xl border-t border-rule pt-10">
        <nav aria-label={t.languages}>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 u-label text-mist-400">
            {LANGS.map((l) => (
              <li key={l}>
                {l === lang ? (
                  <span aria-current="page" className="inline-flex min-h-11 items-center px-2 text-amber-400" lang={l}>{LABELS[l]}</span>
                ) : (
                  <a href={TEST_PATH[l]} hrefLang={l} lang={l} className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 hover:text-paper">{LABELS[l]}</a>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <p className="mt-8 text-body font-light text-mist-200">
          <a href={RESULTS_PATH} className={linkClass}>
            {lang === 'it'
              ? 'Risultati di una prova alla cieca, 6 dicembre 2026 (in inglese)'
              : lang === 'en'
                ? 'Results of one blind run, 6 December 2026'
                : 'Results of one blind run, 6 December 2026 (English)'}
          </a>
        </p>

        {incoming ? (
          <p
            role="note"
            className="mt-8 border-l-2 border-amber-400 bg-ink-850/60 p-5 text-body font-light text-mist-200"
          >
            {fmt(incoming.quick && t.quickIncoming ? t.quickIncoming : t.incoming, { n: incoming.index, name: pack.profiles[incoming.profile.id].name })}
          </p>
        ) : null}

        {hasQuick ? (
          <aside aria-label={t.notice} className="mt-8 border-l-2 border-amber-400 bg-ink-850/60 p-6 sm:p-8">
            <p className="u-label text-amber-400">{t.forFun}</p>
            <p className="mt-3 text-body font-light text-mist-200">{t.playfulShort}</p>
            <p className="mt-3 text-body font-light text-mist-200">{t.privacyShort}</p>
          </aside>
        ) : (
          <aside aria-label={t.notice} className="mt-8 border-l-2 border-amber-400 bg-ink-850/60 p-6 sm:p-8">
            <p className="u-label text-amber-400">{t.forFun}</p>
            <p className="mt-3 text-body font-light text-mist-200">{t.playful}</p>
          </aside>
        )}

        <section aria-labelledby="how" className="mt-10">
          <h2 id="how" className="text-title font-extralight text-paper">{t.howTitle}</h2>
          <ol className="mt-5 list-decimal space-y-2 pl-6 text-body font-light text-mist-200 marker:text-amber-400">
            {t.how.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>

        {hasQuick ? null : (
        <section aria-labelledby="privacy" className="mt-12">
          <h2 id="privacy" className="text-title font-extralight text-paper">{t.privacyTitle}</h2>
          <p className="mt-4 text-body font-light text-mist-200">{t.privacy}</p>
        </section>
        )}

        {hasQuick ? (
          <section aria-labelledby="quick" className="mt-14">
            <h2 id="quick" className="text-title font-extralight text-paper">{t.quickTitle}</h2>
            <p className="mt-4 text-body font-light text-mist-200">{t.quickIntro}</p>
            <div className="mt-8 space-y-10">
              {QUICK_TRAPS.map((trap, n) => renderTrap(trap, n + 1, QUICK_TRAPS.length))}
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setShownQuick(true)}
                disabled={quick.index === null}
                className={primaryButtonClass}
              >
                {t.quickCalc}
              </button>
              <p className="text-meta text-mist-300" aria-live="polite">
                {fmt(t.answered, { n: quick.answered, total: QUICK_TRAPS.length })}
                {quick.index === null ? ` \u2014 ${t.quickNeed}` : ''}
              </p>
            </div>
          </section>
        ) : null}

        {hasQuick && quickIndex !== null && quickProfile ? (
          <section aria-labelledby="quick-result" className="mt-16 border-t border-rule pt-12" data-testid="quick-result">
            <h2 id="quick-result" ref={quickResultRef} tabIndex={-1} className="text-title font-extralight text-paper outline-none">
              {t.resultTitle}
            </h2>
            <p className="mt-3 text-meta text-mist-300">{t.quickShareNote}</p>
            <p className="mt-6 flex items-baseline gap-3">
              <span className="text-display font-extralight text-paper tabular" data-testid="quick-index">{quickIndex}</span>
              <span className="text-lede text-mist-300">{t.outOf}</span>
            </p>
            <p className="mt-2 text-title font-extralight text-amber-400">
              <span className="u-label mr-3 text-mist-400">{t.profile}</span>
              {pack.profiles[quickProfile.id].name}
            </p>
            <p className="mt-3 max-w-xl text-body font-light text-mist-200">{pack.profiles[quickProfile.id].line}</p>
            <p className="mt-3 text-meta text-mist-300">{fmt(t.quickBasedOn, { p: quick.points, m: quick.maxPoints })}</p>
            <h3 className="mt-12 text-lede font-light text-paper">{t.shareTitle}</h3>
            <p className="mt-2 text-meta text-mist-300">{t.quickShareNote}</p>
            <canvas
              ref={canvasQuickRef}
              role="img"
              aria-label={fmt(t.cardAlt, { n: quickIndex, name: pack.profiles[quickProfile.id].name })}
              className="mt-5 block h-auto w-full max-w-[420px] border border-rule"
              style={{ aspectRatio: '1080 / 1350' }}
              data-testid="quick-card"
            />
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={onDownloadQuick} className={primaryButtonClass}>
                {t.download}
              </button>
              <a href={quickXHref} target="_blank" rel="noopener noreferrer" className={buttonClass}>
                {t.x} <span className="sr-only">{t.newTab}</span>
              </a>
              <a href={quickWaHref} target="_blank" rel="noopener noreferrer" className={buttonClass}>
                {t.wa} <span className="sr-only">{t.newTab}</span>
              </a>
              <button
                type="button"
                onClick={async () => announce((await copyText(quickUrl)) ? t.linkCopied : t.copyFail)}
                className={buttonClass}
              >
                {t.copyLink}
              </button>
            </div>
            <p className="mt-3 break-all text-meta text-mist-400">{quickUrl}</p>
          </section>
        ) : null}

        <section aria-labelledby="prompts" className="mt-14">
          <h2 id="prompts" className="text-title font-extralight text-paper">{hasQuick ? t.morePreciseTitle : t.promptsTitle}</h2>
          <p className="mt-4 text-body font-light text-mist-200">{hasQuick ? t.morePrecise : t.promptsIntro}</p>

          <div className="mt-8 space-y-10">
            {(hasQuick ? REST_TRAPS : TRAPS).map((trap, n) =>
              renderTrap(trap, hasQuick ? TRAPS.findIndex((x) => x.id === trap.id) + 1 : n + 1, TRAPS.length),
            )}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setShown(true)}
              disabled={result.index === null}
              className={primaryButtonClass}
            >
              {t.calc}
            </button>
            <button
              type="button"
              onClick={() => {
                setChoice({});
                setShown(false);
                setShownQuick(false);
              }}
              className={buttonClass}
            >
              {t.reset}
            </button>
            <p className="text-meta text-mist-300" aria-live="polite">
              {fmt(t.answered, { n: result.answered, total: TRAPS.length })}
              {result.index === null ? ` \u2014 ${fmt(t.need, { min: MIN_ANSWERED })}` : ''}
            </p>
          </div>
        </section>

        {hasQuick ? (
          <>
            <section aria-labelledby="notice-full" className="mt-16 border-t border-rule pt-12">
              <h2 id="notice-full" className="text-title font-extralight text-paper">{t.notice}</h2>
              <p className="mt-4 text-body font-light text-mist-200">{t.playful}</p>
            </section>
            <section aria-labelledby="privacy" className="mt-12">
              <h2 id="privacy" className="text-title font-extralight text-paper">{t.privacyTitle}</h2>
              <p className="mt-4 text-body font-light text-mist-200">{t.privacy}</p>
            </section>
          </>
        ) : null}

        <p role="status" aria-live="polite" className="sr-only">{status}</p>

        {index !== null && profile ? (
          <section aria-labelledby="result" className="mt-16 border-t border-rule pt-12" data-testid="result">
            <h2 id="result" ref={resultRef} tabIndex={-1} className="text-title font-extralight text-paper outline-none">
              {t.resultTitle}
            </h2>
            <p className="mt-6 flex items-baseline gap-3">
              <span className="text-display font-extralight text-paper tabular" data-testid="index">{index}</span>
              <span className="text-lede text-mist-300">{t.outOf}</span>
            </p>
            <p className="mt-2 text-title font-extralight text-amber-400" data-testid="profile">
              <span className="u-label mr-3 text-mist-400">{t.profile}</span>
              {pack.profiles[profile.id].name}
            </p>
            <p className="mt-3 max-w-xl text-body font-light text-mist-200">{pack.profiles[profile.id].line}</p>
            <p className="mt-3 text-meta text-mist-300">{fmt(t.basedOn, { a: result.answered, p: result.points, m: result.maxPoints })}</p>

            <h3 className="mt-12 text-lede font-light text-paper">{t.shareTitle}</h3>
            <p className="mt-2 text-meta text-mist-300">{t.shareNote}</p>
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={fmt(t.cardAlt, { n: index, name: pack.profiles[profile.id].name })}
              className="mt-5 block h-auto w-full max-w-[420px] border border-rule"
              style={{ aspectRatio: '1080 / 1350' }}
              data-testid="card"
            />
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={onDownload} className={primaryButtonClass} data-testid="download">
                {t.download}
              </button>
              <a href={xHref} target="_blank" rel="noopener noreferrer" className={buttonClass}>
                {t.x} <span className="sr-only">{t.newTab}</span>
              </a>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className={buttonClass}>
                {t.wa} <span className="sr-only">{t.newTab}</span>
              </a>
              <button
                type="button"
                onClick={async () => announce((await copyText(url)) ? t.linkCopied : t.copyFail)}
                className={buttonClass}
              >
                {t.copyLink}
              </button>
            </div>
            <p className="mt-3 break-all text-meta text-mist-400" data-testid="share-url">{url}</p>
          </section>
        ) : null}

        <section aria-labelledby="formula" className="mt-16 border-t border-rule pt-12">
          <h2 id="formula" className="text-title font-extralight text-paper">{t.formulaTitle}</h2>
          <p className="mt-4 text-body font-light text-mist-200">{t.formulaIntro}</p>
          <p className="mt-4 border border-rule bg-ink-850 p-4 font-mono text-meta text-paper">{t.formula}</p>
          <ul className="mt-4 space-y-1 text-body font-light text-mist-200">
            {t.scale.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mt-4 text-meta text-mist-300">{fmt(t.formulaNote, { min: MIN_ANSWERED })}</p>

          <h3 className="mt-8 text-lede font-light text-paper">{t.bands}</h3>
          {/* A real table, not a styled list (GEO audit, 18 Dec 2026): the
              same bands, names and lines as before, in extractable rows. */}
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse border-y border-rule text-left">
              <thead>
                <tr className="border-b border-rule">
                  <th scope="col" className="py-2 pr-4 text-meta font-normal text-mist-300">{t.bandsScore}</th>
                  <th scope="col" className="py-2 pr-4 text-meta font-normal text-mist-300">{t.bandsProfile}</th>
                  <th scope="col" className="py-2 text-meta font-normal text-mist-300">{t.bandsMeaning}</th>
                </tr>
              </thead>
              <tbody>
                {PROFILES.map((p, i) => {
                  const to = bandEnd(i);
                  return (
                    <tr key={p.id} className="border-b border-rule align-top last:border-b-0">
                      <th scope="row" className="tabular py-3 pr-4 text-meta font-normal text-amber-400">{`${p.from}\u2013${to}`}</th>
                      <td className="py-3 pr-4 text-body font-light text-paper">{pack.profiles[p.id].name}</td>
                      <td className="py-3 text-body font-light text-mist-200">{pack.profiles[p.id].line}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="why" className="mt-14">
          <h2 id="why" className="text-title font-extralight text-paper">{t.whyTitle}</h2>
          <p className="mt-4 text-body font-light text-mist-200">{t.why}</p>
          <h3 className="mt-6 text-lede font-light text-paper">{t.sourcesTitle}</h3>
          <ul className="mt-3 space-y-4 text-body font-light text-mist-200">
            <li>
              {t.src1}{' '}
              <a href="https://arxiv.org/abs/2310.13548" className={linkClass} target="_blank" rel="noopener noreferrer">
                arxiv.org/abs/2310.13548<span className="sr-only"> {t.newTab}</span>
              </a>
            </li>
            <li>
              {t.src2}{' '}
              <a href="https://arxiv.org/abs/2505.13995" className={linkClass} target="_blank" rel="noopener noreferrer">
                arxiv.org/abs/2505.13995<span className="sr-only"> {t.newTab}</span>
              </a>
            </li>
          </ul>
        </section>

        {guides.length > 0 ? (
          <section aria-labelledby="learn" className="mt-14">
            <h2 id="learn" className="text-title font-extralight text-paper">{t.learnTitle}</h2>
            <ul className="mt-4 space-y-2">
              {guides.map((g) => (
                <li key={g.href}>
                  <a href={g.href} className={linkClass}>{g.label}</a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="embed" className="mt-14">
          <h2 id="embed" className="text-title font-extralight text-paper">{t.embedTitle}</h2>
          <p className="mt-4 text-body font-light text-mist-200">{t.embedText}</p>
          <label htmlFor="embed-code" className="sr-only">{t.embedTitle}</label>
          <textarea
            id="embed-code"
            readOnly
            rows={4}
            value={embedSnippet(lang)}
            onFocus={(e) => e.currentTarget.select()}
            className="mt-4 block w-full resize-none border border-rule bg-ink-850 p-4 font-mono text-meta text-paper"
          />
          <button
            type="button"
            onClick={async () => announce((await copyText(embedSnippet(lang))) ? t.copied : t.copyFail)}
            className={`${buttonClass} mt-3`}
          >
            {t.embedCopy}
          </button>
        </section>

        <section aria-labelledby="open" className="mt-14">
          <h2 id="open" className="text-title font-extralight text-paper">{t.openTitle}</h2>
          <p className="mt-4 text-body font-light text-mist-200">{t.openText}</p>
          <p className="mt-3">
            <a href={REPO_URL} className={linkClass} target="_blank" rel="noopener noreferrer">
              {t.openLink}
              <span className="sr-only"> {t.newTab}</span>
            </a>
          </p>
        </section>

        <section aria-labelledby="book" className="mt-14 border-l-2 border-amber-400 bg-ink-850/60 p-6 sm:p-8">
          <h2 id="book" className="text-title font-extralight text-paper">{t.bookTitle}</h2>
          <p className="mt-4 text-body font-light text-mist-200">{t.book}</p>
          <ul className="mt-4 space-y-2">
            {t.bookLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} className={linkClass} target="_blank" rel="noopener noreferrer">
                  {l.label}
                  <span className="sr-only"> {t.newTab}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
