import { createElement, type ComponentType } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import EnglishCompare from '@/app/en/compare/page'
import EnglishDocs from '@/app/en/docs/page'
import EnglishDownload from '@/app/en/download/page'
import EnglishHome from '@/app/en/page'
import EnglishPricing from '@/app/en/pricing/page'
import EnglishPrivacy from '@/app/en/privacy/page'
import EnglishRisk from '@/app/en/risk/page'
import EnglishTerms from '@/app/en/terms/page'
import IndonesianCompare from '@/app/id/compare/page'
import IndonesianDocs from '@/app/id/docs/page'
import IndonesianDownload from '@/app/id/download/page'
import IndonesianHome from '@/app/id/page'
import IndonesianPricing from '@/app/id/pricing/page'
import IndonesianPrivacy from '@/app/id/privacy/page'
import IndonesianRisk from '@/app/id/risk/page'
import IndonesianTerms from '@/app/id/terms/page'
import { copy, PATHS, type Locale } from './copy'
import { landingMetadata, pageMetadata, PAGE_KINDS } from './metadata'

/**
 * /llms-full.txt: the full text of every page in both languages, as Markdown. Each page is rendered from its own
 * component (the one Next serves), so the text cannot drift from the page. Only `<main>` is kept: the header,
 * footer, pictures and buttons are dropped. Built once at build time (the route is force-static).
 */
const ORIGIN = 'https://cuwan.efolusi.com'

type Kind = '' | (typeof PAGE_KINDS)[number]

const PAGES: Record<Locale, Record<Kind, ComponentType>> = {
  en: { '': EnglishHome, download: EnglishDownload, docs: EnglishDocs, pricing: EnglishPricing, compare: EnglishCompare, risk: EnglishRisk, privacy: EnglishPrivacy, terms: EnglishTerms },
  id: { '': IndonesianHome, download: IndonesianDownload, docs: IndonesianDocs, pricing: IndonesianPricing, compare: IndonesianCompare, risk: IndonesianRisk, privacy: IndonesianPrivacy, terms: IndonesianTerms },
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#x27': "'", '#39': "'", nbsp: ' ' }
const decode = (s: string) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e: string) => ENTITIES[e] ?? (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : m))

const absolute = (href: string) => (href.startsWith('/') ? `${ORIGIN}${href}` : href)

/** The Markdown of a piece of rendered HTML: headings, paragraphs, lists, links, code, code blocks and tables. */
export function htmlToMarkdown(html: string): string {
  const blocks: string[] = []
  const md = html
    .replace(/<(svg|script|style|button|template)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_, body: string) => {
      blocks.push('```\n' + decode(body.replace(/<[^>]*>/g, '')).trim() + '\n```')
      return `\n\n\u0000${blocks.length - 1}\u0000\n\n`
    })
    .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n: string, body: string) => `\n\n${'#'.repeat(Number(n))} ${body}\n\n`)
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, body: string) => {
      const text = body.replace(/<[^>]*>/g, '').trim()
      return text ? `[${text}](${absolute(decode(href))})` : ''
    })
    .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, '`$1`')
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<\/t[hd]>\s*<t[hd]\b[^>]*>/gi, ' | ')
    .replace(/<tr\b[^>]*>/gi, '\n| ')
    .replace(/<\/tr>/gi, ' |\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(p|div|section|article|header|footer|ul|ol|table|thead|tbody|figure|figcaption|dl|dt|dd|details|summary|aside|nav)\b[^>]*>/gi, '\n\n')
    .replace(/<[^>]*>/g, '')
  return decode(md)
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\u0000(\d+)\u0000/g, (_, i: string) => blocks[Number(i)])
    .trim()
}

/** The title a page carries in the browser, as /llms.txt names it. */
export function pageTitle(lang: Locale, kind: Kind): string {
  return kind === '' ? copy[lang].meta.title : `${pageMetadata(lang, kind).title as string} | Cuwan`
}

function page(lang: Locale, kind: Kind): string {
  const html = renderToStaticMarkup(createElement(PAGES[lang][kind]))
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/i.exec(html)?.[1] ?? ''
  const meta = kind === '' ? landingMetadata(lang) : pageMetadata(lang, kind)
  return [`# ${pageTitle(lang, kind)}`, '', `URL: ${ORIGIN}${PATHS[lang]}${kind ? `/${kind}` : ''}`, '', `> ${meta.description as string}`, '', htmlToMarkdown(main)].join('\n')
}

export function llmsFullTxt(): string {
  const kinds: Kind[] = ['', ...PAGE_KINDS]
  return (['en', 'id'] as const).flatMap((lang) => kinds.map((kind) => page(lang, kind))).join('\n\n---\n\n') + '\n'
}
