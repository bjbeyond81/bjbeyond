import './book-launch.css';
import { EXTERNAL } from '@/components/primitives/External';

/**
 * The book "22 — Ventidue" and its podcast, promoted on the main site.
 * Every line and link is copied from https://22.bjbeyond.it/en/ (the book
 * site): nothing here is a new claim. The book site is bilingual (IT at /,
 * EN at /en/); this site is English, so the EN page is the primary target and
 * the Italian page is offered beside it.
 */
export const BOOK_22 = {
  url: 'https://22.bjbeyond.it/',
  urlEn: 'https://22.bjbeyond.it/en/',
  paperbackEn: 'https://www.amazon.it/dp/B0HV4LXQNW',
  launchDate: '2026-12-07',
  spotify: 'https://open.spotify.com/show/4c0y0UAQuC2X7ueY5kXUVp',
  amazonMusic:
    'https://music.amazon.com/podcasts/5811b679-576e-4388-9e0d-f786e8725880/22-twenty-two-%E2%80%93-sette-mesi-con-una-macchina-che-mi-dava-sempre-ragione',
  goodreads:
    'https://www.goodreads.com/work/editions/316481895-ventidue-sette-mesi-con-una-macchina-che-mi-dava-sempre-ragione',
} as const;

export function BookLaunch({ className = '' }: { className?: string }) {
  return (
    <section id="book-22" className={`bl-band ${className}`} aria-labelledby="book-22-title">
      <div className="bl-grid">
        <div>
          <p className="bl-eyebrow">
            New book · Available now
          </p>
          <h2 id="book-22-title" className="bl-title">
            Ventidue<span aria-hidden="true">.</span>{' '}
            <span className="bl-subtitle">Seven months with a machine that always took my side</span>
          </h2>
          <p className="bl-copy">A story about art, artificial intelligence and the need to be seen.</p>
          <div className="bl-actions">
            <a className="bl-button" href={BOOK_22.urlEn}>
              Explore the English edition and purchase options <span aria-hidden="true">→</span>
            </a>
            <a className="bl-link" href={BOOK_22.urlEn} hrefLang="en">
              About the book
            </a>
            <a className="bl-link" href={BOOK_22.url} hrefLang="it" lang="it">
              Versione italiana
            </a>
          </div>
        </div>
        <div id="podcast-22" className="bl-podcast" aria-labelledby="podcast-22-title">
          <h3 id="podcast-22-title" className="bl-podcast-title">Listen to the podcast</h3>
          <p className="bl-copy">Episodes of 22 / Twenty-Two are available in Italian and English.</p>
          <div className="bl-actions">
            <a className="bl-link" href={BOOK_22.spotify} {...EXTERNAL}>
              Listen on Spotify<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a className="bl-link" href={BOOK_22.amazonMusic} {...EXTERNAL}>
              Listen on Amazon Music<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** One line for the footer of every page: the book’s paperback link. */
export function BookSignupLine() {
  return (
    <p className="bl-footer-line">
      <span>
        Ventidue — available now.
      </span>{' '}
      <a href={BOOK_22.urlEn}>Explore the English edition and purchase options →</a>
    </p>
  );
}

/**
 * Book + PodcastSeries nodes, built only from facts published on
 * 22.bjbeyond.it (title, subtitle, author, launch date, languages, Goodreads,
 * Spotify and Amazon Music). ISBNs and editions are the ones the book's
 * press page lists (verified live 18 Dec 2026). Offers point ONLY to the
 * stores that actually carry each edition: the ebooks are sold through
 * StreetLib stores (Feltrinelli, Kobo, StreetLib Store), the print editions
 * on Amazon.it. There is NO Amazon Kindle offer, deliberately: no Kindle
 * edition exists — verified in the author's KDP bookshelf on 18 Dec 2026,
 * where both titles show only “+ Create Kindle eBook”.
 */
export function book22SchemaNodes(personId: string) {
  return [
    {
      '@type': 'Book',
      '@id': 'https://22.bjbeyond.it/#book',
      name: 'Ventidue',
      alternateName: ['22', 'Twenty-Two'],
      description: 'Seven months with a machine that always took my side. A story about art, artificial intelligence and the need to be seen.',
      author: { '@id': personId },
      inLanguage: ['it', 'en'],
      datePublished: BOOK_22.launchDate,
      url: BOOK_22.url,
      image: 'https://22.bjbeyond.it/social-card.png',
      sameAs: [BOOK_22.goodreads],
      workExample: [
        {
          '@type': 'Book',
          isbn: '9791224763505',
          bookFormat: 'https://schema.org/EBook',
          inLanguage: 'it',
          offers: [
            { '@type': 'Offer', url: 'https://www.lafeltrinelli.it/ventidue-ebook-bj-beyond/e/9791224763505', priceCurrency: 'EUR', price: '4.99', availability: 'https://schema.org/InStock' },
            { '@type': 'Offer', url: 'https://www.kobo.com/it/it/ebook/ventidue-1', priceCurrency: 'EUR', price: '4.99', availability: 'https://schema.org/InStock' },
            { '@type': 'Offer', url: 'https://store.streetlib.com/informatica/ventidue-sette-mesi-con-una-macchina-che-mi-dava-sempre-ragione-1027658/', priceCurrency: 'EUR', price: '4.99', availability: 'https://schema.org/InStock' },
          ],
        },
        {
          '@type': 'Book',
          isbn: '9791224763512',
          bookFormat: 'https://schema.org/EBook',
          inLanguage: 'en',
          offers: [
            { '@type': 'Offer', url: 'https://www.kobo.com/us/en/ebook/twenty-two-7', priceCurrency: 'USD', price: '5.99', availability: 'https://schema.org/InStock' },
          ],
        },
        {
          '@type': 'Book',
          isbn: '9798149478842',
          bookFormat: 'https://schema.org/Paperback',
          inLanguage: 'it',
          offers: [{ '@type': 'Offer', url: 'https://www.amazon.it/dp/B0HV2Q4DDQ', availability: 'https://schema.org/InStock' }],
        },
        {
          '@type': 'Book',
          isbn: '9798149497966',
          bookFormat: 'https://schema.org/Hardcover',
          inLanguage: 'it',
          offers: [{ '@type': 'Offer', url: 'https://www.amazon.it/dp/B0HV2TFS2S', availability: 'https://schema.org/InStock' }],
        },
        {
          '@type': 'Book',
          isbn: '9798149706570',
          bookFormat: 'https://schema.org/Paperback',
          inLanguage: 'en',
          offers: [{ '@type': 'Offer', url: 'https://www.amazon.it/dp/B0HV4LXQNW', availability: 'https://schema.org/InStock' }],
        },
        {
          '@type': 'Book',
          isbn: '9798149723997',
          bookFormat: 'https://schema.org/Hardcover',
          inLanguage: 'en',
          offers: [{ '@type': 'Offer', url: 'https://www.amazon.it/dp/B0HV4GTHMD', availability: 'https://schema.org/InStock' }],
        },
      ],
    },
    {
      '@type': 'PodcastSeries',
      '@id': 'https://22.bjbeyond.it/#podcast',
      name: '22 / Twenty-Two',
      description: 'Episodes of 22 / Twenty-Two, in Italian and English.',
      url: 'https://22.bjbeyond.it/#podcast',
      inLanguage: ['it', 'en'],
      author: { '@id': personId },
      about: { '@id': 'https://22.bjbeyond.it/#book' },
      sameAs: [BOOK_22.spotify, BOOK_22.amazonMusic],
    },
  ];
}
