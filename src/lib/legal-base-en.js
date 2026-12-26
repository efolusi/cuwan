/*
 * SPDX-License-Identifier: LicenseRef-Efolusi-Reference-License
 * Copied from efolusi/efolusi at 36a5e1210f00e1951cd7ae3181dc38491539212c. Copyright (c) 2026 PT Efolusi Dunia Teknologi.
 * Licensed under the Efolusi Reference License, https://github.com/efolusi/efolusi/blob/36a5e1210f00e1951cd7ae3181dc38491539212c/LICENSE,
 * not under the license of this repository. It may stay, unchanged, in this repository and its forks;
 * it may not be used for another product, site or service.
 */
/*
 * The base Terms of service and Privacy notice of PT Efolusi Dunia Teknologi, English.
 *
 * This text is true for every Efolusi product. A product site takes this file and legal-base-id.js at a commit
 * and adds a part of its own: what the product is, what data it handles, any rule that applies only to it
 * (docs/legal-base.md). Keep legal-base-id.js in step: the same section ids, the same facts.
 *
 * LEGAL_VERSION is the version efolusi.com shows. It must equal LEGAL_TERMS_VERSION and LEGAL_PRIVACY_VERSION
 * of the my.efolusi.com API once this text is live, or accounts are not asked to accept it.
 *
 * LEGAL_UPDATED is the day this base text last changed. A page shows the later of it and its part's own
 * `updated` date, beside the base's version (composeLegal in app/lib/legal-compose.js, docs/legal-base.md).
 *
 * webAnalytics is a list item a site puts in its own section when it runs Cloudflare Web Analytics, so every
 * site says the same about it. Checked on 2026-12-23 against Cloudflare's pages (docs/legal-base.md).
 *
 * googleAnalytics is a list item a site puts in its own section when it runs Google Analytics behind the consent
 * bar (docs/consent.md). Checked on 2026-12-24 against Google's pages (docs/legal-base.md).
 *
 * Inline markup: [label](href) and **strong** (app/lib/legal-inline.js). {terms} and {privacy} in a link
 * become the address where the site serves that document (app/lib/legal-compose.js).
 */

export const LEGAL_VERSION = '2026-12-25';
export const LEGAL_UPDATED = '2026-12-25';
export const ENTITY = 'PT Efolusi Dunia Teknologi';
export const ADDRESS = 'Bumi Cikande Indah, Blok D12 No 15, Cikande, Kab. Serang, Banten 42186, Indonesia';
export const EMAIL = '[hi@efolusi.com](mailto:hi@efolusi.com)';
export const SECURITY_EMAIL = '[security@efolusi.com](mailto:security@efolusi.com)';

const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const metaLine = (updated) => `${ENTITY} · Version ${LEGAL_VERSION} · Last updated ${DATE.format(new Date(`${updated}T00:00:00Z`))}`;

const SECURITY_REPORT = `To report a security issue, email ${SECURITY_EMAIL} privately with the details. Do not report it in a public issue or forum.`;

const language =
  'This text is published in English and Indonesian. If the two differ, the Indonesian version prevails for people in Indonesia and the English version prevails for everyone else.';

export const webAnalytics =
  '**Visit statistics:** Cloudflare Web Analytics runs on the site. For each page view, a script in your browser reports to Cloudflare how long the page took to load. Cloudflare records the address of the page without the part after a question mark (the query string), the page that linked to it, and your country, browser, operating system and type of device. Web Analytics sets no cookie and keeps nothing in your browser storage. Cloudflare does not use it to follow you from one website to another. Cloudflare keeps every page view for 7 days, then only a sample of about 10 percent. Cloudflare shows us the statistics of the last six months. Legal basis: legitimate interests, to see how the site is used and how fast it loads.';

export const googleAnalytics =
  "**Google Analytics, only if you accept it:** a bar on the site asks whether Google Analytics may run. Until you accept, the site loads nothing from Google. If you accept, the Google tag in your browser sends Google, which processes the data for us, the address and title of each page you view, the page you came from, and how long the page is open in front of you; when you scroll to the end of a page, follow a link to another website, download a file, start or send a form, or search the site; and your browser, operating system, device type, screen size and language. Google uses your IP address to work out your approximate location (country, region and city) and then discards it; it does not store the IP address. The tag sets two cookies on the site, _ga and _ga_<id>, which hold a random identifier to tell visits apart, for up to two years. Advertising features and Google signals are off, so the data is not used for advertising or joined with a Google account. Google keeps the data for **2 months**; totals in reports are kept longer. Legal basis: consent. You can withdraw it at any time with **Cookie settings** at the bottom of every page: the site then deletes the Google Analytics cookies and loads Google Analytics no more. Google's [browser add-on](https://tools.google.com/dlpage/gaoptout) blocks Google Analytics on every website.";

