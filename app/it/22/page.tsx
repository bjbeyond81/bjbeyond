import type { Metadata } from 'next';

const bookUrl = 'https://22.bjbeyond.it/';

export const metadata: Metadata = {
  title: 'Ventidue',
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
