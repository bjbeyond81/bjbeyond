/**
 * The site's structured data, built from `lib/content.ts`.
 *
 * WHAT THIS REPLACES. There was a `public/schema.json` describing the
 * organisation, and nothing in the site ever referenced it — no
 * `<script type="application/ld+json">`, no `<link>`. A crawler had no way to
 * find it and no reason to look, so the file had been describing the site to
 * nobody since it was written. It had also drifted: it pointed at an
 * `og-image.jpg` that does not exist, still listed the Linktree the owner has
 * replaced, and used `contact`, which is not a schema.org property at all — the
 * spelling is `contactPoint`, and a term that is not in the vocabulary is
 * ignored rather than reported.
 *
 * WHY IT IS DERIVED RATHER THAN WRITTEN. Structured data is a second copy of
 * facts the site already states, which makes it the kind of file that is
 * correct on the day it is written and wrong within a year — the Linktree entry
 * is exactly that failure. Everything below reads `SITE`, `SOCIAL` and
 * `CONTACT`, so changing a social link in one place changes what Google is
 * told, and there is no second place to forget.
 *
 * WHAT IT BUYS. This is the vocabulary Google reads to decide that `BJ Beyond`
 * is an entity rather than a phrase: it is what a knowledge panel is assembled
 * from, and `sameAs` is how the accounts on X, TikTok, Threads, Reddit and
 * Substack get attached to the same entity instead of floating separately.
 *
 * NOT INCLUDED, deliberately: the owner's legal name. It appears in the privacy
 * policy because a data controller has to be named there, which is a different
 * act from publishing it as machine-readable metadata on every page of the
 * site. The `founder` Person node uses the brand pseudonym only.
 */
import { BEYOND, CONTACT, FAQ, SITE, SOCIAL } from './content';
import { absoluteUrl } from './routes';

/**
 * Stable `@id`s, so the two nodes can reference each other instead of repeating
 * themselves. A fragment on the site's own URL is the convention: it names the
 * thing without claiming the URL resolves to it.
 */
export const ORGANISATION_ID = `${SITE.url}/#organization`;
export const WEBSITE_ID = `${SITE.url}/#website`;
export const PERSON_ID = `${SITE.url}/#person`;

/**
 * The canonical brand paragraph (presence audit, 2026-10-04, section 9). Used
 * only in structured data; the visible meta description stays `SITE.description`.
 */
const ENTITY_DESCRIPTION =
  'BJ Beyond is an independent writer based in Verona, Italy, exploring contemporary art, AI, authorship and human judgment, with research on art market intelligence, artist positioning, data systems and AI + Human Edge. Human Edge is the author’s thesis; the Phoenix Experiment is a recovered-archive case study of unprompted phoenix images on X. Phoenix Soulfire is the current five-test judgment framework.';

/** The Journal, served from GitHub Pages and canonical to itself. */
const JOURNAL_URL = 'https://bjbeyond81.github.io/studio/';
const AMAZON_AUTHOR_URL = 'https://www.amazon.com/author/bjbeyond';
/* The owner's channel (@Bj_Beyond). NOT youtube.com/@bjbeyond, which is someone else's. */
const YOUTUBE_URL = 'https://www.youtube.com/@Bj_Beyond';
/* The author's Goodreads page (author ID 72131676, verified 14 Dec 2026). */
const GOODREADS_AUTHOR_URL = 'https://www.goodreads.com/author/show/72131676.BJ_Beyond';
const ORCID_URL = 'https://orcid.org/0009-0003-7338-6426';
const WIKIDATA_URL = 'https://www.wikidata.org/wiki/Q141600525';

/**
 * The Person's canonical `sameAs`: ONE list, merged from the profiles the
 * Organization node derives from `SOCIAL` plus the scholarly and book
 * records (ORCID, Wikidata, Goodreads) that belong to the person rather
 * than the brand accounts. Two different Person lists used to be served in
 * different blocks (GEO audit, 18 Dec 2026); this is the single list every
 * Person node uses.
 */
const PERSON_SAME_AS = [
  ...SOCIAL.map((social) => social.href),
  'https://github.com/bjbeyond81',
  YOUTUBE_URL,
  AMAZON_AUTHOR_URL,
  JOURNAL_URL,
  ORCID_URL,
  WIKIDATA_URL,
  GOODREADS_AUTHOR_URL,
];