export const terms = {
  updated: LEGAL_UPDATED,
  metaLine,
  contentsHead: 'Contents',
  intro: [
    `These terms are an agreement between you and ${ENTITY} ("Efolusi", "we", "us"), a company in Indonesia. They apply when you use the Efolusi software, websites and online services ("the products"), including the open-source command lines that their author publishes. How we handle personal data is set out in our [privacy notice]({privacy}), which forms part of these terms.`,
    'By using a product, you accept these terms. If you use a product for an organisation, you accept them for that organisation and confirm that you may do so.'
  ],
  before: [
    {
      id: 'scope',
      head: 'What these terms cover',
      blocks: [
        'These terms have two layers. This base text applies to every product. A product part, on the same page, says what a product is, what data it handles and any rule that applies only to that product. Where a product part differs from the base text on a matter of that product, the product part prevails for that product.',
        'This page covers:'
      ]
    },
    {
      id: 'device',
      head: 'Software that runs on your device',
      blocks: [
        'Some products are programs that you install and run on your own computer. When a product part says that a product runs on your device, we do not run that product for you and we receive none of the data it handles. It reads, stores and sends data on your device and to the services you point it at, under your control.',
        'You are responsible for your device, for keeping your copies, keys and passwords safe, and for what the program does on your instructions. To delete data that such a program stored, delete it on your device.'
      ]
    },
    {
      id: 'licences',
      head: 'Open-source licences',
      blocks: [
        'Where the source code of a product is published under an open-source licence, the product part names that licence, and it governs how you may use, copy, change and share that code. Nothing in these terms limits the rights an open-source licence gives you.',
        `The open-source command lines are published by Sugeng Agung Suganda, who holds the copyright in them, apart from code by others that they include. The apps, the online services and the websites are made by ${ENTITY}, which holds the rights in them, runs the online services and uses the command lines with his permission.`,
        `The Efolusi name and the owl belong to ${ENTITY}.`,
        'Where a product runs or includes a program made by someone else, that program comes under its own licence.'
      ]
    },
    {
      id: 'third-party',
      head: 'Services of other companies',
      blocks: [
        'A product can connect, on your instructions, to services that other companies run, such as an exchange, a social network or a cloud provider. You use those services under their own terms, with your own accounts, keys and tokens. We are not a party to your agreement with them, we do not control them, and we are not responsible for what they do.',
        'Follow the rules of each of those services for what you do there, including their rules on automated use.'
      ]
    },
    {
      id: 'use',
      head: 'Using the products fairly',
      blocks: [
        'You must not use a product to:',
        {
          ul: [
            'break the law, or help someone else break it;',
            "create, store or share content that is illegal, infringes someone else's rights, sexualises minors, or threatens, harasses or incites hatred against anyone;",
            'impersonate anyone, or deceive or defraud people;',
            'send spam or unsolicited bulk messages;',
            'get around a rate limit, quota or security control, or reach data that is not yours;',
            "probe, scan or attack our systems or anyone else's without permission;",
            'store or spread malware.'
          ]
        },
        'You are responsible for following the laws that apply to you where you use a product, including rules on tax, trading and automated posting.',
        'If you break these rules, we may stop you using an online service we run, and we may report illegal activity to the authorities. Where it is reasonable, we tell you why first and give you a chance to respond.'
      ]
    },
    {
      id: 'content',
      head: 'Your content',
      blocks: [
        'What you put into a product, and what a product makes for you, stays yours, as far as the law allows. Content that stays on your device never reaches us.',
        'Where an online service of ours stores your content, you allow us to store, copy, process and display it only as needed to run that service for you, keep it secure and meet our legal obligations. That permission ends when the content is deleted, apart from copies in backups until those backups expire.',
        "You confirm that you have the right to use the content you put into a product, including what you record, and that it holds no one else's personal data unless you may share it.",
        'If you send us ideas or feedback, we may use them without owing you anything.'
      ]
    },
    {
      id: 'marks',
      head: 'Names and marks',
      blocks: [
        `The Efolusi name, the owl mark, the names of the design systems and the names of products that are apps only, with no command line behind them, belong to ${ENTITY}, also where the name Efolusi is part of a product name. The names of the command lines, and of the products built on a command line, belong to Sugeng Agung Suganda, and we use them with his permission. An open-source licence covers code, not these names or the mark. Apart from what is published under an open-source licence, the apps, the online services, the websites and their design remain ours.`
      ]
    },
    {
      id: 'output',
      head: 'Output and advice',
      blocks: [
        'A product can produce output that is wrong, incomplete or out of date, including output made by machine-learning models. Check it before you rely on it, publish it or act on it.',
        'Nothing a product or our websites show is financial, investment, legal, tax or other professional advice. A product part can add a risk notice of its own. Read it before you use that product.'
      ]
    }
  ],
  after: [
    {
      id: 'availability',
      head: 'Changes to the products',
      blocks: [
        'We may change, limit or stop a product or a feature. An online service we run can be unavailable at times, including for maintenance. Keep your own copy of anything important.'
      ]
    },
    {
      id: 'warranty',
      head: 'No warranty',
      blocks: [
        'The products and our websites are provided "as is" and "as available". As far as the law allows, we give no warranty of any kind, express or implied, including that a product fits a particular purpose, works without errors or interruption, or will not lose data. Open-source software also comes with the warranty terms of its own licence.'
      ]
    },
    {
      id: 'liability',
      head: 'Limits on our liability',
      blocks: [
        'As far as the law allows, we are not liable for indirect or consequential loss, for lost profits, revenue, savings or data, for losses from trading or other financial decisions, or for losses caused by services of other companies that a product contacts for you.',
        'As far as the law allows, our total liability for all claims in any 12-month period is limited to the greater of the amount you paid us for the product concerned in the 12 months before the claim and USD 100.',
        'Nothing in these terms limits liability that the law does not allow us to limit, such as liability for fraud, wilful misconduct or gross negligence, or takes away rights you have as a consumer under the law that applies to you.'
      ]
    },
    {
      id: 'ending',
      head: 'Ending',
      blocks: [
        'You can stop using a product at any time, and you can remove software that runs on your device at any time.',
        'We may stop providing an online service to you if you break these terms, if the law requires it, or if your use puts the service or other people at risk. Unless it is urgent or unlawful to do so, we tell you first.',
        'The sections on your content, names and marks, no warranty, limits on our liability, and governing law continue to apply after you stop.'
      ]
    },
    {
      id: 'law',
      head: 'Governing law and disputes',
      blocks: [
        'These terms are governed by the laws of the Republic of Indonesia.',
        `If you have a complaint or a dispute, write to ${EMAIL} first. We will try to resolve it with you within 30 days.`,
        'A dispute that is not a consumer dispute goes to the district court (Pengadilan Negeri) that has jurisdiction over our registered seat.',
        'Nothing here takes away the protection that the mandatory consumer law of the country where you live gives you, or your right to use the dispute channels that law offers, such as the Consumer Dispute Settlement Body (BPSK) in Indonesia.'
      ]
    },
    {
      id: 'changes',
      head: 'Changes to these terms',
      blocks: [
        'We update these terms as the products change. Each version has the version and date shown at the top of the page, and takes effect on the day it is published on this page.',
        'If you have an account with us and a new version changes your rights or duties, we ask you on your account page to read and accept it. Until you accept it, the version you accepted before keeps applying to your account.',
        language
      ]
    },
    {
      id: 'contact',
      head: 'Contact',
      blocks: [`${ENTITY}, ${ADDRESS}.`, `Questions about these terms, and complaints: ${EMAIL}.`, SECURITY_REPORT]
    }
  ]
};

