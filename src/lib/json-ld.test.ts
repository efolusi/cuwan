import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import EnglishDocs from '@/app/en/docs/page'
import EnglishDownload from '@/app/en/download/page'
import EnglishHome from '@/app/en/page'
import EnglishPricing from '@/app/en/pricing/page'
import EnglishCompare from '@/app/en/compare/page'
import EnglishPrivacy from '@/app/en/privacy/page'
import EnglishRisk from '@/app/en/risk/page'
import EnglishTerms from '@/app/en/terms/page'
import IndonesianDocs from '@/app/id/docs/page'
import IndonesianDownload from '@/app/id/download/page'
import IndonesianHome from '@/app/id/page'
import IndonesianPricing from '@/app/id/pricing/page'
import IndonesianCompare from '@/app/id/compare/page'
import IndonesianPrivacy from '@/app/id/privacy/page'
import IndonesianRisk from '@/app/id/risk/page'
import IndonesianTerms from '@/app/id/terms/page'
import { LOCALES, type Locale } from './copy'
import { serialiseJsonLd, type Page } from './json-ld'
import { landingMetadata } from './metadata'
import { textOf } from './test-support'

/*
 * The structured data as the server sends it (plan "Search and AI visibility", 2026-12-24, and the shared shape of
 * efolusi/efolusi tools/search-json-ld-note.md). Expected values are written out here, not taken from the module.
 */
const PAGES: Record<Locale, Record<Page, () => ReactElement>> = {
  en: { '': EnglishHome, download: EnglishDownload, docs: EnglishDocs, pricing: EnglishPricing, compare: EnglishCompare, risk: EnglishRisk, privacy: EnglishPrivacy, terms: EnglishTerms },
  id: { '': IndonesianHome, download: IndonesianDownload, docs: IndonesianDocs, pricing: IndonesianPricing, compare: IndonesianCompare, risk: IndonesianRisk, privacy: IndonesianPrivacy, terms: IndonesianTerms },
}
const CASES = LOCALES.flatMap((lang) => (Object.keys(PAGES[lang]) as Page[]).map((page) => ({ lang, page, path: `/${lang}${page ? `/${page}` : ''}` })))

type Node = Record<string, unknown> & { '@type': string }
function blocksOf(html: string): string[] {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1])
}
function graphOf(html: string): Node[] {
  const blocks = blocksOf(html)
  expect(blocks).toHaveLength(1)
  return (JSON.parse(blocks[0]) as { '@graph': Node[] })['@graph']
}
const typed = (graph: Node[], type: string) => graph.filter((n) => n['@type'] === type)
const render = (lang: Locale, page: Page) => renderToStaticMarkup(createElement(PAGES[lang][page]))

