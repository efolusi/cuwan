import { PATHS, RELEASE_VERSION, REPO_URL, TEXT_UPDATED, copy, type Locale } from './copy'
import { PAGE_KINDS, type PageKind } from './metadata'

/**
 * The structured data of each page, in the one shape every Efolusi site uses
 * (efolusi/efolusi, tools/search-json-ld-note.md): the company is one record on efolusi.com, and each record
 * here points to it by `@id`. Built from the data the page renders (titles, descriptions, the release, the
 * licence, the questions), so it cannot say what the page does not.
 *
 * - home: the short Organization reference, WebSite, SoftwareApplication, the Person who holds the command
 *   line, and FAQPage for the questions the page shows;
 * - any other page: BreadcrumbList;
 * - the docs page: BreadcrumbList and TechArticle, dated by its text (TEXT_UPDATED).
 *
 * Who holds what: the open-source command line is made, held and published by Sugeng Agung Suganda in person;
 * the website names the company. No rating, review, award or user number: there is nothing true to put in them.
 */
export const EFOLUSI_URL = 'https://efolusi.com'
export const ORGANIZATION_ID = `${EFOLUSI_URL}/#organization`
export const HOLDER_ID = `${EFOLUSI_URL}/#holder`
/** The company that makes the site, as its legal text and footer name it. */
export const LEGAL_ENTITY = 'PT Efolusi Dunia Teknologi'
/** The person who makes, holds and publishes the open-source command line (the terms, "published by"). */
export const CLI_HOLDER = 'Sugeng Agung Suganda'

/** The production address, never a preview's: an `@id` is a name that must not change with the host. */
const ORIGIN = 'https://cuwan.efolusi.com'
const WEBSITE_ID = `${ORIGIN}/#website`
const SOFTWARE_ID = `${ORIGIN}/#software`

/** The systems the released command line ships for: the release files, darwin and linux (RELEASE_FILES). */
export const OPERATING_SYSTEMS = 'macOS, Linux'
/** The licence of the command line: the unedited AGPL in its repository. */
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`

export type Page = '' | PageKind

type Node = Record<string, unknown>
const org = { '@id': ORGANIZATION_ID }
const holder = { '@id': HOLDER_ID }
const urlOf = (lang: Locale, page: Page) => `${ORIGIN}${PATHS[lang]}${page ? `/${page}` : ''}`

/** A text of the page as plain words: the backticks that mark inline code are not shown on the page. */
const plain = (text: string) => text.replace(/`/g, '')

function homeGraph(lang: Locale): Node[] {
  const t = copy[lang]
  return [
    { '@type': 'Organization', '@id': ORGANIZATION_ID, name: 'Efolusi', legalName: LEGAL_ENTITY, url: EFOLUSI_URL },
    { '@type': 'WebSite', '@id': WEBSITE_ID, url: ORIGIN, name: 'Cuwan', inLanguage: ['en', 'id'], publisher: org },
    {
      '@type': 'SoftwareApplication',
      '@id': SOFTWARE_ID,
      name: 'Cuwan',
      description: t.meta.description,
      url: urlOf(lang, ''),
      applicationCategory: 'FinanceApplication',
      operatingSystem: OPERATING_SYSTEMS,
      softwareVersion: RELEASE_VERSION,
      license: LICENSE_URL,
      sameAs: [REPO_URL],
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'IDR' },
      author: holder,
      copyrightHolder: holder,
      publisher: holder,
    },
    { '@type': 'Person', '@id': HOLDER_ID, name: CLI_HOLDER },
    {
      '@type': 'FAQPage',
      inLanguage: lang,
      mainEntity: t.home.faq.items.map((q) => ({
        '@type': 'Question',
        name: q.title,
        acceptedAnswer: { '@type': 'Answer', text: plain(q.body) },
      })),
    },
  ]
}

/** The name of each page in a breadcrumb: the words of the site's own menu and footer. */
function crumbOf(lang: Locale, page: PageKind): string {
  return page === 'risk' ? copy[lang].riskPage.title : copy[lang].nav[page]
}

function breadcrumb(lang: Locale, page: PageKind): Node {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Cuwan', item: urlOf(lang, '') },
      { '@type': 'ListItem', position: 2, name: crumbOf(lang, page), item: urlOf(lang, page) },
    ],
  }
}

function techArticle(lang: Locale): Node {
  const t = copy[lang]
  return {
    '@type': 'TechArticle',
    headline: t.docs.title,
    description: t.pageMeta.docs.description,
    url: urlOf(lang, 'docs'),
    inLanguage: lang,
    dateModified: TEXT_UPDATED['/docs'],
    about: { '@id': SOFTWARE_ID },
    isPartOf: { '@id': WEBSITE_ID },
    publisher: org,
  }
}

/** The JSON-LD of one page, as one @graph. */
export function pageJsonLd(lang: Locale, page: Page): Node {
  const graph = page === '' ? homeGraph(lang) : page === 'docs' ? [breadcrumb(lang, page), techArticle(lang)] : [breadcrumb(lang, page)]
  return { '@context': 'https://schema.org', '@graph': graph }
}

/** The text of the <script type="application/ld+json">: `<` escaped, so no text inside can close the tag. */
export function serialiseJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

/** Every page that carries JSON-LD: the home page and each page below it. */
export const LD_PAGES: Page[] = ['', ...PAGE_KINDS]
