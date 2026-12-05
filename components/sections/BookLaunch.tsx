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
  campaignEn: 'https://22.bjbeyond.it/en/#first22',
  launchDate: '2026-12-12',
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
            New book · Official release ·{' '}
            <time dateTime={BOOK_22.launchDate}>December 12, 2026</time>
          </p>
          <h2 id="book-22-title" className="bl-title">
            Ventidue<span aria-hidden="true">.</span>{' '}
            <span className="bl-subtitle">Seven months with a machine that always took my side</span>
          </h2>
          <p className="bl-copy">A story about art, artificial intelligence and the need to be seen.</p>
          <p className="bl-offer">The first 22 people to sign up get the free eBook at publication.</p>
          <div className="bl-actions">
            <a className="bl-button" href={BOOK_22.campaignEn}>
              Sign up for the campaign <span aria-hidden="true">→</span>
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

/** One line for the footer of every page: the site's single signup path. */
export function BookSignupLine() {
  return (
    <p className="bl-footer-line">
      <span>
        Ventidue — out <time dateTime={BOOK_22.launchDate}>December 12, 2026</time>. The first 22 people to sign up get
        the free eBook at publication.
      </span>{' '}
      <a href={BOOK_22.campaignEn}>Sign up for the campaign →</a>
    </p>
  );
}

/**
 * Book + PodcastSeries nodes, built only from facts published on
 * 22.bjbeyond.it (title, subtitle, author, launch date, languages, Goodreads,
 * Spotify and Amazon Music). No ISBN, price or retailer offer: the book's
 * press page says those will be added once confirmed.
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