describe.each(CASES)('$path', ({ lang, page, path }) => {
  const html = render(lang, page)

  it('carries one JSON-LD block in the served HTML that parses, with no raw < in it', () => {
    const [block] = blocksOf(html)
    expect(block).not.toContain('<')
    expect(JSON.parse(block)['@context']).toBe('https://schema.org')
  })

  it('names no rating, review, award or user number', () => {
    expect(blocksOf(html)[0]).not.toMatch(/aggregateRating|"review|award|ratingValue|userInteractionCount/i)
  })

  it.skipIf(page === '')('has a breadcrumb from the home page of its language to itself, named as the menu names it', () => {
    const [crumbs] = typed(graphOf(html), 'BreadcrumbList')
    const items = crumbs.itemListElement as Array<{ position: number; name: string; item: string }>
    expect(items.map((i) => i.position)).toEqual([1, 2])
    expect(items[0]).toMatchObject({ name: 'Cuwan', item: `https://cuwan.efolusi.com/${lang}` })
    expect(items[1].item).toBe(`https://cuwan.efolusi.com${path}`)
    // the second name is a word the page itself shows (its menu or footer link)
    expect(textOf(html)).toContain(items[1].name)
  })
})

describe.each(LOCALES)('the home page (%s)', (lang) => {
  const html = render(lang, '')
  const graph = graphOf(html)
  const [software] = typed(graph, 'SoftwareApplication')

  it('has the short company record, the website, the command line, its holder and the questions', () => {
    expect(graph.map((n) => n['@type'])).toEqual(['Organization', 'WebSite', 'SoftwareApplication', 'Person', 'FAQPage'])
    expect(typed(graph, 'Organization')[0]).toEqual({
      '@type': 'Organization',
      '@id': 'https://efolusi.com/#organization',
      name: 'Efolusi',
      legalName: 'PT Efolusi Dunia Teknologi',
      url: 'https://efolusi.com',
    })
  })

  it('names the company as the publisher of the website', () => {
    expect(typed(graph, 'WebSite')[0]).toMatchObject({
      '@id': 'https://cuwan.efolusi.com/#website',
      url: 'https://cuwan.efolusi.com',
      publisher: { '@id': 'https://efolusi.com/#organization' },
    })
  })

  it('names the person, Sugeng Agung Suganda, as author, copyright holder and publisher of the command line', () => {
    const holder = { '@id': 'https://efolusi.com/#holder' }
    expect(software.author).toEqual(holder)
    expect(software.copyrightHolder).toEqual(holder)
    expect(software.publisher).toEqual(holder)
    expect(typed(graph, 'Person')).toEqual([{ '@type': 'Person', '@id': 'https://efolusi.com/#holder', name: 'Sugeng Agung Suganda' }])
  })

  it('states only what the page shows: the version, the systems, the free price, the licence and the source', () => {
    expect(software.softwareVersion).toBe('1.0.2')
    expect(textOf(html)).toContain(lang === 'en' ? 'Version 1.0.2 for macOS and Linux' : 'Versi 1.0.2 untuk macOS dan Linux')
    expect(software.operatingSystem).toBe('macOS, Linux')
    expect(software.offers).toEqual({ '@type': 'Offer', price: '0', priceCurrency: 'IDR' })
    expect(software.license).toBe('https://github.com/sgnd/cuwan/blob/main/LICENSE')
    expect(software.sameAs).toEqual(['https://github.com/sgnd/cuwan'])
    expect(software.url).toBe(`https://cuwan.efolusi.com/${lang}`)
    // the description is the page's own meta description, the same text a search result shows
    expect(software.description).toBe(landingMetadata(lang).description)
  })

  it('marks up the questions the page shows, each answer as the page writes it', () => {
    const [faq] = typed(graph, 'FAQPage')
    const items = faq.mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>
    expect(items).toHaveLength(6)
    const shown = textOf(/<section class="sec sunken" id="faq"[\s\S]*?<\/section>/.exec(html)?.[0] ?? '')
    for (const q of items) {
      expect(shown).toContain(q.name)
      expect(shown).toContain(q.acceptedAnswer.text)
    }
  })
})

describe.each(LOCALES)('the docs page (%s)', (lang) => {
  const html = render(lang, 'docs')
  const [article] = typed(graphOf(html), 'TechArticle')

  it('is a TechArticle whose headline is its heading 1, dated by its text', () => {
    expect(article.headline).toBe(textOf(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? '').trim())
    expect(article.inLanguage).toBe(lang)
    expect(article.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(article.about).toEqual({ '@id': 'https://cuwan.efolusi.com/#software' })
    expect(article.publisher).toEqual({ '@id': 'https://efolusi.com/#organization' })
  })
})

describe('the serialising', () => {
  it('escapes every < so a text cannot close the script tag, and still parses back to the same text', () => {
    const text = serialiseJsonLd({ name: 'a</script><script>alert(1)</script>b' })
    expect(text).toBe('{"name":"a\\u003c/script>\\u003cscript>alert(1)\\u003c/script>b"}')
    expect(JSON.parse(text).name).toBe('a</script><script>alert(1)</script>b')
  })
})
