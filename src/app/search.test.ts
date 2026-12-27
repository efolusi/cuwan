import type { Metadata } from 'next'
import { describe, expect, it } from 'vitest'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'
import { LOCALES, PAGE_PATHS, PATHS, SITE_URL, copy } from '@/lib/copy'
import { PAGE_KINDS, landingMetadata, pageMetadata } from '@/lib/metadata'

/*
 * Search engines and AI answers (plan "Search and AI visibility", 2026-12-24): every page has its own title of 60
 * characters at most and its own description of 110 to 160, a canonical address to itself, the other language and
 * x-default as alternates that point back, and a place in the sitemap with its language links and the date of its text.
 */
type Page = { lang: (typeof LOCALES)[number]; path: string; meta: Metadata; title: string }
const PAGES: Page[] = LOCALES.flatMap((lang) => [
  { lang, path: PATHS[lang], meta: landingMetadata(lang), title: copy[lang].meta.title },
  ...PAGE_KINDS.map((kind) => {
    const meta = pageMetadata(lang, kind)
    // Below the home page the layout's template adds " | Cuwan" to the title.
    return { lang, path: `${PATHS[lang]}/${kind}`, meta, title: `${meta.title as string} | Cuwan` }
  }),
])

describe.each(PAGES)('$path', ({ path, meta, title }) => {
  it('has a title of 60 characters at most that names Cuwan', () => {
    expect(title.length, title).toBeLessThanOrEqual(60)
    expect(title).toContain('Cuwan')
    // the brand once: the home title names it, the template adds it below the home page
    expect(title.match(/Cuwan/g)).toHaveLength(1)
  })

  it('has a description of 110 to 160 characters', () => {
    const d = meta.description ?? ''
    expect(d.length, d).toBeGreaterThanOrEqual(110)
    expect(d.length, d).toBeLessThanOrEqual(160)
  })

  it('has a canonical address to itself and both languages and x-default as alternates', () => {
    expect(meta.alternates?.canonical).toBe(path)
    const languages = meta.alternates?.languages as Record<string, string>
    const page = path.replace(/^\/(en|id)/, '')
    expect(languages).toEqual({ en: `/en${page}`, id: `/id${page}`, 'x-default': `/en${page}` })
  })
})

describe('the language pairs', () => {
  it('point back: the alternate of each page in the other language names this page', () => {
    for (const page of PAGES) {
      const other = page.lang === 'en' ? 'id' : 'en'
      const there = (page.meta.alternates?.languages as Record<string, string>)[other]
      const back = PAGES.find((p) => p.path === there)
      expect(back, there).toBeDefined()
      expect((back!.meta.alternates?.languages as Record<string, string>)[page.lang]).toBe(page.path)
    }
  })

  it('gives each page its own title and description', () => {
    expect(new Set(PAGES.map((p) => p.title)).size).toBe(PAGES.length)
    expect(new Set(PAGES.map((p) => p.meta.description)).size).toBe(PAGES.length)
  })
})

describe('the sitemap', () => {
  const entries = sitemap()

  it('lists every page in both languages, and nothing else', () => {
    expect(PAGE_PATHS).toContain('/compare')
    const urls = entries.map((e) => e.url).sort()
    expect(urls).toEqual(LOCALES.flatMap((lang) => PAGE_PATHS.map((p) => `${SITE_URL}${PATHS[lang]}${p}`)).sort())
  })

  it('gives each page its language links and the day its text last changed', () => {
    for (const e of entries) {
      const page = e.url.replace(`${SITE_URL}/en`, '').replace(`${SITE_URL}/id`, '')
      expect(e.alternates?.languages).toEqual({
        en: `${SITE_URL}/en${page}`,
        id: `${SITE_URL}/id${page}`,
        'x-default': `${SITE_URL}/en${page}`,
      })
      expect(String(e.lastModified)).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it('is named by robots.txt, which opens every public page to every crawler', () => {
    const r = robots()
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`)
    expect(r.rules).toEqual({ userAgent: '*', allow: '/', disallow: '/_global-error' })
  })
})
