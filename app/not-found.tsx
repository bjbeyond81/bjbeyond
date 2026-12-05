import type { Metadata } from 'next';
import '@/app/one-claim.css';

/* One unambiguous robots signal and no canonical: the layout's
   "index, follow" + canonical "/" must not leak onto a 404.

   Plain server markup on purpose. The root not-found boundary sits inside
   every page's tree, so any client component used here ships its JavaScript
   on every page of the site, including the ones that never 404. */
export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <div className="oc">
      <header className="oc-wrap oc-top">
        <a className="oc-mark" href="/">BJ Beyond</a>
      </header>
      <main id="main" className="oc-main oc-wrap">
        <h1>Page not found.</h1>
        <p className="oc-lede">This address does not exist, or it has moved.</p>
        <div className="oc-actions">
          <a className="oc-button" href="/">Back to the homepage</a>
          <a className="oc-link" href="/phoenix/">The record</a>
          <a className="oc-link" href="/test/">AI test</a>
        </div>
      </main>
    </div>
  );
}
