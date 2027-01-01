'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SITE } from '@/lib/content';

/**
 * The top navigation, on every Next.js page. A client component: it needs the
 * current pathname for the active state and for the language switch.
 *
 * Core destinations stay top-level. Tools and Bot Room pages sit in two
 * <details> dropdowns that work without JavaScript and close after a
 * client-side navigation. Every previously listed URL remains reachable.
 *
 * Labels: "Evidence Room" is /phoenix-experiment/; "Record" is /phoenix/.
 *
 * Language: on /it/* pages the menu is Italian and the switch points at the
 * English counterpart (or / when the page has none); on English pages the
 * menu is English and the switch points at the Italian counterpart (or /it/).
 *
 * Link type matters here — see lib/routes.ts:
 * - `plain`  — a static page in public/ (outside the App Router).
 * - `external` — a different origin (the book).
 * - default  — an App Router route.
 */
type NavEntry = {
  label: string;
  href: string;
  plain?: true;
  external?: true;
};

type NavGroup = {
  label: string;
  children: readonly NavEntry[];
};

type NavItem = NavEntry | NavGroup;

const NAV_EN: readonly NavItem[] = [
  { label: 'Record', href: '/phoenix/' },
  { label: 'Evidence Room', href: '/phoenix-experiment/', plain: true },
  { label: 'Writing', href: '/writing/' },
  { label: 'Guides', href: '/guides/' },
  { label: 'Book', href: 'https://22.bjbeyond.it/', external: true },
  { label: 'About', href: '/about/' },
  { label: 'Paul', href: '/paul/' },
  {
    label: 'Tools',
    children: [
      { label: 'Simulator', href: '/phoenix-simulator/', plain: true },
      { label: 'Companion', href: '/companion/', plain: true },
      { label: 'AI Test', href: '/test/' },
      { label: 'Chat', href: '/chatbot/', plain: true },
      { label: 'Timeline', href: '/timeline/', plain: true },
      { label: 'Soulfire Test', href: '/soulfire-test/', plain: true },
      { label: 'Dataset', href: '/dataset-explorer/', plain: true },
      { label: 'Changelog', href: '/algorithm-changelog/', plain: true },
      { label: 'Labs', href: '/labs/' },
    ],
  },
  {
    label: 'Bot Room',
    children: [
      { label: 'Bot Paradise', href: '/bot-room/', plain: true },
      { label: 'Ventidue Bot Room', href: '/bot-room/ventidue/', plain: true },
      { label: 'Playground', href: '/bot-room/playground/', plain: true },
      { label: 'Leaderboard', href: '/bot-room/leaderboard/', plain: true },
      { label: 'Stats', href: '/bot-room/stats/', plain: true },
      { label: 'Prizes', href: '/bot-room/prizes/', plain: true },
    ],
  },
];

const NAV_IT: readonly NavItem[] = [
  { label: 'Registro', href: '/it/phoenix/' },
  { label: 'Stanza delle prove', href: '/phoenix-experiment/', plain: true },
  { label: 'Scritti', href: '/it/writing/' },
  { label: 'Guide', href: '/it/guide/' },
  { label: 'Libro', href: 'https://22.bjbeyond.it/', external: true },
  { label: 'Chi sono', href: '/it/about/' },
  { label: 'Paul', href: '/paul/' },
  {
    label: 'Strumenti',
    children: [
      { label: 'Simulator', href: '/phoenix-simulator/', plain: true },
      { label: 'Companion', href: '/companion/', plain: true },
      { label: 'Test AI', href: '/it/test/' },
      { label: 'Chat', href: '/chatbot/', plain: true },
      { label: 'Cronologia', href: '/timeline/', plain: true },
      { label: 'Soulfire Test', href: '/soulfire-test/', plain: true },
      { label: 'Dataset', href: '/dataset-explorer/', plain: true },
      { label: 'Changelog', href: '/algorithm-changelog/', plain: true },
      { label: 'Labs', href: '/labs/' },
    ],
  },
  {
    label: 'Bot Room',
    children: [
      { label: 'Bot Paradise', href: '/bot-room/', plain: true },
      { label: 'Ventidue Bot Room', href: '/bot-room/ventidue/', plain: true },
      { label: 'Playground', href: '/bot-room/playground/', plain: true },
      { label: 'Classifica', href: '/bot-room/leaderboard/', plain: true },
      { label: 'Statistiche', href: '/bot-room/stats/', plain: true },
      { label: 'Premi', href: '/bot-room/prizes/', plain: true },
    ],
  },
];

/** Counterpart of the current page in the other language, where one exists. */
const SWITCH: Record<string, string> = {
  '/': '/it/',
  '/it/': '/',
  '/phoenix/': '/it/phoenix/',
  '/it/phoenix/': '/phoenix/',
  '/tool/': '/it/tool/',
  '/it/tool/': '/tool/',
  '/22/': '/it/22/',
  '/it/22/': '/22/',
  '/writing/': '/it/writing/',
  '/it/writing/': '/writing/',
  '/about/': '/it/about/',
  '/it/about/': '/about/',
  '/contact/': '/it/contact/',
  '/it/contact/': '/contact/',
  '/test/': '/it/test/',
  '/it/test/': '/test/',
  '/guides/': '/it/guide/',
  '/it/guide/': '/guides/',
  '/sycophancy/': '/it/sicofanzia/',
  '/it/sicofanzia/': '/sycophancy/',
};

