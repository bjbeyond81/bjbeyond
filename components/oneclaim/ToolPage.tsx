import { OneClaimShell } from './OneClaimShell';
import { JudgmentTool } from './JudgmentTool';
import { graph, webPage, SITE } from './pages';
import { OC_PATHS, TOOL, type Lang } from '@/lib/one-claim';
import { TEST_PATH } from '@/lib/agreement-test';
import { PERSON_ID } from '@/lib/schema';

/* Its own module: only the tool pages import the client island. */
export function ToolBody({ lang }: { lang: Lang }) {
  const t = TOOL[lang];
  const path = OC_PATHS.tool[lang];
  return (
    <OneClaimShell
      lang={lang}
      page="tool"
      shareTitle={t.shareTitle}
      schema={graph(
        webPage('WebPage', path, t.metaTitle, t.description, lang, { mainEntity: { '@id': `${SITE}${path}#app` } }),
        { '@type': 'WebApplication', '@id': `${SITE}${path}#app`, name: t.title, url: `${SITE}${path}`, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', isAccessibleForFree: true, inLanguage: 'en', creator: { '@id': PERSON_ID }, sameAs: `${SITE}/judgment/` },
      )}
    >
      <h1>{t.title}</h1>
      <p className="oc-lede">{t.lede}</p>
      <JudgmentTool lang={lang} />
      <noscript><p style={{ marginTop: '1rem' }}>{t.noscript} <a className="oc-link" href="/judgment/">{t.fullTool}</a></p></noscript>
      <p style={{ marginTop: '1.5rem', fontSize: '0.9375rem' }}>{t.note} <a className="oc-link" href="/judgment/">{t.fullTool}</a></p>

      <h2>{t.testHeading}</h2>
      <p>{t.testLine}</p>
      <p><a className="oc-link" href={TEST_PATH[lang]}>{t.testLink}</a></p>
    </OneClaimShell>
  );
}

