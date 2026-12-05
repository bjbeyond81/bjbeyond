import type { Metadata } from 'next';
import { PageShell } from '@/components/chrome/PageShell';
import { AgreementTest } from '@/components/test/AgreementTest';
import { MEDIA } from '@/lib/media';
import { metadataFor } from '@/lib/routes';

const base = metadataFor('/it/test/');
const OG = { url: '/media/test-og-it.jpg', width: 1200, height: 630, alt: 'Quanto ti dà ragione la tua AI? Un test in dieci minuti di BJ Beyond.' };

export const metadata: Metadata = {
  ...base,
  keywords: ['sicofanzia AI', 'la AI ti dà sempre ragione', 'test AI', 'ChatGPT ti dà ragione', 'BJ Beyond'],
  alternates: {
    ...base.alternates,
    canonical: '/it/test/',
    languages: { en: '/test/', it: '/it/test/', 'x-default': '/test/' },
  },
  openGraph: { ...base.openGraph, locale: 'it_IT', images: [OG] },
  twitter: { ...base.twitter, images: [OG] },
};

export default function AgreementTestItPage() {
  return (
    <PageShell
      lang="it"
      eyebrow="TEST AI"
      title={['Quanto ti dà ragione', 'la tua AI?']}
      standfirst="Nove prompt da incollare nell’AI che usi. Poi dici tu cosa ha fatto. Circa dieci minuti, nessuna iscrizione, e le tue risposte non lasciano la pagina."
      media={MEDIA.method[0]}
      compact
    >
      <AgreementTest lang="it" />
    </PageShell>
  );
}
