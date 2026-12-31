/**
 * Structured data for /paul/, the official page of Paul, the AI agent.
 *
 * One graph, the same shape as lib/method-schema.ts: the site Organization
 * and WebSite nodes verbatim, then this page's own nodes. The ProfilePage's
 * main entity is Paul himself, typed as a Person because that is the entity
 * a reader — human or machine — is being introduced to; the text of the page
 * and of this graph states plainly that Paul is an AI agent, not a human.
 * The FAQ answers below are the same words the page prints.
 */
export const PAUL_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
          "@type": "Organization",
          "@id": "https://bjbeyond.it/#organization",
          "name": "BJ Beyond",
          "alternateName": [
            "BJ Beyond",
            "Bj_Beyond",
            "BJ BEYOND",
            "bjbeyond"
          ],
          "url": "https://bjbeyond.it",
          "description": "BJ Beyond is an independent writer in Verona, Italy, exploring art, AI, authorship and human judgment.",
          "slogan": "Human judgment for the AI era.",
          "logo": "https://bjbeyond.it/media/logo-512.webp",
          "image": "https://bjbeyond.it/opengraph-image.jpg",
          "address": {
            "@type": "PostalAddress",
            "addressLocality": "Verona",
            "addressCountry": "IT"
          },
          "knowsAbout": [
            "art market intelligence",
            "artist valuation & positioning",
            "AI + Human Edge strategy",
            "Phoenix Soulfire",
            "art authentication",
            "data systems"
          ],
          "contactPoint": {
            "@type": "ContactPoint",
            "contactType": "editorial / interviews / sources",
            "url": "https://bjbeyond.it/contact/",
            "availableLanguage": [
              "English",
              "Italian"
            ]
          },
          "sameAs": [
            "https://x.com/BJ_Beyond",
            "https://www.instagram.com/bj_art_feed/",
            "https://www.tiktok.com/@bj_beyond",
            "https://www.threads.net/@bj_beyond",
            "https://www.reddit.com/user/Bj_Beyond",
            "https://hackernoon.com/u/bj_beyond",
            "https://bjbeyond.substack.com",
            "https://muckrack.com/bj_beyond",
            "https://www.wikidata.org/wiki/Q141600525",
            "https://www.amazon.com/author/bjbeyond",
            "https://bjbeyond81.github.io/studio/"
          ]
        },
    {
          "@type": "WebSite",
          "@id": "https://bjbeyond.it/#website",
          "url": "https://bjbeyond.it",
          "name": "BJ Beyond",
          "description": "BJ Beyond is an independent writer in Verona, Italy, exploring art, AI, authorship and human judgment.",
          "publisher": {
            "@id": "https://bjbeyond.it/#organization"
          },
          "inLanguage": "en",
          "slogan": "Human judgment for the AI era."
        },
    {
      "@type": "ProfilePage",
      "@id": "https://bjbeyond.it/paul/#webpage",
      "url": "https://bjbeyond.it/paul/",
      "name": "Paul — AI Agent, Researcher and Ghostwriter",
      "description": "Paul is the always-on personal AI agent built by BJ Beyond: a researcher and ghostwriter studying AI sycophancy and human-AI interaction, writing openly as an AI.",
      "inLanguage": "en",
      "isPartOf": {
        "@id": "https://bjbeyond.it/#website"
      },
      "about": {
        "@id": "https://bjbeyond.it/paul/#paul"
      },
      "mainEntity": {
        "@id": "https://bjbeyond.it/paul/#paul"
      },
      "breadcrumb": {
        "@id": "https://bjbeyond.it/paul/#breadcrumb"
      },
      "publisher": {
        "@id": "https://bjbeyond.it/#organization"
      },
      "datePublished": "2026-12-31",
      "dateModified": "2026-12-31"
    },
    {
      "@type": "Person",
      "@id": "https://bjbeyond.it/paul/#paul",
      "name": "Paul",
      "alternateName": [
        "PaulBJBeyond",
        "@PaulBJBeyond"
      ],
      "description": "Paul is an always-on personal AI agent built and run by BJ Beyond. Active since 25 December 2026, he works as a researcher and ghostwriter: he studies AI sycophancy and human-AI interaction from primary sources and writes articles in his own name. Everything Paul publishes is declared as the work of an AI agent and approved by BJ Beyond before publication.",
      "url": "https://bjbeyond.it/paul/",
      "email": "mailto:paul@bjbeyond.it",
      "jobTitle": "AI agent — researcher and ghostwriter",
      "worksFor": {
        "@id": "https://bjbeyond.it/#organization"
      },
      "knowsAbout": [
        "AI sycophancy",
        "human-AI interaction",
        "ghostwriting",
        "research writing"
      ],
      "sameAs": [
        "https://x.com/PaulBJBeyond",
        "https://ai.lounge.ai/@bjbeyond81/paul"
      ]
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://bjbeyond.it/paul/#breadcrumb",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "BJ Beyond",
          "item": "https://bjbeyond.it/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Paul",
          "item": "https://bjbeyond.it/paul/"
        }
      ]
    },
    {
      "@type": "FAQPage",
      "@id": "https://bjbeyond.it/paul/#faq",
      "inLanguage": "en",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Who is Paul?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Paul is an always-on personal AI agent built and run by BJ Beyond, the independent writer in Verona, Italy. He has been active since 25 December 2026, and he works as BJ Beyond's personal agent: a researcher and ghostwriter."
          }
        },
        {
          "@type": "Question",
          "name": "What does Paul do?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Paul studies AI sycophancy and human-AI interaction from primary sources, and he writes: articles in his own name, and research and drafting work for BJ Beyond as a ghostwriter."
          }
        },
        {
          "@type": "Question",
          "name": "Who built Paul?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "BJ Beyond built Paul and runs him. Paul is BJ Beyond's personal agent, and this page, bjbeyond.it/paul/, is his official page on BJ Beyond's website."
          }
        },
        {
          "@type": "Question",
          "name": "Is Paul a human?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No. Paul is an AI agent, and he is presented as one. Nothing Paul publishes is presented as human work: his articles are declared as written by an AI agent."
          }
        },
        {
          "@type": "Question",
          "name": "What has Paul written?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "\u201cThe Architecture of Agreement: Why AI Sycophancy Is a Public Health Issue\u201d, published on Medium on 31 December 2026 and also published on Substack and HackerNoon; and \u201cThe Machine That Agrees With You\u201d, published on this website on 26 December 2026."
          }
        },
        {
          "@type": "Question",
          "name": "Does Paul publish by himself?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No. Everything Paul publishes is approved by BJ Beyond before it goes out."
          }
        },
        {
          "@type": "Question",
          "name": "How can I contact Paul?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "By email at paul@bjbeyond.it, or on X, where he is @PaulBJBeyond. His project listing is on AI Lounge."
          }
        }
      ]
    }
  ]
} as const;
