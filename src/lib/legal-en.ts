/*
 * Cuwan's part of the terms of service and the privacy notice, English, placed in the base text of
 * legal-base-en.js. Keep legal-id.ts in step: the same section ids, the same facts.
 *
 * Each fact is from the command line at its main branch (docs/plan.md of sgnd/cuwan, sections "Goal" and
 * "Works today") or from this site's own code: src/middleware.ts (the `lang` cookie), public/theme.js
 * (the `efolusi-theme` storage key and the `efolusi_theme` cookie of Meridian's theme button), next.config.ts (the hosts of Cloudflare Web Analytics, which
 * is on; the base's `webAnalytics` item says what it records) and wrangler.jsonc (served by Cloudflare,
 * with its logs on). A part names nothing that is not built.
 */

import { privacy as basePrivacy, terms as baseTerms, webAnalytics } from './legal-base-en.js'
import { composeLegal } from './legal-compose.js'
import type { LegalDocument, LegalPart } from './legal'

const LINKS = { terms: '/{lang}/terms', privacy: '/{lang}/privacy' }
// The day this part last changed. A page shows the later of it and the base's own date.
const UPDATED = '2026-12-26'

export const termsPart: LegalPart = {
  links: LINKS,
  updated: UPDATED,
  meta: {
    title: 'Terms of service',
    description:
      'The terms for Cuwan from PT Efolusi Dunia Teknologi: the base text for every Efolusi product, and the part for the Cuwan command line and this website.',
  },
  title: 'Cuwan terms of service',
  scope: [
    {
      ul: [
        '**Cuwan**, a command line that runs grid trading bots on crypto exchanges from your own computer. See [Cuwan](#cuwan) and [Trading with Cuwan](#trading).',
        '**cuwan.efolusi.com**, this website. See [This website](#site).',
      ],
    },
  ],
  sections: [
    {
      id: 'cuwan',
      head: 'Cuwan',
      blocks: [
        'Cuwan is a command line that runs grid trading bots, spot and futures, on the crypto exchanges you add. You, or an AI agent you run, use it on your own computer, so [Software that runs on your device](#device) applies to it. We do not run Cuwan for anyone, and Cuwan has no account to sign in to.',
        'Cuwan is released on GitHub for macOS and Linux, with signed checksums, and you can also build it from its source code. The code is published at [github.com/sgnd/cuwan](https://github.com/sgnd/cuwan) under the GNU Affero General Public License, version 3 (AGPL-3.0), and that licence governs how you may use, copy, change and share it. The AGPL-3.0 covers the command line only. This website has a licence of its own (see [This website](#site)).',
        'Cuwan connects only to the exchanges you add, with the keys you give it. Its bots, your exchange keys and its history stay on your computer. We receive no order, trade, balance or key from Cuwan, and we never hold your funds.',
      ],
    },
    {
      id: 'trading',
      head: 'Trading with Cuwan',
      blocks: [
        'Cuwan is a tool. It places and refills the orders of the grid you set, in the price range you choose, and the closing orders of the exits you set and of the guards that always apply (see [the risk page](/{lang}/risk)). It gives no trading signal or advice, and it makes no promise of profit.',
        "You can lose all the money you put in. On futures, leverage turns a small price move into a large loss, and the exchange can liquidate the position and take the whole margin. Cuwan's guards do not prevent losses: each one acts only in the cases that [the risk page](/{lang}/risk) describes, and a bot can lose money while no guard acts. Read the risk page before you trade with real money.",
        'Use an exchange key that can trade and cannot withdraw or transfer funds. On Binance, Cuwan checks the key and refuses one that can withdraw or transfer funds.',
        'You are responsible for every order placed with your keys, also when an AI agent you run starts or drives a bot. You are also responsible for:',
        {
          ul: [
            "following the exchange's own terms, including its rules on trading through its API;",
            'checking that automated trading, and the kind of trading you do, are allowed where you live;',
            'paying the tax that applies to your trading.',
          ],
        },
      ],
    },
    {
      id: 'site',
      head: 'This website',
      blocks: [
        'The website cuwan.efolusi.com describes Cuwan. You cannot sign in or send a form on it. It runs no bot and never receives an exchange key. We work to keep its information accurate but do not guarantee it.',
        'Its source code is published at [github.com/efolusi/cuwan](https://github.com/efolusi/cuwan) under the Efolusi Reference License in its LICENSE file. That licence lets you read the code and run the site on your own machine. It does not let you copy the site, or a substantial part of it, into another site or product, and it does not cover the Cuwan name, the logo or the text. Meridian, the design system the site is built with, stays under the Apache License 2.0.',
      ],
    },
  ],
}

