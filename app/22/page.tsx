import type { Metadata } from 'next';

const bookUrl = 'https://22.bjbeyond.it/en/';

export const metadata: Metadata = {
  title: 'Twenty-Two',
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
