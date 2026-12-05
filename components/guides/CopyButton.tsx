'use client';

import { useState } from 'react';

export function CopyButton({ text, label, done }: { text: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2500);
          } catch {
            setCopied(false);
          }
        }}
        className="mt-3 inline-flex min-h-11 items-center justify-center border border-rule-strong px-5 py-2 text-meta text-paper transition-colors duration-200 hover:border-amber-400 hover:text-amber-400"
      >
        {copied ? done : label}
      </button>
      <span role="status" aria-live="polite" className="sr-only">{copied ? done : ''}</span>
    </>
  );
}