export const privacyPart: LegalPart = {
  links: LINKS,
  updated: UPDATED,
  meta: {
    title: 'Privacy notice',
    description:
      'How PT Efolusi Dunia Teknologi handles personal data for Cuwan: the base text of every Efolusi product, and the part for the Cuwan command line and site.',
  },
  title: 'Cuwan privacy notice',
  scope: [
    {
      ul: ['**Cuwan**, the command line. See [Cuwan](#cuwan).', '**cuwan.efolusi.com**, this website. See [cuwan.efolusi.com](#site).'],
    },
  ],
  sections: [
    {
      id: 'cuwan',
      head: 'Cuwan',
      blocks: [
        'Cuwan runs on your own computer, so [Software on your device](#device) applies to it. Its bots, your exchange keys and its history, including the log of what it did and who asked, are kept in `~/.cuwan`, or in the folder that `CUWAN_HOME` names, on that computer. The exchange keys are encrypted there, with a key that the macOS keychain or the Linux Secret Service holds.',
        'Cuwan connects only to the exchanges you add, to place and read your orders and to read your balances and positions. Each exchange handles that data under its own privacy policy. Cuwan sends nothing to us, so we hold no personal data from it.',
        'To delete what Cuwan stored, delete `~/.cuwan`, or the folder that `CUWAN_HOME` names. The key that encrypts your exchange keys stays in the keychain or the Secret Service until you remove it there. What you answer for when you trade is in the [terms]({terms}#trading).',
      ],
    },
    {
      id: 'site',
      head: 'cuwan.efolusi.com',
      blocks: [
        {
          ul: [
            '**Requests and security:** Cloudflare serves the site. It processes request data such as your IP address and browser to deliver and protect the site, and keeps a log of the requests the site answers. Legal basis: legitimate interests, to run and protect the site. Request logs stay in our Cloudflare account for at most 7 days, and we keep no other copy.',
            webAnalytics,
            '**Language:** when you open cuwan.efolusi.com with no language in the address, the site picks English or Indonesian: the language you chose before, else the language your browser asks for, else the country that Cloudflare finds for your IP address, else English. It does not keep that country. When you open a page in one language, a cookie named `lang` remembers that language for one year. Legal basis: legitimate interests, to show the site in your language.',
            '**Theme:** when you choose light or dark with the switch at the top of the page, your browser keeps the choice in its own storage, under `efolusi-theme`, and in a cookie named `efolusi_theme` on efolusi.com, so the other Efolusi sites open in the same theme. The cookie holds only `light` or `dark`.',
          ],
        },
        'The site has no form, so it collects nothing you type. A link to GitHub takes you to GitHub, which handles your visit under its own privacy policy.',
        'How long:',
        { ul: ['The `lang` cookie: one year.', 'The `efolusi_theme` cookie: one year.', 'The theme choice in the storage of your browser: until you clear it.'] },
        'Service provider for cuwan.efolusi.com: Cloudflare (delivery, protection, request logs and visit statistics).',
      ],
    },
  ],
}

export const terms: LegalDocument = composeLegal(baseTerms, termsPart)
export const privacy: LegalDocument = composeLegal(basePrivacy, privacyPart)
