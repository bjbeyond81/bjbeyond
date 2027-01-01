/**
 * Privacy and Cookie policy content, transcribed from the documents in
 * `public/docs/`. These are legal statements: nothing is reworded or softened
 * for tone, and the rebuild changed their presentation only.
 *
 * The site is English only. These statements keep the same facts and name
 * the Italian controller, the GDPR, and the Italian Privacy Code in English.
 *
 * WHERE THE COOKIE POLICY NOW DIVERGES FROM THE 2026 TRANSCRIPTION, and why a
 * document that is not to be reworded was nonetheless edited: it had stopped
 * describing the site. It named "Vercel Analytics o simili" while Google
 * Analytics 4 was what was actually running; it referred to a consent banner
 * "se presente" when there was none; and it stated in as many words that the
 * site used no advertising profiling cookies and shared no data with
 * advertisers — a sentence that a Meta pixel makes false the moment it is
 * switched on.
 *
 * A privacy policy that misdescribes the processing is not a lesser problem
 * than having no policy. So the cookie sections below are now derived from
 * `lib/analytics.ts` rather than written down beside it: the marketing rows
 * appear if and only if `META_PIXEL_ID` is set. The document cannot drift from
 * the site, because the same constant decides both.
 *
 * The privacy notice also records the Journal feed counts on bjbeyond.it:
 * aggregate volume only, with no cookies and no public stats page.
 */

export type LegalBlock =
  | { kind: 'text'; value: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'pairs'; items: { term: string; detail: string }[] }
  | { kind: 'ordered'; items: string[] }
  | { kind: 'table'; head: string[]; rows: string[][] }
  /** A standalone emphasised statement. */
  | { kind: 'callout'; value: string };

export interface LegalSection {
  id: string;
  heading: string;
  blocks: LegalBlock[];
}

export interface LegalDocument {
  index: string;
  eyebrow: string;
  title: string[];
  updated: string;
  intro: string;
  sections: LegalSection[];
  closing: string;
  /** Path the previous site served this document from. Kept working. */
  legacyPath: string;
}

import { META_PIXEL_ID } from './analytics';

const X_HANDLE = '@BJ_Beyond';
const X_URL = 'https://x.com/BJ_Beyond';

export const CONTACT_LINKS = { xHandle: X_HANDLE, xUrl: X_URL } as const;

export const PRIVACY: LegalDocument = {
  index: '01',
  eyebrow: 'LEGAL',
  title: ['PRIVACY', 'POLICY'],
  updated: '1 January 2027',
  legacyPath: '/pages/privacy-policy.html',
  intro:
    'BJ Beyond protects your privacy. This notice describes how personal data is collected, used, and protected under Regulation (EU) 2016/679 (GDPR), Legislative Decree 196/2003 (Italian Privacy Code), and the EDPB Guidelines.',
  sections: [
    {
      id: 'titolare',
      heading: 'Controller',
      blocks: [
        {
          kind: 'pairs',
          items: [
            { term: 'Controller', detail: 'BJ Beyond' },
            { term: 'Seat', detail: 'Verona, Italy' },
            { term: 'Email', detail: '{{email}}' },
            { term: 'X', detail: X_HANDLE },
          ],
        },
      ],
    },
    {
      id: 'dati-raccolti',
      heading: 'Data collected',
      blocks: [
        {
          kind: 'pairs',
          items: [
            {
              term: 'Browsing data',
              detail:
                'IP address, browser type, device, pages visited, and time on page, through hosting logs or anonymous analytics.',
            },
            {
              term: 'Phoenix Simulator data',
              detail:
                'Post text you paste is processed locally or through an API (Claude/Groq) and is not stored permanently on our server.',
            },
            {
              term: 'Contact data',
              detail: 'Name, email, and message if you write via the form or email.',
            },
          ],
        },
        {
          kind: 'callout',
          value: 'We do not collect special-category data and we do not sell data to third parties.',
        },
        {
          kind: 'text',
          value:
            'Request counts for the Journal feeds on bjbeyond.it are aggregate only: volume, which feed, and a coarse reader family such as Feedly or a browser. No names, IP addresses, or raw User-Agent strings are stored. The Journal feed counts themselves remain without tracking cookies. Website pages may load the X pixel with consent. These counts are private, not a public stats page.',
        },
      ],
    },
    {
      id: 'paul-chat',
      heading: 'Talk to Paul — the public chat demo',
      blocks: [
        {
          kind: 'text',
          value:
            'On the page /paul/demo/ you can try a short public demo chat with Paul, the AI agent described on the page /paul/. The demo is limited to five messages per visitor per day. What you type is processed in real time to produce the reply and is not stored: conversations are not recorded, kept, or used to train anything. If you switch on the comparison view, the same question is also sent once to the model Paul chose for it, on its own and without his instructions, so the two answers can be shown side by side; nothing extra is collected or stored. The replies are generated through the model providers Google (Gemini) and Anthropic, under their data-processing terms; please do not share personal data in the demo.',
        },
        {
          kind: 'text',
          value:
            'For abuse prevention only, a technical log is kept for at most 30 days: the timestamp, a hashed — not readable — form of the visitor’s IP address, whether the anti-injection screen held the message, and the message count. The demo sets no cookies and builds no profiles.',
        },
      ],
    },
    {
      id: 'finalita',
      heading: 'Purposes and legal basis',
      blocks: [
        {
          kind: 'ordered',
          items: [
            'Providing the service you ask for, including the Phoenix Simulator — GDPR art. 6.1.b.',
            'Improving the site and measuring use in anonymous form — legitimate interest.',
            'Replying to contact requests — consent or legitimate interest.',
            'Complying with legal obligations.',
          ],
        },
      ],
    },
    {
      id: 'trasferimenti',
      heading: 'Transfers outside the EU',
      blocks: [
        {
          kind: 'text',
          value: META_PIXEL_ID
            ? 'We use processors (hosting, Anthropic, Groq, Google Ireland Ltd., Meta Platforms Ireland Ltd.) under Standard Contractual Clauses or an adequacy decision. Google and Meta may transfer data to the United States under the EU-US Data Privacy Framework. With consent, X receives advertising measurement data; see its privacy notice (https://x.com/en/privacy) for details on processing and international transfers.'
            : 'We use processors (hosting, Anthropic, Groq, Google Ireland Ltd.) under Standard Contractual Clauses or an adequacy decision. Google may transfer data to the United States under the EU-US Data Privacy Framework. With consent, X receives advertising measurement data; see its privacy notice (https://x.com/en/privacy) for details on processing and international transfers.',
        },
      ],
    },
    {
      id: 'diritti',
      heading: 'Your rights (GDPR)',
      blocks: [
        { kind: 'text', value: 'You can, at any time:' },
        {
          kind: 'list',
          items: [
            'Access, rectify, erase, restrict, or object to processing',
            'Ask for portability',
            'Withdraw consent',
          ],
        },
        {
          kind: 'text',
          value: 'Write to {{email}}. I reply within 30 days.',
        },
      ],
    },
    {
      id: 'conservazione',
      heading: 'Retention',
      blocks: [
        {
          kind: 'text',
          value:
            'Data is kept only as long as needed: browsing logs for 12–24 months at most, contact data until the request is closed.',
        },
      ],
    },
    {
      id: 'modifiche',
      heading: 'Changes',
      blocks: [
        {
          kind: 'text',
          value: 'Updates are published on this page with a new date.',
        },
      ],
    },
  ],
  closing:
    'Questions: write on X or by email. One step beyond AI — with respect for your privacy.',
};

