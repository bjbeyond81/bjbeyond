'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SITE } from '@/lib/content';

/**
 * The top navigation, on every Next.js page. A client component: it needs the
 * current pathname for the active state and for the language switch.
 *
 * Seven top-level items at most. Everything else the old 12-item row carried
 * (Simulator, Timeline, Soulfire Test, Dataset, Changelog, Labs, AI test)
 * lives under "Tools" / "Strumenti", a <details> dropdown that works without
 * JavaScript and closes itself after a client-side navigation.
 *
 * Labels: "Evidence Room" is /phoenix-experiment/; "Record" is /phoenix/.
 * The two words no longer point at two different pages under the same name:
 * the home button "Read the record" and the nav "Record" are the same page.
 *
 * Language: on /it/* pages the menu is Italian and the switch points at the
 * English counterpart (or / when the page has none); on English pages the
 * menu is English and the switch points at the Italian counterpart (or /it/).
 * One header, one switch — the second header the one-claim shell used to
 * render below this one is gone.
 *
 * Link type matters here — see lib/routes.ts:
 * - `plain`  — a static page in public/ (outside the App Router). It must be
 *   a plain <a>; next/link would try to resolve it client-side and fail.
 * - `external` — a different origin (the book). Plain <a>, new tab.
 * - default  — an App Router route: next/link, with trailing slash as served.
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
  { label: 'Evidence Room', href: '/phoenix-experiment/', plain: true },
  { label: 'Record', href: '/phoenix/' },
  {
    label: 'Tools',
    children: [
      { label: 'Simulator', href: '/phoenix-simulator/', plain: true },
      { label: 'AI Test', href: '/test/' },
      { label: 'Timeline', href: '/timeline/', plain: true },
      { label: 'Soulfire Test', href: '/soulfire-test/', plain: true },
      { label: 'Dataset', href: '/dataset-explorer/', plain: true },
      { label: 'Changelog', href: '/algorithm-changelog/', plain: true },
      { label: 'Labs', href: '/labs/' },
    ],
  },
  { label: 'Book', href: 'https://22.bjbeyond.it/', external: true },
  { label: 'Writing', href: '/writing/' },
  { label: 'About', href: '/about/' },
  { label: 'Bot Room', href: '/bot-room/', plain: true },
  { label: 'Ventidue Bot Room', href: '/bot-room/ventidue/', plain: true },
  { label: 'Companion', href: '/companion/', plain: true },
  { label: 'Diretta', href: '/live/', plain: true },
  { label: 'Live', href: '/live/', plain: true },
  { label: 'Prizes', href: '/bot-room/prizes/', plain: true },
];

const NAV_IT: readonly NavItem[] = [
  { label: 'Stanza delle prove', href: '/phoenix-experiment/', plain: true },
  { label: 'Registro', href: '/it/phoenix/' },
  {
    label: 'Strumenti',
    children: [
      { label: 'Simulator', href: '/phoenix-simulator/', plain: true },
      { label: 'Test AI', href: '/it/test/' },
      { label: 'Cronologia', href: '/timeline/', plain: true },
      { label: 'Soulfire Test', href: '/soulfire-test/', plain: true },
      { label: 'Dataset', href: '/dataset-explorer/', plain: true },
      { label: 'Changelog', href: '/algorithm-changelog/', plain: true },
      { label: 'Labs', href: '/labs/' },
    ],
  },
  { label: 'Libro', href: 'https://22.bjbeyond.it/', external: true },
  { label: 'Scritti', href: '/it/writing/' },
  { label: 'Chi sono', href: '/it/about/' },
  { label: 'Bot Room', href: '/bot-room/', plain: true },
  { label: 'Ventidue Bot Room', href: '/bot-room/ventidue/', plain: true },
  { label: 'Companion', href: '/companion/', plain: true },
  { label: 'Prizes', href: '/bot-room/prizes/', plain: true },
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
  '/test/': '/it/test/',
  '/it/test/': '/test/',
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

  const isActive = (link: NavEntry) => !link.external && here === withSlash(link.href);

  /* The <details> dropdowns close after a client-side navigation, so an open
     Tools menu does not survive the page it led to. */
  const toolsRef = useRef<HTMLDetailsElement>(null);
  const toolsMobileRef = useRef<HTMLDetailsElement>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (toolsRef.current) toolsRef.current.open = false;
    if (toolsMobileRef.current) toolsMobileRef.current.open = false;
    if (menuRef.current) menuRef.current.open = false;
  }, [pathname]);

  useEffect(() => {
    const menus = [toolsMobileRef.current, toolsRef.current, menuRef.current];
    function dismiss(event: Event) {
      for (const menu of menus) {
        if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) {
          menu.open = false;
        }
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      const menu = menus.find(item => item?.open);
      if (!menu) return;
      menu.open = false;
      menu.querySelector('summary')?.focus();
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('pointerdown', dismiss);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('pointerdown', dismiss);
    };
  }, []);

  return (
    <header className="site-nav">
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
              <details key={item.label} className="site-nav__dropdown" ref={toolsRef}>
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

          <details className="site-nav__mobile" ref={menuRef}>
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
                  <details key={item.label} className="site-nav__dropdown site-nav__dropdown--mobile" ref={toolsMobileRef}>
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
