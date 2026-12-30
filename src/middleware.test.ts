import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { PAGE_PATHS } from '@/lib/copy'
import { rememberLanguage } from '@/lib/language-memory'
import { config, middleware } from './middleware'

const run = (path: string, headers: Record<string, string> = {}) =>
  middleware(new NextRequest(`https://cuwan.efolusi.com${path}`, { headers }))
const target = (res: Response) => new URL(res.headers.get('location') ?? '').pathname

describe('an address without a language', () => {
  it('takes the stored choice first, over the browser and the country, both ways', () => {
    expect(target(run('/', { cookie: 'lang=en', 'accept-language': 'id-ID', 'cf-ipcountry': 'ID' }))).toBe('/en')
    expect(target(run('/', { cookie: 'lang=id', 'accept-language': 'en-US', 'cf-ipcountry': 'US' }))).toBe('/id')
  })

  it('takes the browser language second, over the country', () => {
    expect(target(run('/', { 'accept-language': 'id-ID,id;q=0.9', 'cf-ipcountry': 'US' }))).toBe('/id')
    expect(target(run('/', { 'accept-language': 'fr-FR,en;q=0.5', 'cf-ipcountry': 'ID' }))).toBe('/en')
  })

  it('sends an English browser from Indonesia to English', () => {
    expect(target(run('/', { 'accept-language': 'en-US,en;q=0.9', 'cf-ipcountry': 'ID' }))).toBe('/en')
  })

  it('takes the country third, when the browser names no language of the site', () => {
    expect(target(run('/', { 'accept-language': 'fr-FR', 'cf-ipcountry': 'ID' }))).toBe('/id')
    expect(target(run('/', { 'cf-ipcountry': 'ID' }))).toBe('/id')
  })

  it('falls back to English last', () => {
    expect(target(run('/'))).toBe('/en')
    expect(target(run('/', { 'cf-ipcountry': 'SG', 'accept-language': 'ja' }))).toBe('/en')
  })

  it('ignores a cookie that is not a language of the site', () => {
    expect(target(run('/', { cookie: 'lang=fr', 'cf-ipcountry': 'ID' }))).toBe('/id')
  })

  it('answers with a 307 that no shared cache keeps', () => {
    const res = run('/', { 'cf-ipcountry': 'ID' })
    expect(res.status).toBe(307)
    expect(res.headers.get('cache-control')).toBe('private, no-store')
    expect(res.headers.get('vary')).toBe('Cookie, Accept-Language')
  })

  it.each(PAGE_PATHS.filter(Boolean))('sends the old address %s to the English page for good, the same for everyone', (path) => {
    const readers: Array<Record<string, string>> = [{}, { cookie: 'lang=id', 'accept-language': 'id-ID', 'cf-ipcountry': 'ID' }]
    for (const headers of readers) {
      const res = run(path, headers)
      expect(res.status).toBe(308)
      expect(target(res)).toBe(`/en${path}`)
      expect(res.headers.get('vary')).toBeNull()
      expect(res.headers.get('set-cookie')).toBeNull()
    }
  })

  it('keeps the query of an old address', () => {
    expect(run('/docs?x=1').headers.get('location')).toBe('https://cuwan.efolusi.com/en/docs?x=1')
  })

  it('leaves an address that is no page alone', () => {
    expect(run('/healthz').headers.get('location')).toBeNull()
    expect(run('/identity').headers.get('location')).toBeNull()
  })
})

describe('a language page', () => {
  it.each(['/en', '/en/risk', '/id', '/id/terms'])('passes %s through with no cookie and no redirect', (path) => {
    const res = run(path, { 'cf-ipcountry': 'ID', 'accept-language': 'id-ID' })
    expect(res.headers.get('location')).toBeNull()
    expect(res.headers.get('set-cookie')).toBeNull()
  })

  it('lets a reader from Indonesia who opened /en land on /en from the root next time', () => {
    // The page's script wrote the cookie (LanguageMemory); the browser sends back its name and value, and the
    // root reads it before the browser language and the country.
    const page = { cookie: '' }
    rememberLanguage(page, 'en')
    const cookie = page.cookie.split(';')[0]
    expect(target(run('/', { cookie, 'accept-language': 'id-ID', 'cf-ipcountry': 'ID' }))).toBe('/en')
  })
})

describe('the matcher', () => {
  it('covers the root and the old addresses only, so no language page passes through the middleware', () => {
    expect(config.matcher).toEqual(PAGE_PATHS.map((p) => p || '/'))
  })
})
