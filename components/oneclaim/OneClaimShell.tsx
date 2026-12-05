import type { ReactNode } from 'react';
import '@/app/one-claim.css';
import { ConsentToggle } from '@/components/chrome/Consent';
import { LOGO, srcSet } from '@/lib/media';
import { SiteSchema } from '@/components/chrome/SiteSchema';
import { OC_PATHS, RECORD_DOI, UI, ogThumb, type Lang, type OcPage } from '@/lib/one-claim';
import { TEST_PATH } from '@/lib/agreement-test';
import { GUIDE_HUB } from '@/lib/guides';

/**
 * The frame of every one-claim page: a wordmark, the page, a share block, a
 * footer. Server-rendered HTML only; the single client island is the cookie
 * preferences button the consent banner promises.
 */
export function OneClaimShell({
  lang,
  page,
  shareTitle,
  schema,
  backdrop,
  children,
}: {
  lang: Lang;
  page: OcPage;
  shareTitle: string;
  schema?: object;
  /** A decorative picture behind the top of the page (home only). */
  backdrop?: ReactNode;
  children: ReactNode;
}) {
  const t = UI[lang];
  const other: Lang = lang === 'en' ? 'it' : 'en';
  const url = `https://bjbeyond.it${OC_PATHS[page][lang]}`;
  const enc = encodeURIComponent;
  return (
    <div className={`oc${backdrop ? ' oc-has-backdrop' : ''}`} lang={lang}>
      {schema ? <SiteSchema data={schema} /> : <SiteSchema />}
      {backdrop}
      <header className="oc-wrap oc-top">
        <a className="oc-mark" href={OC_PATHS.home[lang]} aria-label={t.home}>
          <img
            className="oc-logo"
            src="/media/logo-128.webp"
            srcSet={srcSet(LOGO.src, LOGO.widths)}
            sizes="48px"
            width={LOGO.width}
            height={LOGO.height}
            alt={LOGO.alt}
            decoding="async"
          />
          <span aria-hidden="true">BJ Beyond</span>
        </a>
        <a className="oc-lang" href={OC_PATHS[page][other]} hrefLang={other} lang={other}>{t.langSwitch}</a>
      </header>
      <main id="main" className="oc-main oc-wrap">
        {children}
        <section className="oc-share" aria-labelledby="oc-share-heading">
          <p id="oc-share-heading" className="oc-label">{t.share}</p>
          <div className="oc-share-card">
            <img src={ogThumb(page, lang)} alt={t.ogAlt} width={240} height={126} loading="lazy" decoding="async" />
            <div>
              <p className="oc-share-title">{shareTitle}</p>
              <p className="oc-doi">
                {t.doiLabel}: <a className="oc-link" href={RECORD_DOI.url}>{RECORD_DOI.id}</a>
              </p>
            </div>
          </div>
          <div className="oc-actions">
            <a className="oc-link" href={`https://x.com/intent/post?text=${enc(shareTitle)}&url=${enc(url)}`} rel="noopener noreferrer" target="_blank">{t.shareX}</a>
            <a className="oc-link" href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`} rel="noopener noreferrer" target="_blank">{t.shareLinkedIn}</a>
            <a className="oc-link" href={`https://wa.me/?text=${enc(`${shareTitle} ${url}`)}`} rel="noopener noreferrer" target="_blank">{t.shareWhatsApp}</a>
          </div>
        </section>
      </main>
      <footer className="oc-foot">
        <div className="oc-wrap">
          <nav aria-label="Site">
            <a href={OC_PATHS.record[lang]}>{t.nav.record}</a>
            <a href={OC_PATHS.tool[lang]}>{t.nav.tool}</a>
            <a href={TEST_PATH[lang]}>{t.nav.test}</a>
            <a href={OC_PATHS.book[lang]}>{t.nav.book}</a>
            <a href={OC_PATHS.writing[lang]}>{t.nav.writing}</a>
            <a href={OC_PATHS.about[lang]}>{t.nav.about}</a>
          </nav>
          <nav aria-label={t.footerMore} className="oc-more">
            <a href={GUIDE_HUB[lang]}>{t.guides}</a>
            <a href="/method/">{t.method}</a>
            <a href="/labs/">{t.labs}</a>
            <a href="/contact/">{t.contact}</a>
            <a href="/privacy-policy/">{t.privacy}</a>
            <ConsentToggle />
          </nav>
        </div>
      </footer>
    </div>
  );
}
