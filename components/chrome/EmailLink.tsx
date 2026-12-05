'use client';

import { useEffect, useRef, useState } from 'react';
import { decodeEmail, EMAIL_CODE, EMAIL_FALLBACK } from '@/lib/email';

/**
 * Visible email link whose address is not in the raw HTML or the React
 * payload. The hex in `EMAIL_CODE` is decoded after mount (the same idea as
 * Cloudflare's email obfuscation, which rewrites plain mailto: in HTML but
 * leaves JSON-LD and the flight payload alone). Without JavaScript the href
 * is /contact/.
 */
export function EmailLink({
  className,
  children,
  ariaLabel = 'Email BJ Beyond',
}: {
  className?: string;
  children?: React.ReactNode;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    setEmail(decodeEmail(EMAIL_CODE));
  }, []);

  useEffect(() => {
    if (!email || !ref.current) return;
    ref.current.querySelectorAll('[data-em-text]').forEach((node) => {
      node.textContent = email;
    });
  }, [email]);

  return (
    <a
      ref={ref}
      href={email ? `mailto:${email}` : EMAIL_FALLBACK}
      className={className}
      aria-label={ariaLabel}
    >
      {children ?? <span data-em-text>{email ?? 'editorial email'}</span>}
    </a>
  );
}
