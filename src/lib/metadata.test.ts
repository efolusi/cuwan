import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import type { Metadata } from 'next'
import { describe, expect, it } from 'vitest'
import { metadata as englishDocs } from '@/app/en/docs/page'
import { metadata as englishDownload } from '@/app/en/download/page'
import { metadata as englishPricing } from '@/app/en/pricing/page'
import { metadata as englishCompare } from '@/app/en/compare/page'
import { metadata as englishPrivacy } from '@/app/en/privacy/page'
import { metadata as englishRisk } from '@/app/en/risk/page'
import { metadata as englishTerms } from '@/app/en/terms/page'
import { metadata as indonesianDocs } from '@/app/id/docs/page'
import { metadata as indonesianDownload } from '@/app/id/download/page'
import { metadata as indonesianPricing } from '@/app/id/pricing/page'
import { metadata as indonesianCompare } from '@/app/id/compare/page'
import { metadata as indonesianPrivacy } from '@/app/id/privacy/page'
import { metadata as indonesianRisk } from '@/app/id/risk/page'
import { metadata as indonesianTerms } from '@/app/id/terms/page'
import robots from '@/app/robots'
import { LOCALES, PATHS, copy, type Locale } from './copy'
import { PARTS } from './legal'
import { OG_PATHS, PAGE_KINDS, landingMetadata, pageMetadata, pagePath, siteMetadata, siteViewport } from './metadata'

const PAGES: Record<Locale, Record<(typeof PAGE_KINDS)[number], Metadata>> = {
  en: { download: englishDownload, docs: englishDocs, pricing: englishPricing, compare: englishCompare, risk: englishRisk, privacy: englishPrivacy, terms: englishTerms },
  id: { download: indonesianDownload, docs: indonesianDocs, pricing: indonesianPricing, compare: indonesianCompare, risk: indonesianRisk, privacy: indonesianPrivacy, terms: indonesianTerms },
}

// A page that gives no Open Graph of its own would show the layout's, and a shared link to the
// risk page would then name the landing page as its address, title and text. Each page gives its own.
describe.each(LOCALES)('the metadata of the pages below the landing page (%s)', (lang) => {
  const landing = landingMetadata(lang)

  it.each(PAGE_KINDS)('%s names its own address, title and text, not the landing page\'s', (kind) => {
    const meta = PAGES[lang][kind]
    // The pages' titles and descriptions come from copy.pageMeta; the terms and the privacy notice name their own.
    const t = copy[lang]
    const doc = kind === 'privacy' || kind === 'terms' ? PARTS[lang][kind].meta : t.pageMeta[kind]
    const og = meta.openGraph as { url?: string; title?: string; description?: string; images?: unknown }
    expect(og.url).toBe(`${PATHS[lang]}/${kind}`)
    expect(og.url).not.toBe(PATHS[lang])
    expect(meta.title).toBe(doc.title)
    expect(og.title).toBe(`${doc.title} | Cuwan`)
    expect(og.description).toBe(doc.description)
    expect(og.description).not.toBe(copy[lang].meta.description)
    expect(og.title).not.toBe((landing.openGraph as { title?: string }).title)
    expect(og.images).toEqual((landing.openGraph as { images?: unknown }).images)
    const tw = meta.twitter as { title?: string; description?: string }
    expect(tw.title).toBe(og.title)
    expect(tw.description).toBe(og.description)
  })

  it.each(PAGE_KINDS)('%s has its own canonical address and lists both languages', (kind) => {
    const alternates = PAGES[lang][kind].alternates
    expect(alternates?.canonical).toBe(`${PATHS[lang]}/${kind}`)
    expect(alternates?.languages).toEqual({
      en: `${PATHS.en}/${kind}`,
      id: `${PATHS.id}/${kind}`,
      'x-default': `${PATHS.en}/${kind}`,
    })
  })

  it('the layout names no address, title or description in Open Graph, so none can leak to a page', () => {
    const layout = siteMetadata(lang)
    const og = layout.openGraph as Record<string, unknown>
    const tw = layout.twitter as Record<string, unknown>
    for (const key of ['url', 'title', 'description']) {
      expect(og, `openGraph.${key}`).not.toHaveProperty(key)
      expect(tw, `twitter.${key}`).not.toHaveProperty(key)
    }
    expect(og.images).toBeDefined()
    expect((tw.images as string[])[0]).toBe(OG_PATHS[lang])
  })
})

describe('pagePath', () => {
  it('is the address under each language', () => {
    expect(pagePath('en', 'risk')).toBe('/en/risk')
    expect(pagePath('id', 'terms')).toBe('/id/terms')
    expect(pageMetadata('id', 'privacy').alternates?.canonical).toBe('/id/privacy')
  })
})

describe('the viewport', () => {
  it('has a browser bar colour for each theme, chosen by the device', () => {
    expect(siteViewport.themeColor).toEqual([
      { media: '(prefers-color-scheme: light)', color: '#FCFBF9' },
      { media: '(prefers-color-scheme: dark)', color: '#1C1814' },
    ])
  })

  it('paints the bar in the page colour of the installed Meridian, so a Meridian bump cannot leave it behind', () => {
    // The page is Meridian's --surface-page (src/app/globals.css): --sand-25 in light, its dark value in dark.
    const colors = readFileSync(join(dirname(createRequire(import.meta.url).resolve('@efolusi/meridian/base.css')), 'tokens/colors.css'), 'utf8')
    const light = /--sand-25:\s*(#[0-9A-Fa-f]{6})/.exec(colors)?.[1]
    const darkBlock = /\[data-theme="dark"\]\s*\{([^}]*)\}/.exec(colors)?.[1] ?? ''
    const dark = /--surface-page:\s*(#[0-9A-Fa-f]{6})/.exec(darkBlock)?.[1]
    const bar = Object.fromEntries((siteViewport.themeColor as { media: string; color: string }[]).map((t) => [t.media, t.color.toUpperCase()]))
    expect(bar['(prefers-color-scheme: light)']).toBe(light?.toUpperCase())
    expect(bar['(prefers-color-scheme: dark)']).toBe(dark?.toUpperCase())
  })
})

describe('robots', () => {
  it('keeps the framework error page out of the index', () => {
    const rules = robots().rules
    expect(Array.isArray(rules) ? rules : [rules]).toEqual([{ userAgent: '*', allow: '/', disallow: '/_global-error' }])
  })
})
