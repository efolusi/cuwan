import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { config, middleware } from './middleware'

const run = (path: string, headers: Record<string, string> = {}) =>
  middleware(new NextRequest(`https://cuwan.efolusi.com${path}`, { headers }))

describe('/', () => {
  it('sends a first-time visitor from Indonesia to /id', () => {
    const res = run('/', { 'cf-ipcountry': 'ID' })
    expect(res.status).toBe(307)
    expect(new URL(res.headers.get('location') ?? '').pathname).toBe('/id')
  })

  it('sends everyone else to /en', () => {
    for (const country of ['US', 'SG', '']) {
      const res = run('/', country ? { 'cf-ipcountry': country } : {})
      expect(res.status, country).toBe(307)
      expect(new URL(res.headers.get('location') ?? '').pathname, country).toBe('/en')
    }
  })

  it('lets a stored language beat the country guess, both ways', () => {
    const toEn = run('/', { 'cf-ipcountry': 'ID', cookie: 'lang=en' })
    expect(new URL(toEn.headers.get('location') ?? '').pathname).toBe('/en')
    const toId = run('/', { 'cf-ipcountry': 'US', cookie: 'lang=id' })
    expect(new URL(toId.headers.get('location') ?? '').pathname).toBe('/id')
  })

  it('ignores a cookie that is not a language', () => {
    const res = run('/', { 'cf-ipcountry': 'ID', cookie: 'lang=fr' })
    expect(new URL(res.headers.get('location') ?? '').pathname).toBe('/id')
  })
})

describe('a language path', () => {
  it.each([
    ['/en', 'en'],
    ['/en/risk', 'en'],
    ['/id', 'id'],
    ['/id/risk', 'id'],
    ['/id/terms', 'id'],
  ])('remembers the language of %s', (path, lang) => {
    const res = run(path)
    expect(res.headers.get('location')).toBeNull()
    expect(res.cookies.get('lang')?.value).toBe(lang)
  })

  it('does not set the cookie again when it already holds the language', () => {
    expect(run('/id', { cookie: 'lang=id' }).cookies.get('lang')).toBeUndefined()
  })

  it('leaves a look-alike path alone', () => {
    expect(run('/identity').cookies.get('lang')).toBeUndefined()
  })
})

describe('the matcher', () => {
  it('covers `/` and the two language folders only', () => {
    expect(config.matcher).toEqual(['/', '/en/:path*', '/id/:path*'])
  })
})
