import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { GET } from '../app/healthz/route'
import nextConfig from '../../next.config'
import { PAGE_CACHE_CONTROL, STATIC_CACHE_CONTROL, withPageCache } from './page-cache'

/** What OpenNext puts on a prerendered page. */
const OPENNEXT_RULE = 's-maxage=31536000, stale-while-revalidate=2592000'
const ASSET_RULE = 'public, max-age=31536000, immutable'

const answer = (type: string, rule: string, status = 200) =>
  new Response('body', { status, headers: { 'content-type': type, 'cache-control': rule, etag: '"e1"' } })

describe('the cache rule on the way out of the Worker', () => {
  it.each([
    ['an HTML page', 'text/html; charset=utf-8', 200],
    ['an RSC request', 'text/x-component', 200],
    ['the 404 page', 'text/html; charset=utf-8', 404],
  ])('lets no cache keep %s', async (_name, type, status) => {
    const out = withPageCache(answer(type, OPENNEXT_RULE, status), '/en')
    expect(out.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate')
    expect(out.headers.get('etag')).toBe('"e1"')
    expect(out.status).toBe(status)
    expect(await out.text()).toBe('body')
  })

  it.each([
    ['/llms.txt', 'text/plain; charset=utf-8'],
    ['/sitemap.xml', 'application/xml'],
    ['/robots.txt', 'text/plain'],
    ['/manifest.webmanifest', 'application/manifest+json'],
  ])('lets no cache keep %s, which changes with each release', (path, type) => {
    const out = withPageCache(answer(type, OPENNEXT_RULE), path)
    expect(out.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate')
  })

  it.each(['/en', '/id/risk', '/nothing', '/llms.txt', '/sitemap.xml', '/og/en.png'])('sets the rule on a 304 for %s, which names no content type', (path) => {
    const notModified = new Response(null, { status: 304, headers: { 'cache-control': 's-maxage=31536000', etag: '"e1"' } })
    const out = withPageCache(notModified, path)
    expect(out.status).toBe(304)
    expect(out.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate')
    expect(out.headers.get('etag')).toBe('"e1"')
  })

  it('replaces the year-long immutable rule of a share picture, whose name stays the same', () => {
    const picture = answer('image/png', 'public, immutable, no-transform, max-age=31536000')
    expect(withPageCache(picture, '/og/en.png').headers.get('cache-control')).toBe('public, max-age=0, must-revalidate')
  })

  it('sets the rule on a page path whatever type and status the answer has', () => {
    const redirect = new Response(null, { status: 307, headers: { location: '/en' } })
    const out = withPageCache(redirect, '/')
    expect(out.status).toBe(307)
    expect(out.headers.get('location')).toBe('/en')
    expect(out.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate')
  })

  it('leaves a 304 for another file as it is', () => {
    const asset = new Response(null, { status: 304, headers: { 'cache-control': ASSET_RULE } })
    expect(withPageCache(asset, '/_next/static/chunks/a.js')).toBe(asset)
  })

  it('leaves another text file as it is', () => {
    const other = answer('text/plain', OPENNEXT_RULE)
    expect(withPageCache(other, '/other.txt')).toBe(other)
  })

  it('leaves a static asset with the long cache it came with', () => {
    for (const type of ['application/javascript; charset=utf-8', 'text/css; charset=utf-8', 'font/woff2']) {
      const asset = answer(type, ASSET_RULE)
      expect(withPageCache(asset, '/_next/static/chunks/a.js'), type).toBe(asset)
      expect(asset.headers.get('cache-control'), type).toBe(ASSET_RULE)
    }
  })

  it('leaves the 307 of an address without a language private, as the middleware sends it', () => {
    const guess = new Response(null, { status: 307, headers: { location: '/id/docs', 'cache-control': 'private, no-store' } })
    expect(withPageCache(guess, '/docs').headers.get('cache-control')).toBe('private, no-store')
    expect(withPageCache(guess, '/').headers.get('cache-control')).toBe('private, no-store')
  })

  it('leaves /healthz as the route answers it, never stored', () => {
    const health = GET()
    expect(withPageCache(health, '/healthz')).toBe(health)
    expect(health.headers.get('cache-control')).toBe('no-store')
  })

  it('says the same in the constant the check after a deploy reads for', () => {
    expect(PAGE_CACHE_CONTROL).toBe('public, max-age=0, must-revalidate')
  })
})

describe('public/_headers, the rules of the static assets', () => {
  const rules = () => readFileSync('public/_headers', 'utf8').split('\n').filter((line) => line.trim() && !line.startsWith('#'))

  it('gives a year to the files under /_next/static and a cache rule to no other path', () => {
    expect(STATIC_CACHE_CONTROL).toBe('public, max-age=31536000, immutable')
    const at = rules().indexOf('/_next/static/*')
    expect(at).toBeGreaterThan(-1)
    expect(rules().slice(at)).toEqual(['/_next/static/*', `  Cache-Control: ${STATIC_CACHE_CONTROL}`])
    expect(rules().filter((line) => /cache-control/i.test(line))).toHaveLength(1)
  })

  it('leaves the build id to Next, new on each build, as the files under it have fixed names', () => {
    expect(nextConfig.generateBuildId).toBeUndefined()
  })
})

describe('the Worker', () => {
  it('is the file wrangler.jsonc names, and it passes every answer through the rule and the security headers', () => {
    expect(readFileSync('wrangler.jsonc', 'utf8')).toMatch(/"main":\s*"worker\.ts"/)
    const worker = readFileSync('worker.ts', 'utf8')
    expect(worker).toContain("import handler from './.open-next/worker.js'")
    expect(worker).toContain('return withSecurityHeaders(withPageCache(await handler.fetch(request, env, ctx), new URL(request.url).pathname))')
  })
})
