import type { Metadata } from 'next';

const bookUrl = 'https://22.bjbeyond.it/';

export const metadata: Metadata = {
  title: { absolute: 'Ventidue — Libro di BJ Beyond' },
  description:
    'Ventidue, il libro di BJ Beyond: sette mesi con una macchina che mi dava sempre ragione. Uscito il 7 dicembre 2026, in italiano e inglese.',
  alternates: { canonical: bookUrl },
};

export default function Page() {
  return (
    <main lang="it">
      <meta httpEquiv="refresh" content={`0;url=${bookUrl}`} />
      <p><a href={bookUrl}>Vai al sito del libro</a></p>
    </main>
  );
}
