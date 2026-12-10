import type { Metadata } from 'next';
import '@/app/one-claim.css';

/* One unambiguous robots signal and no canonical: the layout's
   "index, follow" + canonical "/" must not leak onto a 404.

   Plain server markup on purpose. The root not-found boundary sits inside
   every page's tree, so any client component used here ships its JavaScript
   on every page of the site, including the ones that never 404.

   The one exception is the inline script below: it is plain markup in this
   page's own HTML (GitHub Pages serves this page as 404.html), so it costs
   nothing anywhere else. It rescues the old Bot Room agent profile URLs,
   /bot-room/agents/<Name>: profiles are dynamic now (profile.html?name=),
   so a name with no static page lands here and is sent on to the dynamic
   profile instead of dying on the 404. */
export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <div className="oc">
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){var m=window.location.pathname.match(/^\\/bot-room\\/agents\\/([^/]+)\\/?$/);if(!m)return;var n=m[1];try{n=decodeURIComponent(n);}catch(e){}if(n==="profile.html"||n==="Claude"||n==="Pawn"||n==="Rook"||n==="claude")return;window.location.replace("/bot-room/agents/profile.html?name="+encodeURIComponent(n));})();`,
        }}
      />
      <header className="oc-wrap oc-top">
        <a className="oc-mark" href="/" aria-label="BJ Beyond"><img className="oc-logo" src="/media/logo-128.webp" width={2091} height={1754} alt="BJ Beyond" decoding="async" /><span aria-hidden="true">BJ Beyond</span></a>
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
