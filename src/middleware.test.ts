import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { PAGE_PATHS } from '@/lib/copy'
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

  it('sends /docs to the docs in the chosen language, not to a 404', () => {
    const en = run('/docs')
    expect(en.status).toBe(307)
    expect(en.headers.get('cache-control')).toBe('private, no-store')
    expect(target(en)).toBe('/en/docs')
    expect(target(run('/docs', { 'accept-language': 'id' }))).toBe('/id/docs')
  })

  it.each(PAGE_PATHS.filter(Boolean))('sends %s to the same page under a language', (path) => {
    const res = run(path, { 'cf-ipcountry': 'ID' })
    expect(res.status).toBe(307)
    expect(target(res)).toBe(`/id${path}`)
  })

  it('leaves an address that is no page alone', () => {
    expect(run('/healthz').headers.get('location')).toBeNull()
    expect(run('/identity').headers.get('location')).toBeNull()
  })
})

describe('a language path', () => {
  it.each([
    ['/en', 'en'],
    ['/en/risk', 'en'],
    ['/id', 'id'],
    ['/id/risk', 'id'],
    ['/id/terms', 'id'],
  ])('remembers the language of %s for a year', (path, lang) => {
    const res = run(path)
    expect(res.headers.get('location')).toBeNull()
    expect(res.headers.get('set-cookie')).toBe(`lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`)
  })

  it('does not set the cookie again when it already holds the language', () => {
    expect(run('/id', { cookie: 'lang=id' }).headers.get('set-cookie')).toBeNull()
  })

  it('leaves a look-alike path alone', () => {
    expect(run('/identity').headers.get('set-cookie')).toBeNull()
  })
})

describe('the matcher', () => {
  it('covers every page without a language and the two language folders', () => {
    expect(config.matcher).toEqual([...PAGE_PATHS.map((p) => p || '/'), '/en/:path*', '/id/:path*'])
  })
})
