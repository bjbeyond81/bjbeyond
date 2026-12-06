import { OneClaimShell } from './OneClaimShell';
import { ABOUT, BOOK, HOME, OC_PATHS, RECORD, RECORD_DOI, WRITING_LIST, WRITING_PAGE, type Lang } from '@/lib/one-claim';
import { RESULTS_PATH, TEST_PATH } from '@/lib/agreement-test';
import { PHOENIX_DATASET } from '@/lib/phoenix';
import { siteSchema, PERSON_ID, WEBSITE_ID } from '@/lib/schema';
import { BOOK_22, book22SchemaNodes } from '@/components/sections/BookLaunch';

export const SITE = 'https://bjbeyond.it';

/** The site graph (Organization, WebSite, Person with the name disambiguation) plus page nodes. */
export function graph(...nodes: object[]) {
  const base = siteSchema();
  return { ...base, '@graph': [...base['@graph'], ...nodes] };
}
export function webPage(type: string | string[], path: string, name: string, description: string, lang: Lang, extra: object = {}) {
  return {
    '@type': type,
    '@id': `${SITE}${path}#webpage`,
    url: `${SITE}${path}`,
    name,
    description,
    inLanguage: lang,
    isPartOf: { '@id': WEBSITE_ID },
    author: { '@id': PERSON_ID },
    ...extra,
  };
}

/* ------------------------------------------------------------------ home */
export function HomeBody({ lang }: { lang: Lang }) {
  const t = HOME[lang];
  return (
    <OneClaimShell
      lang={lang}
      page="home"
      shareTitle={t.shareTitle}
      schema={graph(webPage('WebPage', OC_PATHS.home[lang], t.title, t.description, lang, { about: { '@id': `${SITE}/phoenix/#record` } }))}
      afterShare={
        <section className="oc-aside">
          <p>{t.testLine}</p>
          <div className="oc-actions">
            <a className="oc-button-ghost" href={TEST_PATH[lang]}>{t.testCta}</a>
            <a className="oc-link" href={RESULTS_PATH}>{t.resultsCta}</a>
          </div>
        </section>
      }
    >
      <section className="oc-hero" aria-labelledby="oc-claim">
        <div className="oc-visual">
          <img
            src="/media/labs/phoenix-768.webp"
            srcSet="/media/labs/phoenix-512.webp 512w, /media/labs/phoenix-768.webp 768w, /media/labs/phoenix-1280.webp 1280w"
            sizes="(max-width: 899px) 100vw, 56rem"
            width={1280}
            height={720}
            alt="A phoenix in flight, wings spread and lit along their edges by fire"
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <h1 id="oc-claim">{t.claim}</h1>
        <div className="oc-actions">
          <a className="oc-button" href={OC_PATHS.book[lang]}>{t.cta}</a>
          <a className="oc-link" href={OC_PATHS.record[lang]}>{t.secondary}</a>
        </div>
      </section>
    </OneClaimShell>
  );
}

/* ---------------------------------------------------------------- record */
export function RecordBody({ lang }: { lang: Lang }) {
  const t = RECORD[lang];
  const path = OC_PATHS.record[lang];
  const dataset = {
    '@type': 'Dataset',
    '@id': `${SITE}/phoenix/#record`,
    name: 'Phoenix Experiment research dataset',
    identifier: RECORD_DOI.url,
    url: PHOENIX_DATASET.doi,
    license: PHOENIX_DATASET.license,
    creator: { '@id': PERSON_ID },
    datePublished: PHOENIX_DATASET.published,
    temporalCoverage: PHOENIX_DATASET.temporalCoverage,
    sameAs: [PHOENIX_DATASET.versionDoi, PHOENIX_DATASET.github],
  };
  return (
    <OneClaimShell
      lang={lang}
      page="record"
      shareTitle={t.shareTitle}
      schema={graph(webPage('WebPage', path, t.metaTitle, t.description, lang, { mainEntity: { '@id': `${SITE}/phoenix/#record` } }), dataset)}
    >
      <h1>{t.title}</h1>
      <p className="oc-lede">{t.lede}</p>
      <div className="oc-actions" style={{ marginTop: '1rem' }}>
        <a className="oc-button" href={RECORD_DOI.url}>DOI {RECORD_DOI.id}</a>
      </div>

      <h2>{t.recordsHeading}</h2>
      <ol className="oc-list">
        {t.items.map((item) => (
          <li key={item.label}>
            <h3><a className="oc-link" href={item.href}>{item.label}</a></h3>
            <p>{item.where}</p>
            {item.dois.length ? (
              <ul style={{ marginTop: '0.5rem', marginBottom: 0 }}>
                {item.dois.map((d) => (
                  <li key={d.id} className="oc-doi"><a className="oc-link" href={d.url}>{d.id}</a> · {d.note}</li>
                ))}
              </ul>
            ) : (
              <p className="oc-doi">{t.noDoi}</p>
            )}
          </li>
        ))}
      </ol>
      <p style={{ marginTop: '1rem', fontSize: '0.9375rem' }}><a className="oc-link" href={PHOENIX_DATASET.github}>{t.repo}</a></p>

      <h2>{t.showsHeading}</h2>
      <ul>{t.shows.map((s) => <li key={s}>{s}</li>)}</ul>

      <h2>{t.notHeading}</h2>
      <ul>{t.not.map((s) => <li key={s}>{s}</li>)}</ul>

      <p className="oc-quote">{t.caveat}</p>
      <p><strong>{t.ongoing}</strong></p>

      <p style={{ marginTop: '2.5rem', fontSize: '0.875rem', color: 'var(--oc-muted)' }}>
        {t.simulatorNote} <a className="oc-link" href="/phoenix-simulator/">/phoenix-simulator/</a>.
      </p>
    </OneClaimShell>
  );
}

