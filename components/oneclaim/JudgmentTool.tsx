'use client';

import { useEffect, useState } from 'react';
import { analyze, EXAMPLES, type Analysis, type ExampleKey } from '@/lib/judgment';
import { TOOL } from '@/lib/one-claim-tool';

type Lang = keyof typeof TOOL;

/**
 * The Judgment Layer on the first screen. The text lives only in the page.
 * A shared result is the text itself, carried in the URL fragment (never sent
 * to a server): opening the link re-runs the same rules and shows the same
 * score.
 */
const MAX_SHARED = 1200;

function encodeText(text: string) {
  const bytes = new TextEncoder().encode(text.slice(0, MAX_SHARED));
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function decodeText(value: string) {
  try {
    const bin = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return '';
  }
}

export function JudgmentTool({ lang }: { lang: Lang }) {
  const t = TOOL[lang];
  const [text, setText] = useState('');
  const [result, setResult] = useState<Analysis | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const match = window.location.hash.match(/^#t=([A-Za-z0-9_-]+)/);
    if (!match) return;
    const shared = decodeText(match[1]);
    if (!shared) return;
    setText(shared);
    setResult(analyze(shared));
  }, []);

  const run = (value: string) => {
    if (!value.trim()) {
      setError(t.empty);
      setResult(null);
      return;
    }
    setError('');
    setCopied(false);
    setResult(analyze(value));
  };

  const share = async () => {
    if (!result) return;
    const url = `${window.location.origin}${window.location.pathname}#t=${encodeText(text)}`;
    const message = t.shareText(result.score);
    if (navigator.share) {
      try {
        await navigator.share({ title: t.title, text: message, url });
        return;
      } catch {
        /* Cancelled or refused: fall through to copying the link. */
      }
    }
    try {
      await navigator.clipboard.writeText(`${message} ${url}`);
      setCopied(true);
    } catch {
      window.location.hash = `t=${encodeText(text)}`;
    }
  };

  return (
    <div className="oc-tool">
      <label htmlFor="oc-text" className="oc-label">{t.placeholder}</label>
      <textarea
        id="oc-text"
        value={text}
        placeholder={t.placeholder}
        onChange={(e) => setText(e.target.value)}
        style={{ marginTop: '0.5rem' }}
      />
      <div className="oc-actions" style={{ marginTop: '0.75rem' }}>
        <button type="button" className="oc-button" onClick={() => run(text)}>{t.analyze}</button>
      </div>
      {error && <p role="alert" style={{ marginTop: '0.75rem' }}>{error}</p>}
      <p className="oc-label" style={{ marginTop: '1.25rem' }}>{t.examplesHeading}</p>
      <div className="oc-examples">
        {(Object.keys(EXAMPLES) as ExampleKey[]).map((key) => (
          <button
            key={key}
            type="button"
            className="oc-chip"
            onClick={() => {
              setText(EXAMPLES[key]);
              run(EXAMPLES[key]);
            }}
          >
            {t.examples[key]}
          </button>
        ))}
      </div>
      {result && (
        <section className="oc-result" aria-live="polite" aria-labelledby="oc-result-heading">
          <p id="oc-result-heading" className="oc-label">{t.resultHeading}</p>
          <p className="oc-verdict">{t.verdicts[result.verdict]}</p>
          <div className="oc-scores">
            <div className="oc-score"><span className="oc-label">{t.machine}</span><b>{result.score}%</b></div>
            <div className="oc-score"><span className="oc-label">{t.human}</span><b>{result.human}%</b></div>
            <div className="oc-score"><span className="oc-label">{t.confidence}</span><b>{result.confidence}%</b></div>
          </div>
          <p className="oc-label">{t.signals}</p>
          <div className="oc-tags">
            {result.hits.length ? result.hits.map((r) => <span key={r.id}>{r.id}. {r.label}</span>) : <span>{t.noRule}</span>}
          </div>
          <div className="oc-actions">
            <button type="button" className="oc-button" onClick={share}>{t.shareResult}</button>
            {copied && <span role="status">{t.copied}</span>}
          </div>
        </section>
      )}
    </div>
  );
}
