import type { Metadata } from 'next';

const bookUrl = 'https://22.bjbeyond.it/en/';

export const metadata: Metadata = {
  title: { absolute: 'Twenty-Two — Book by BJ Beyond' },
  description:
    'Twenty-Two, a book by BJ Beyond: seven months with a machine that always told me I was right. Released 7 December 2026, in Italian and English.',
  alternates: { canonical: bookUrl },
};

export default function Page() {
  return (
    <main lang="en">
      <meta httpEquiv="refresh" content={`0;url=${bookUrl}`} />
      <p><a href={bookUrl}>Continue to the book’s website</a></p>
    </main>
  );
}
