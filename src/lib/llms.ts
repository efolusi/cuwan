import { CONTACT_EMAIL, EXCHANGES_LIVE, EXCHANGES_SOON, GUIDE_FILES, PATHS, RELEASE_URL, RELEASE_VERSION, REPO_URL, copy, type Locale } from './copy'
import { CLI_HOLDER, EFOLUSI_URL, LEGAL_ENTITY, LICENSE_URL, OPERATING_SYSTEMS, type Page } from './json-ld'
import { landingMetadata, pageMetadata, PAGE_KINDS } from './metadata'

/**
 * /llms.txt (llmstxt.org): what Cuwan is, its facts and its pages, for an agent that reads the site. Built
 * from the titles and descriptions the pages carry and the release the site describes, so it cannot drift
 * from them (src/lib/llms.test.ts).
 */
const ORIGIN = 'https://cuwan.efolusi.com'

function line(lang: Locale, page: Page): string {
  const meta = page === '' ? landingMetadata(lang) : pageMetadata(lang, page)
  const title = page === '' ? copy[lang].meta.title : `${meta.title as string} | Cuwan`
  return `- [${title}](${ORIGIN}${PATHS[lang]}${page ? `/${page}` : ''}): ${meta.description as string}`
}

const pages = (lang: Locale) => (['', ...PAGE_KINDS] as Page[]).map((page) => line(lang, page))

/** The guides of the docs page, with its words and links. */
function guides(): string[] {
  const parts = copy.en.docs.parts
  return [
    ...(Object.keys(GUIDE_FILES) as Array<keyof typeof GUIDE_FILES>).map((k) => `- [${parts[k]}](${REPO_URL}/blob/main/${GUIDE_FILES[k]})`),
    `- [${parts.install}](${ORIGIN}${PATHS.en}/download)`,
  ]
}

export function llmsTxt(): string {
  return [
    '# Cuwan',
    '',
    `> ${copy.en.meta.description}`,
    '',
    `- Version of the command line: ${RELEASE_VERSION} (${RELEASE_URL})`,
    `- Systems: ${OPERATING_SYSTEMS}, amd64 and arm64; Windows: Coming soon`,
    `- Exchanges: ${EXCHANGES_LIVE.join(', ')}; ${EXCHANGES_SOON.join(', ')}: Coming soon`,
    '- Price: the command line is free; the web app and the iPhone and iPad app are free for bots on your own computer: Coming soon; the paid plan with hosted bots and sync: Coming soon',
    `- Licence: AGPL-3.0 (${LICENSE_URL})`,
    `- Source: ${REPO_URL}`,
    `- Contact: ${CONTACT_EMAIL}`,
    '- Trading can lose all the money you put in. Cuwan is software, not investment advice.',
    '',
    `Made and published by ${CLI_HOLDER}`,
    `The site: ${LEGAL_ENTITY} (${EFOLUSI_URL})`,
    '',
    '## Pages',
    '',
    ...pages('en'),
    '',
    '## Docs',
    '',
    ...guides(),
    '',
    '## Halaman (Bahasa Indonesia)',
    '',
    ...pages('id'),
    '',
  ].join('\n')
}