export const privacy = {
  updated: LEGAL_UPDATED,
  metaLine,
  contentsHead: 'Contents',
  intro: [
    `This notice explains what personal data ${ENTITY} ("Efolusi", "we") collects, why, on which legal basis, who we share it with, how long we keep it, and what rights you have. We are the controller of that data. We do not sell personal data and do not use it for advertising.`
  ],
  before: [
    {
      id: 'scope',
      head: 'What this notice covers',
      blocks: [
        'This notice has two layers. This base text applies to every product. A product part, on the same page, says for each service what personal data it processes, why, on which legal basis, which service providers help us, and how long we keep the data.',
        'This page covers:'
      ]
    },
    {
      id: 'device',
      head: 'Software on your device',
      blocks: [
        'When a product part says that a product runs on your device, the data that product handles stays on your device or goes straight to the services you point it at. We do not receive it. To see, correct or delete that data, use the program or delete its files on your device.',
        'Data you send us yourself, for example when you write to us, is covered by this notice.'
      ]
    },
    {
      id: 'bases',
      head: 'Legal bases',
      blocks: [
        'We process personal data only where the law gives us a basis for it. For each purpose, the product parts name one of these:',
        {
          ul: [
            '**Contract:** to provide a service you asked for, or to take steps you asked for before you use it.',
            '**Legitimate interests:** to run, secure and improve our websites and services, where our interest is not overridden by your rights. You can object to this processing.',
            '**Consent:** where you agreed to it, for example to receive our newsletter. You can withdraw consent at any time. Withdrawing does not affect what we did before.',
            '**Legal obligation:** to meet a duty the law places on us, such as keeping financial records.'
          ]
        },
        "These are bases that the General Data Protection Regulation of the European Union and of the United Kingdom (GDPR, Article 6(1)) and Indonesia's Law No. 27 of 2022 on Personal Data Protection recognise."
      ]
    }
  ],
  after: [
    {
      id: 'sharing',
      head: 'Who we share data with',
      blocks: [
        'We share personal data only as needed for the purposes in this notice:',
        {
          ul: [
            '**Service providers** that process data for us, on our instructions. The product parts name them.',
            '**Services you choose to use**, such as a sign-in provider or a service you point a product at. They receive what is needed for what you asked, and handle it under their own privacy policy.',
            '**Authorities**, when the law requires it, and others where we need to establish, exercise or defend a legal claim.',
            '**A buyer or successor**, if all or part of our business is sold or merged. This notice keeps applying to your data.'
          ]
        }
      ]
    },
    {
      id: 'transfers',
      head: 'Transfers to other countries',
      blocks: [
        'Some of our service providers are outside Indonesia, including in the United States.',
        "When personal data of a person in the European Economic Area (EEA) or the United Kingdom goes to a country that the European Commission or the United Kingdom has not found to protect personal data adequately, the GDPR requires a safeguard, such as the European Commission's standard contractual clauses. You can ask us which safeguard applies to a provider.",
        'When we send personal data out of Indonesia, we do so as Law No. 27 of 2022 allows.'
      ]
    },
    {
      id: 'retention',
      head: 'How long we keep data',
      blocks: [
        'We keep personal data only as long as we need it for the purpose we collected it for, and then delete it, unless the law requires us to keep it longer. Where a product part gives a period, that period applies. Deleted data can remain in backups until those backups expire.'
      ]
    },
    {
      id: 'rights',
      head: 'Your rights',
      blocks: [
        'You can ask us to:',
        {
          ul: [
            'tell you whether we hold personal data about you, and give you a copy;',
            'correct it;',
            'delete it;',
            'limit how we use it;',
            'give it to you in a portable format, or send it to another organisation;',
            'stop processing it where we rely on our legitimate interests.'
          ]
        },
        'Where we rely on your consent, you can withdraw it at any time.',
        'If you are in the EEA or the United Kingdom, these rights come from the GDPR. If you are in Indonesia, they come from Law No. 27 of 2022. Some rights have limits set by law.',
        `To use a right, write to ${EMAIL}. If you have an account with us, write from the email address on it. We may ask you to confirm it is you, and we reply within the time the law requires.`,
        'If you think we have not handled your data properly, tell us first so we can put it right. You can also complain to a data protection authority: in the EEA or the United Kingdom, the authority where you live or work; in Indonesia, the authority responsible for personal data protection.'
      ]
    },
    {
      id: 'security',
      head: 'Security',
      blocks: [
        'We protect personal data with technical and organisational measures that fit the risk. No system is fully secure. If a personal data breach puts you at risk, we tell you and the authorities as the law requires.',
        SECURITY_REPORT
      ]
    },
    {
      id: 'children',
      head: 'Children',
      blocks: [
        'Our products are not meant for children. We do not knowingly collect personal data from anyone under 18 years old. If you believe a child has given us personal data, write to us and we will delete it.'
      ]
    },
    {
      id: 'changes',
      head: 'Changes to this notice',
      blocks: [
        'When we change this notice, we publish the new version on this page with a new version and date, and it takes effect on that day. If you have an account with us and a change matters to you, we ask you on your account page to read and accept it.',
        language
      ]
    },
    {
      id: 'contact',
      head: 'Contact',
      blocks: [`${ENTITY}, ${ADDRESS}.`, `Privacy questions and requests: ${EMAIL}.`]
    }
  ]
};
