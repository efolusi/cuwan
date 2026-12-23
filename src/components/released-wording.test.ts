import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import EnglishDocs from '@/app/en/docs/page'
import EnglishDownload from '@/app/en/download/page'
import EnglishHome from '@/app/en/page'
import EnglishPricing from '@/app/en/pricing/page'
import EnglishPrivacy from '@/app/en/privacy/page'
import EnglishRisk from '@/app/en/risk/page'
import EnglishTerms from '@/app/en/terms/page'
import GlobalNotFound from '@/app/global-not-found'
import IndonesianDocs from '@/app/id/docs/page'
import IndonesianDownload from '@/app/id/download/page'
import IndonesianHome from '@/app/id/page'
import IndonesianPricing from '@/app/id/pricing/page'
import IndonesianPrivacy from '@/app/id/privacy/page'
import IndonesianRisk from '@/app/id/risk/page'
import IndonesianTerms from '@/app/id/terms/page'
import { LOCALES, type Locale } from '@/lib/copy'
import * as baseEn from '@/lib/legal-base-en.js'
import * as baseId from '@/lib/legal-base-id.js'
import { parseInline } from '@/lib/legal-inline.js'
import { landingMetadata, PAGE_KINDS, pageMetadata } from '@/lib/metadata'
import { leaves, textOf } from '@/lib/test-support'

/*
 * The site reads as a released product. No copy on a page, in an accessible name or in the metadata
 * labels something as a sample or an example, names a plan, or speaks of the product in the future
 * tense. A worked number stays a plain sentence ("Say a bot holds a long...", "Jika bot memegang
 * posisi long..."). The only words about what is not built yet are the agreed labels "Coming soon"
 * and "Segera hadir".
 *
 * The base terms and privacy text are copied unchanged from efolusi/efolusi (src/lib/legal.test.ts),
 * so their sentences are taken out before the scan; Cuwan's own part of those pages is scanned.
 */
const ALLOWED: Record<Locale, RegExp> = { en: /coming soon/gi, id: /segera hadir/gi }
const BANNED: Record<Locale, RegExp> = {
  en: /\be\.g\.|\b(?:samples?|examples?|for instance|placeholders?|demos?|planned|plans? to|roadmap|coming|will|lorem|ipsum|dummy)\b/i,
  id: /\b(?:sampel|contoh\w*|misalnya|placeholder|demo|rencana\w*|berencana|direncanakan|akan|hadir|menyusul|nanti|lorem|ipsum|dummy)\b/i,
}

const render = (Page: () => ReactElement) => renderToStaticMarkup(createElement(Page))

const PAGES: Record<Locale, Record<string, () => ReactElement>> = {
  en: { home: EnglishHome, download: EnglishDownload, docs: EnglishDocs, pricing: EnglishPricing, risk: EnglishRisk, privacy: EnglishPrivacy, terms: EnglishTerms, notFound: GlobalNotFound },
  id: { home: IndonesianHome, download: IndonesianDownload, docs: IndonesianDocs, pricing: IndonesianPricing, risk: IndonesianRisk, privacy: IndonesianPrivacy, terms: IndonesianTerms },
}

const BASE = { en: baseEn, id: baseId } as const

/**
 * Each sentence of the base text (including its Web Analytics item, whose "sample" is Cloudflare's data sampling) as the page shows it, longest first, so a longer one goes before a part of it.
 * Only whole sentences and list items are taken out: a short value such as a heading could match inside a word.
 */
function baseTexts(lang: Locale): string[] {
  const { terms, privacy, webAnalytics } = BASE[lang]
  return leaves({ terms, privacy, webAnalytics })
    .map(([, value]) => parseInline(value, lang).map((part: { text: string }) => part.text).join(''))
    .filter((text) => /\s/.test(text) && /[.!?;:]$/.test(text))
    .sort((a, b) => b.length - a.length)
}