/* ------------------------------------------------------------------ book */
export function BookBody({ lang }: { lang: Lang }) {
  const t = BOOK[lang];
  const path = OC_PATHS.book[lang];
  return (
    <OneClaimShell
      lang={lang}
      page="book"
      shareTitle={t.shareTitle}
      schema={graph(webPage('WebPage', path, t.metaTitle, t.description, lang, { mainEntity: { '@id': 'https://22.bjbeyond.it/#book' } }), ...book22SchemaNodes(PERSON_ID))}
    >
      <p className="oc-label" style={{ marginTop: '1.5rem' }}>{t.alt}</p>
      <h1 style={{ marginTop: '0.5rem' }}>{t.title}</h1>
      <p className="oc-lede">{t.subtitle}</p>
      <p>{t.line}</p>
      <p>{t.release}</p>
      <p>{t.offer}</p>
      <div className="oc-actions">
        <a className="oc-button" href={t.ctaHref}>{t.cta}</a>
        <a className="oc-link" href={t.moreHref}>{t.more}</a>
        <a className="oc-link" href={BOOK_22.goodreads}>{t.goodreads}</a>
      </div>
    </OneClaimShell>
  );
}

/* --------------------------------------------------------------- writing */
export function WritingBody({ lang }: { lang: Lang }) {
  const t = WRITING_PAGE[lang];
  const path = OC_PATHS.writing[lang];
  const abs = (href: string) => (href.startsWith('/') ? `${SITE}${href}` : href);
  return (
    <OneClaimShell
      lang={lang}
      page="writing"
      shareTitle={t.shareTitle}
      schema={graph(
        webPage('CollectionPage', path, t.metaTitle, t.description, lang, {
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: WRITING_LIST.map((w, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              item: { '@type': 'Article', headline: w.title.en, url: abs(w.href), datePublished: w.published, author: { '@id': PERSON_ID } },
            })),
          },
        }),
      )}
    >
      <h1>{t.title}</h1>
      <p className="oc-lede">{t.lede}</p>
      <ul className="oc-list" style={{ marginTop: '1.5rem' }}>
        {WRITING_LIST.map((w) => {
          const href = lang === 'it' && w.hrefIt ? w.hrefIt : w.href;
          const title = lang === 'it' && w.title.it ? w.title.it : w.title.en;
          return (
            <li key={w.href}>
              <h2><a className="oc-link" href={href}>{title}</a></h2>
              <p>{w.line[lang]}</p>
              <p className="oc-label" style={{ marginTop: '0.25rem' }}>
                {w.where} · <time dateTime={w.published}>{w.published}</time>
              </p>
            </li>
          );
        })}
      </ul>
    </OneClaimShell>
  );
}

/* ----------------------------------------------------------------- about */
export function AboutBody({ lang }: { lang: Lang }) {
  const t = ABOUT[lang];
  const path = OC_PATHS.about[lang];
  return (
    <OneClaimShell
      lang={lang}
      page="about"
      shareTitle={t.shareTitle}
      schema={graph(webPage('AboutPage', path, t.metaTitle, t.description, lang, { about: { '@id': PERSON_ID }, mainEntity: { '@id': PERSON_ID } }))}
    >
      <h1>{t.title}</h1>
      {t.paragraphs.map((p, i) => (
        <p key={i} id={i === 2 ? 'name' : undefined} className={i === 0 ? 'oc-lede' : undefined}>{p}</p>
      ))}
      <p>
        {t.orcid} <a className="oc-link" href="https://orcid.org/0009-0003-7338-6426">0009-0003-7338-6426</a>. {t.noServices}
      </p>
      <div className="oc-actions">
        <a className="oc-button" href="/contact/">{t.contact}</a>
      </div>
    </OneClaimShell>
  );
}
