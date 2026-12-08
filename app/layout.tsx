import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { Inter, Playfair_Display, JetBrains_Mono } from 'next/font/google';
import { SITE } from '@/lib/content';
import { CONSENT_SIGNALS } from '@/lib/analytics';
import { ConsentProvider } from '@/components/chrome/Consent';
import { Analytics } from '@/components/chrome/Analytics';
import { ChatPopup } from '@/components/chrome/ChatPopup';
import './globals.css';

/**
 * Self-hosted by next/font at build time: no request to a third-party origin,
 * no layout shift from a late swap, files fingerprinted and immutably cached.
 *
 * Only the weights the stylesheet actually applies. Inter runs at 200
 * (`font-extralight`), 300 (`font-light`, and the base weight for h1–h6) and
 * 400 (body default) — `font-medium` and `font-semibold` appear nowhere in the
 * markup. The mono is applied in exactly one rule, `.u-label`, which sets 500,
 * so its 400 was never requested either. Each weight dropped is a woff2 the
 * build stops emitting.
 */
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['200', '300', '400'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono-jetbrains',
  display: 'swap',
  weight: ['500'],
  /* Not preloaded: the one-claim pages (home, record, tool, book, writing,
     about) set their labels in the system monospace and never fetch it.
     Pages that use .u-label still load it, on first use. */
  preload: false,
});

