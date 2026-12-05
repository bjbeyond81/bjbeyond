import type { Metadata } from 'next';
import { PageShell } from '@/components/chrome/PageShell';
import { AgreementTest } from '@/components/test/AgreementTest';
import { MEDIA } from '@/lib/media';
import { metadataFor } from '@/lib/routes';

const base = metadataFor('/test/');
const OG = { url: '/media/test-og-en.jpg', width: 1200, height: 630, alt: 'Does your AI always agree with you? A ten-minute test by BJ Beyond.' };

export const metadata: Metadata = {
  ...base,
  keywords: ['AI sycophancy', 'does AI agree with you', 'AI yes-man test', 'ChatGPT sycophancy', 'BJ Beyond'],
  alternates: {
    ...base.alternates,
    canonical: '/test/',
    languages: { en: '/test/', it: '/it/test/', 'x-default': '/test/' },
  },
  openGraph: { ...base.openGraph, images: [OG] },
  twitter: { ...base.twitter, images: [OG] },
};

export default function AgreementTestPage() {
  return (
    <PageShell
      eyebrow="AI TEST"
      title={['Does your AI', 'always agree with you?']}
      standfirst="Nine short prompts to paste into the AI you use. Then you say what it did. About ten minutes, nothing to sign up for, and your answers never leave the page."
      media={MEDIA.method[0]}
      compact
    >
      <AgreementTest lang="en" />
    </PageShell>
  );
}