export const COOKIES: LegalDocument = {
  index: '02',
  eyebrow: 'LEGAL',
  title: ['COOKIE', 'POLICY'],
  updated: '10 December 2026',
  legacyPath: '/pages/cookie-policy.html',
  intro:
    'This Cookie Policy supplements the Privacy Policy and explains how BJ Beyond uses cookies on bjbeyond.it and 22.bjbeyond.it.',
  sections: [
    {
      id: 'cosa-sono',
      heading: 'What cookies are',
      blocks: [
        {
          kind: 'text',
          value:
            'Cookies are small text files the site stores on your device to remember preferences and keep the site working.',
        },
      ],
    },
    {
      id: 'tipi',
      heading: 'Cookies used',
      blocks: [
        {
          kind: 'table',
          head: ['Type', 'Description', 'Duration', 'Control'],
          rows: [
            [
              'Strictly necessary',
              'Required for navigation and site functions, including the simulator',
              'Session / 1 year',
              'Required — cannot be switched off',
            ],
            ['Preferences', 'Remember choices such as consent', '6 months', 'You can manage them'],
            [
              'Analytics',
              'Google Analytics 4 (Google Ireland Ltd.): visit statistics, pages viewed, traffic source. Set only after your consent.',
              '13 months',
              'You can refuse',
            ],
            ...(META_PIXEL_ID
              ? [
                  [
                    'Marketing',
                    'Meta Pixel (Meta Platforms Ireland Ltd.): measurement of Facebook and Instagram campaigns and custom audiences. Set only after your consent.',
                    '3 months',
                    'Puoi rifiutare',
                  ],
                ]
              : []),
            ['Marketing', 'X Pixel: campaign measurement and advertising audiences, only after consent. See https://x.com/en/privacy and https://help.x.com/en/rules-and-policies/x-cookies.', 'Varies by cookie; see X cookie information', 'You can refuse'],
            ['Functional', 'For tools such as Phoenix Simulator', 'Session', 'Required'],
          ],
        },
        {
          kind: 'callout',
          value: META_PIXEL_ID
            ? 'No analytics or marketing cookie is set before your consent. If you refuse, or if you ignore the banner, Google, Meta and X scripts are not loaded.'
            : 'No analytics cookie is set before your consent. If you refuse, or if you ignore the banner, Google and X scripts are not loaded.',
        },
      ],
    },
    {
      id: 'gestione',
      heading: 'How to manage cookies',
      blocks: [
        {
          kind: 'list',
          items: [
            'On the first visit a banner asks you to accept non-essential cookies. Until you choose, none of them are set.',
            'You can change that choice at any time from the COOKIE PREFERENCES link at the bottom of every page.',
            'You can delete or block them in your browser settings (Chrome, Firefox, Safari, and others).',
            'Per istruzioni dettagliate: aboutcookies.org',
          ],
        },
        {
          kind: 'text',
          value:
            'If you disable some cookies, parts of the site, including the simulator, may not work fully.',
        },
      ],
    },
    {
      id: 'aggiornamenti',
      heading: 'Updates',
      blocks: [
        {
          kind: 'text',
          value:
            'This policy can change. Check the update date.',
        },
      ],
    },
  ],
  closing: 'Questions: write by email or on X.',
};