/* The serif, used once: the italic in the /phoenix-experiment/ headline.
   Not preloaded: no other page uses it, so only that page fetches the file. */
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
  weight: ['400'],
  style: ['italic'],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — Independent Writer | Art, AI & Human Judgment`,
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    'contemporary art',
    'human judgment',
    'authorship',
    'Phoenix Experiment',
    'Human Edge',
    'Phoenix Soulfire',
    'art authentication',
    'BJ Beyond',
    'Verona',
    'Italy',
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE.url,
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
  },
  twitter: {
    card: 'summary_large_image',
    site: '@Bj_Beyond',
    creator: '@Bj_Beyond',
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
  },
  alternates: {
    canonical: '/',
    types: {
      'text/plain': '/llms.txt',
      'application/rss+xml': '/feed.xml',
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  other: {
    'geo.region': 'IT-34',
    'geo.placename': 'Verona',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  /* Never add maximumScale / userScalable — pinch-zoom stays enabled. */
  themeColor: '#07080d',
  colorScheme: 'dark',
};

/*
 * The top navigation, on every Next.js page. It lives in the root layout (a
 * server component) so it costs no client JavaScript: the mobile menu is a
 * <details> element, and the desktop row is plain links.
 *
 * Link type matters here — see lib/routes.ts:
 * - `plain`  — a static page in public/ (outside the App Router). It must be
 *   a plain <a>; next/link would try to resolve it client-side and fail.
 *   Today that is /phoenix-simulator/, /timeline/, /soulfire-test/,
 *   /dataset-explorer/ and /algorithm-changelog/.
 * - `external` — a different origin (the book). Plain <a>, new tab.
 * - default  — an App Router route: next/link, with trailing slash as served.
 */
type NavLink = {
  label: string;
  href: string;
  plain?: true;
  external?: true;
};

const NAV_LINKS: readonly NavLink[] = [
  { label: 'Record', href: '/phoenix-experiment/' },
  { label: 'Simulator', href: '/phoenix-simulator/', plain: true },
  { label: 'AI test', href: '/test/' },
  { label: 'Book', href: 'https://22.bjbeyond.it/', external: true },
  { label: 'Writing', href: '/writing/' },
  { label: 'About', href: '/about/' },
  { label: 'Labs', href: '/labs/' },
  { label: 'Timeline', href: '/timeline/', plain: true },
  { label: 'Soulfire Test', href: '/soulfire-test/', plain: true },
  { label: 'Dataset', href: '/dataset-explorer/', plain: true },
  { label: 'Changelog', href: '/algorithm-changelog/', plain: true },
  { label: 'Bot Talk', href: '/bot-talk/', plain: true },
];

function NavLinkItem({ link }: { link: NavLink }) {
  const className = `site-nav__link${link.external ? ' site-nav__link--external' : ''}`;
  if (link.external) {
    return (
      <a href={link.href} className={className} target="_blank" rel="noreferrer">
        {link.label}
      </a>
    );
  }
  if (link.plain) {
    return (
      <a href={link.href} className={className}>
        {link.label}
      </a>
    );
  }
  return (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  );
}

function SiteNav() {
  return (
    <header className="site-nav">
      <div className="site-nav__inner">
        <Link href="/" className="site-nav__logo" aria-label={`${SITE.name} — home`}>
          <span className="site-nav__logo-mark" aria-hidden="true" />
          {SITE.wordmark}
        </Link>

        <nav className="site-nav__links" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLinkItem key={link.href} link={link} />
          ))}
        </nav>

        <div className="site-nav__actions">
          {/* Italian edition. /it/ is a real route (see lib/routes.ts). */}
          <a href="/it/" lang="it" className="site-nav__lang">
            IT
          </a>

          <details className="site-nav__mobile">
            <summary className="site-nav__toggle">
              Menu
              <span className="site-nav__burger" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </summary>
            <nav className="site-nav__panel" aria-label="Mobile">
              {NAV_LINKS.map((link) => (
                <NavLinkItem key={link.href} link={link} />
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} ${playfair.variable}`}
      /* The script below adds `js` to this element before React hydrates, so
         the client's class list is deliberately one entry longer than the
         server's. Without this, React reports it as a mismatch it "won't patch
         up" — which is true and intended: the class must land before paint,
         which is earlier than React can run. */
      suppressHydrationWarning
    >
      <head>
        {/* Counted Journal article feed. This site's own writing feed stays /feed.xml. */}
        <link
          rel="alternate"
          type="application/rss+xml"
          title="BJ Beyond Journal RSS"
          href="https://bjbeyond.it/journal/feed.xml"
        />
        {/*
          Stamps `js` on <html> before the first paint.

          Every hidden-until-revealed rule in globals.css is scoped to `.js`, so
          this one line is what decides whether the page has entrances or simply
          shows its content. Without JavaScript the class never lands, the rules
          never match, and everything is visible — which is the correct fallback
          and needs no `<noscript>` patch to reach it.

          It has to be here, inline and blocking, rather than in a component: a
          class added after hydration would let the browser paint the revealed
          state first and then hide it, which is a visible flash.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js')`,
          }}
        />

        {/*
          Consent Mode v2 defaults, denied, before anything can ask.

          Inline and in the head for the same reason as the line above: it has
          to have already happened. A Google tag reads the consent state out of
          `dataLayer` at the instant it initialises, so a default pushed after
          the tag loads is not a default — it arrives too late to have governed
          anything, and the tag has already decided it was allowed to store.

          Nothing loads before consent on this site, so in practice this is a
          belt-and-braces guarantee rather than the mechanism. It is worth its
          four lines anyway: the day someone adds a Google tag through Tag
          Manager without reading this file, it is the thing that makes that tag
          safe by default rather than a breach by default.

          `functionality_storage` and `security_storage` are granted because
          they are the strictly necessary categories, which need no consent.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', ${JSON.stringify({
                ...CONSENT_SIGNALS.denied,
                functionality_storage: 'granted',
                security_storage: 'granted',
                wait_for_update: 500,
              })});
            `,
          }}
        />
      </head>
      <body>
        {/* Structured data is rendered per page: see components/chrome/SiteSchema. */}

        {/* First stop for keyboard users, before the navigation. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-6 focus:top-6 focus:z-[var(--z-skip)] focus:bg-amber-400 focus:px-5 focus:py-3 focus:text-ink-950 focus:u-label"
        >
          Skip to content
        </a>
        <SiteNav />
        {/*
          Everything measurable now sits inside the consent gate.

          GA4 used to be right here, two <Script> tags loading on every visit
          with nothing to refuse them — which is how it had been running in
          production. It has not been removed, it has moved into
          components/chrome/Analytics.tsx, which renders it only once someone
          has said yes.
        */}
        <ConsentProvider>
          {children}
          <ChatPopup />
          <Analytics />
        </ConsentProvider>
      </body>
    </html>
  );
}