/**
 * The words a person reads or hears on a page: its text and its accessible names. A terminal (<pre>) is left out:
 * it shows the command line's own output, word for word from the release ("cuwan will ask them:"), not our copy.
 */
function wordsOf(html: string): string {
  html = html.replace(/<pre[\s>][\s\S]*?<\/pre>/g, '\n')
  const names = [...html.matchAll(/\s(?:aria-label|alt|title)="([^"]*)"/g)].map((m) => m[1])
  const blocks = html.replace(/<\/(?:p|h[1-6]|li|div|section|pre|nav|header|footer|main|button|figcaption)>/g, '$&\n')
  return [textOf(blocks), ...names].join('\n')
}

function hits(lang: Locale, text: string): string[] {
  const words = text.replace(ALLOWED[lang], ' ')
  return words
    .split(/(?<=[.!?])\s+|\n/)
    .filter((sentence) => BANNED[lang].test(sentence))
}

describe.each(LOCALES)('the copy reads as a released product (%s)', (lang) => {
  it.each(Object.keys(PAGES[lang]))('the %s page labels nothing as a sample and names no plan', (name) => {
    let text = wordsOf(render(PAGES[lang][name]))
    if (name === 'privacy' || name === 'terms') for (const base of baseTexts(lang)) text = text.split(base).join('\n')
    expect(hits(lang, text)).toEqual([])
  })

  it('the metadata of every page labels nothing as a sample and names no plan', () => {
    const all = [landingMetadata(lang), ...PAGE_KINDS.map((kind) => pageMetadata(lang, kind))]
    const text = all.flatMap((meta) => leaves(meta).map(([, value]) => value)).join('\n')
    expect(hits(lang, text)).toEqual([])
  })

  it('keeps the agreed label for the parts not built yet', () => {
    expect(wordsOf(render(PAGES[lang].home))).toMatch(lang === 'en' ? /Coming soon/ : /[Ss]egera hadir/)
  })
})

describe('the scan can fail', () => {
  const caught = {
    en: [
      'For example, a long position entered at 100 closes at 96.2.',
      'Sample prices are shown below.',
      'Run the demo first.',
      'Prices, e.g. 100 or 96.2.',
      'Windows support is planned.',
      'Cuwan will add alerts.',
      'Alerts are coming.',
      'Lorem ipsum.',
    ],
    id: [
      'Contoh: posisi long dengan harga masuk 100 ditutup pada 96,2.',
      'Misalnya: posisi long dengan harga masuk 100.',
      'Misalnya, bot memegang posisi long dengan harga masuk 100.',
      'Harga contoh di bawah ini.',
      'Cuwan akan menambah peringatan.',
      'Windows direncanakan.',
      'Peringatan menyusul.',
      'Aplikasi ponsel hadir tahun depan.',
    ],
  }
  const kept = {
    en: ['Windows: Coming soon.', 'Coming soon: paid apps for the phone and the web.', 'Say a bot holds a long entered at 100.'],
    id: ['Windows: segera hadir.', 'Segera hadir: aplikasi ponsel dan web berbayar.', 'Jika bot memegang posisi long dengan harga masuk 100, pengaman menutupnya pada 96,2.', 'Bot berhenti segera setelah harga keluar dari rentangnya.'],
  }

  it.each(LOCALES)('finds each kind of sample or plan wording (%s)', (lang) => {
    for (const sentence of caught[lang]) expect(hits(lang, sentence), sentence).not.toEqual([])
  })

  it.each(LOCALES)('lets the agreed labels and a plain worked number through (%s)', (lang) => {
    for (const sentence of kept[lang]) expect(hits(lang, sentence), sentence).toEqual([])
  })

  it('takes out only the base text, not the part around it', () => {
    const base = baseTexts('en')[0]
    expect(hits('en', `${base}\nA sample price.`.split(base).join('\n'))).toEqual(['A sample price.'])
  })
})