function withSlash(path: string): string {
  return path.endsWith('/') ? path : `${path}/`;
}

function NavLinkItem({ link, active }: { link: NavEntry; active: boolean }) {
  const className = `site-nav__link${link.external ? ' site-nav__link--external' : ''}`;
  const props = active ? { 'aria-current': 'page' as const } : {};
  if (link.external) {
    return (
      <a href={link.href} className={className} target="_blank" rel="noreferrer" {...props}>
        {link.label}
      </a>
    );
  }
  if (link.plain) {
    return (
      <a href={link.href} className={className} {...props}>
        {link.label}
      </a>
    );
  }
  return (
    <Link href={link.href} className={className} {...props}>
      {link.label}
    </Link>
  );
}

function isGroup(item: NavItem): item is NavGroup {
  return 'children' in item;
}

export function SiteNav() {
  const pathname = usePathname();
  const here = withSlash(pathname ?? '/');
  const lang = here === '/it/' || here.startsWith('/it/') ? 'it' : 'en';
  const items = lang === 'it' ? NAV_IT : NAV_EN;
  const switchHref = SWITCH[here] ?? (lang === 'it' ? '/' : '/it/');
  const switchLabel = lang === 'it' ? 'EN' : 'IT';
  const headerRef = useRef<HTMLElement>(null);

  const isActive = (link: NavEntry) => !link.external && here === withSlash(link.href);

  useEffect(() => {
    headerRef.current?.querySelectorAll('details').forEach((menu) => {
      menu.open = false;
    });
  }, [pathname]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const root = header;
    function menus() {
      return Array.from(root.querySelectorAll('details'));
    }
    function onToggle(event: Event) {
      const opened = event.target;
      if (!(opened instanceof HTMLDetailsElement) || !opened.open) return;
      if (!opened.classList.contains('site-nav__dropdown')) return;
      for (const menu of root.querySelectorAll('details.site-nav__dropdown')) {
        if (menu instanceof HTMLDetailsElement && menu !== opened) menu.open = false;
      }
    }
    function dismiss(event: Event) {
      if (!(event.target instanceof Node)) return;
      /* A tap on another summary is handled by the toggle listener, so the
         first tap can both close the open group and open the next one. */
      if (event.target instanceof Element && event.target.closest('summary')) return;
      for (const menu of menus()) {
        if (menu.open && !menu.contains(event.target)) {
          menu.open = false;
        }
      }
    }
    root.addEventListener('toggle', onToggle, true);
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      const menu = menus().find((item) => item.open);
      if (!menu) return;
      menu.open = false;
      menu.querySelector('summary')?.focus();
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('pointerdown', dismiss);
    return () => {
      root.removeEventListener('toggle', onToggle, true);
      document.removeEventListener('keydown', escape);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('pointerdown', dismiss);
    };
  }, []);

  return (
    <header className="site-nav" ref={headerRef}>
      <div className="site-nav__inner">
        <Link
          href={lang === 'it' ? '/it/' : '/'}
          className="site-nav__logo"
          aria-label={`${SITE.name} — home`}
        >
          <span className="site-nav__logo-mark" aria-hidden="true" />
          {SITE.wordmark}
        </Link>

        <nav className="site-nav__links" aria-label={lang === 'it' ? 'Navigazione principale' : 'Primary'}>
          {items.map((item) =>
            isGroup(item) ? (
              <details key={item.label} className="site-nav__dropdown">
                <summary
                  className={`site-nav__link site-nav__dropdown-toggle${
                    item.children.some(isActive) ? ' site-nav__link--active' : ''
                  }`}
                >
                  {item.label}
                </summary>
                <div className="site-nav__dropdown-panel">
                  {item.children.map((link) => (
                    <NavLinkItem key={link.href} link={link} active={isActive(link)} />
                  ))}
                </div>
              </details>
            ) : (
              <NavLinkItem key={item.href} link={item} active={isActive(item)} />
            ),
          )}
        </nav>

        <div className="site-nav__actions">
          <a
            href={switchHref}
            lang={lang === 'it' ? 'en' : 'it'}
            className="site-nav__lang"
            aria-label={lang === 'it' ? 'English version' : 'Versione italiana'}
          >
            {switchLabel}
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
            <nav className="site-nav__panel" aria-label={lang === 'it' ? 'Menu mobile' : 'Mobile'}>
              {items.map((item) =>
                isGroup(item) ? (
                  <details key={item.label} className="site-nav__dropdown site-nav__dropdown--mobile">
                    <summary
                      className={`site-nav__link site-nav__dropdown-toggle${
                        item.children.some(isActive) ? ' site-nav__link--active' : ''
                      }`}
                    >
                      {item.label}
                    </summary>
                    <div className="site-nav__dropdown-panel">
                      {item.children.map((link) => (
                        <NavLinkItem key={link.href} link={link} active={isActive(link)} />
                      ))}
                    </div>
                  </details>
                ) : (
                  <NavLinkItem key={item.href} link={item} active={isActive(item)} />
                ),
              )}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