/**
 * One `@graph` rather than two script tags, which is how you say that these
 * nodes describe one site — `publisher` below is a reference to the node above
 * rather than a second copy of it.
 */
export function siteSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        /* Organisation for the entity graph only. No ProfessionalService and
           no `areaServed`: BJ Beyond offers no services, so it declares no
           service area. */
        '@type': 'Organization',
        '@id': ORGANISATION_ID,
        name: SITE.name,
        /* Every spelling the brand circulates under online. Without this, a
           crawler or an LLM treats "BJ Beyond", "Bj_Beyond" and "bjbeyond" as
           three unrelated strings instead of one entity. */
        alternateName: ['BJ Beyond', 'Bj_Beyond', 'BJ BEYOND', 'bjbeyond'],
        url: absoluteUrl('/'),
        description: ENTITY_DESCRIPTION,
        slogan: SITE.tagline,
        /* Google reads `logo` for the mark and `image` for a representative
           picture; they are different jobs and it wants both. */
        logo: absoluteUrl('/media/logo-512.webp'),
        image: absoluteUrl('/opengraph-image.jpg'),
        /* Pseudonymous founder node: brand name only, never the legal name. */
        founder: { '@id': PERSON_ID },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Verona',
          addressCountry: 'IT',
        },
        knowsAbout: [
          'contemporary art',
          'art market intelligence',
          'artist positioning and provenance',
          'human judgment',
          'authorship',
          'Phoenix Experiment',
          'Phoenix Soulfire',
          'art authentication',
          'data systems',
          'AI sycophancy and Human Edge',
        ],
        /*
          The only address. A former collaborator address is not a contact
          point of BJ Beyond and is not published here.
        */
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: CONTACT.emails[0].role.toLowerCase(),
          url: absoluteUrl('/contact/'),
          availableLanguage: ['English', 'Italian'],
        },
        /* The whole point of the graph: these accounts and this organisation
           are one entity. Derived, so removing a platform removes it here. */
        sameAs: [
          ...SOCIAL.map((social) => social.href),
          /* Profiles that are not in the SOCIAL nav but belong to the same entity. */
          'https://www.wikidata.org/wiki/Q141600525',
          'https://github.com/bjbeyond81',
          YOUTUBE_URL,
          AMAZON_AUTHOR_URL,
          JOURNAL_URL,
        ],
      },
      {
        /* The person behind the practice, under the brand pseudonym. No legal
           name, no photo: both are the owner's call to add. */
        '@type': 'Person',
        '@id': PERSON_ID,
        name: SITE.name,
        alternateName: ['BJ Beyond', 'Bj_Beyond', 'BJ'],
        url: absoluteUrl('/about/'),
        jobTitle: 'Independent writer',
        description: ENTITY_DESCRIPTION,
        disambiguatingDescription:
          'BJ Beyond is an independent writer based in Verona, Italy (ORCID 0009-0003-7338-6426), with no university or institutional affiliation. Not to be confused with the bioethics researcher at the University of Verona, or the researcher affiliated with the University of Trento (ORCID 0000-0002-8813-215X).',
        worksFor: { '@id': ORGANISATION_ID },
        homeLocation: {
          '@type': 'Place',
          address: { '@type': 'PostalAddress', addressLocality: 'Verona', addressCountry: 'IT' },
        },
        sameAs: PERSON_SAME_AS,
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: absoluteUrl('/'),
        name: SITE.name,
        description: SITE.description,
        publisher: { '@id': ORGANISATION_ID },
        inLanguage: 'en',
      },
    ],
  };
}

/**
 * `/about/` — an `AboutPage` whose subject is the Organization node above.
 *
 * Referenced by `@id`, never restated: the page says "this document is about
 * that entity", and the entity itself is defined once, in `siteSchema()`, which
 * the layout already embeds on this page. Same rule as the rest of this file —
 * no owner's legal name.
 */
export function aboutPageSchema() {
  const url = absoluteUrl('/about/');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${url}#webpage`,
        url,
        name: `Who is ${SITE.name}`,
        description: `${BEYOND.lede} ${BEYOND.body[0]}`,
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORGANISATION_ID },
        mainEntity: { '@id': ORGANISATION_ID },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: absoluteUrl('/opengraph-image.jpg'),
          width: 1200,
          height: 630,
        },
        breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE.name, item: SITE.url },
          { '@type': 'ListItem', position: 2, name: 'About', item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        url,
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORGANISATION_ID },
        mainEntity: FAQ.items.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ],
  };
}
