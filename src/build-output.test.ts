import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { gzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { cssViolations, parsePolicy, violations } from '@/lib/csp-test-support'
import { CONTENT_SECURITY_POLICY as CSP, SECURITY_HEADERS } from '@/lib/security-headers'
// @ts-ignore -- a plain Node script; its types come from its JSDoc.
import { releaseOf } from '../scripts/check-live-pages.mjs'

/**
 * Checks a real build, not the source: `pnpm run check:build` points CUWAN_BUILD_DIR at the output of
 * `next build` (`.next`, the default) or of the Worker build (`.open-next`, after
 * `opennextjs-cloudflare build`). Without CUWAN_BUILD_DIR these tests are skipped, because a plain
 * `pnpm test` runs before there is a build. CI runs them on both builds; a directory that is set and
 * empty is a failure, not a skip.
 *
 * It answers four things the unit tests cannot: the security headers reached the build's
 * routes manifest; every page Next emitted (with the scripts and links Next adds) stays inside the
 * policy; no page except /healthz is rendered on demand; and the home pages stay under the first-load limit.
 */
const DIR = process.env.CUWAN_BUILD_DIR

const ROUTES = [
  '/_not-found', '/apple-icon.png', '/en', '/en/compare', '/en/docs', '/en/download', '/en/pricing', '/en/privacy', '/en/risk', '/en/terms', '/favicon.ico', '/icon.svg',
  '/id', '/id/compare', '/id/docs', '/id/download', '/id/pricing', '/id/privacy', '/id/risk', '/id/terms',
  '/.well-known/agent-skills/cuwan/SKILL.md', '/.well-known/agent-skills/index.json', '/llms-full.txt', '/llms.txt', '/manifest.webmanifest', '/og/en.png', '/og/id.png', '/robots.txt', '/sitemap.xml',
]
const PAGES = ROUTES.filter((route) => !/\.\w+$/.test(route))

/** The most script a home page may load first, gzipped, in bytes: the figure `next build` prints as First Load JS. */
const FIRST_LOAD_LIMIT = 115_000

describe.skipIf(!DIR)('the build output', () => {
  const dir = DIR ?? ''
  const worker = existsSync(join(dir, 'server-functions'))
  const nextDir = worker ? join(dir, 'server-functions/default/.next') : dir
  const json = (name: string) => JSON.parse(readFileSync(join(nextDir, name), 'utf8'))

  const buildId = () => readFileSync(join(nextDir, 'BUILD_ID'), 'utf8').trim()
  const pageHtml = (route: string) => {
    const name = route.slice(1)
    if (!worker) return readFileSync(join(dir, 'server/app', `${name}.html`), 'utf8')
    // OpenNext files a page under a key of its own: cache/<build id>/route-cache/APP_PAGE/<hash>/$/en/risk.cache.
    const files = readdirSync(join(dir, 'cache', buildId()), { recursive: true, encoding: 'utf8' })
      .filter((file) => `/${file.split(sep).join('/')}`.endsWith(`/$/${name}.cache`))
    expect(files, `the page cache of ${route}`).toHaveLength(1)
    return (JSON.parse(readFileSync(join(dir, 'cache', buildId(), files[0]), 'utf8')) as { html: string }).html
  }
  const cssDir = worker ? join(dir, 'assets/_next/static/css') : join(dir, 'static/css')
  const mediaDir = worker ? join(dir, 'assets/_next/static/media') : join(dir, 'static/media')

  it('is a build that exists', () => {
    expect(existsSync(join(nextDir, 'routes-manifest.json')), `no build in ${dir}`).toBe(true)
  })

  it('carries the security headers on every path', () => {
    const rules = json('routes-manifest.json').headers as Array<{ source: string; headers: Array<{ key: string; value: string }> }>
    expect(rules).toHaveLength(1)
    expect(rules[0].source).toBe('/:path*')
    expect(rules[0].headers).toEqual(SECURITY_HEADERS)
    const header = (key: string) => rules[0].headers.find((h) => h.key === key)?.value
    // Read again from the build, not from the constant: what the Worker will send.
    const policy = parsePolicy(header('Content-Security-Policy') ?? '')
    expect(policy.get('default-src')).toEqual(["'self'"])
    expect(policy.get('script-src-attr')).toEqual(["'none'"])
    expect(policy.get('frame-ancestors')).toEqual(["'none'"])
    expect(header('Content-Security-Policy')).not.toMatch(/unsafe-eval|\*/)
    expect(header('Strict-Transport-Security')).toBe('max-age=31536000; includeSubDomains')
    expect(header('X-Content-Type-Options')).toBe('nosniff')
    expect(header('X-Frame-Options')).toBe('DENY')
  })

  it('prerenders every page and file route, and renders only /healthz on demand', () => {
    const prerender = json('prerender-manifest.json')
    expect(Object.keys(prerender.routes).sort()).toEqual([...ROUTES].sort())
    expect(prerender.dynamicRoutes).toEqual({})
    const appRoutes = Object.values(json('app-path-routes-manifest.json')) as string[]
    expect(appRoutes.filter((route) => !(route in prerender.routes)).sort()).toEqual(['/healthz'])
  })

  it.each(PAGES)('%s needs nothing the policy forbids, with what Next added to it', (route) => {
    const html = pageHtml(route)
    expect(html.length).toBeGreaterThan(1000)
    expect(violations(html, CSP)).toEqual([])
  })

  it.each(PAGES)('%s names the release the check after a deploy reads', (route) => {
    expect(releaseOf(pageHtml(route))).toMatch(/^([0-9a-f]{40}|dev)$/)
  })

  it.each(PAGES)('%s has inline scripts that are Next\'s page data and nothing else', (route) => {
    // This is what 'unsafe-inline' in script-src is for. Another kind of inline script
    // (a theme switch, a tag, a tracker) would be new and needs a decision, so it fails here.
    const scripts = [...pageHtml(route).matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])
    expect(scripts.length).toBeGreaterThan(0)
    for (const body of scripts) expect(body.slice(0, 60)).toMatch(/^\(?self\.__next_f(=self\.__next_f\|\|\[\]\))?\.push\(/)
  })

  it('has only files under static/ whose names carry a hash or the build id, as they are cached for a year', () => {
    const staticDir = join(dir, worker ? 'assets/_next/static' : 'static')
    const files = (readdirSync(staticDir, { recursive: true, withFileTypes: true }))
      .filter((entry) => entry.isFile())
      .map((entry) => relative(staticDir, join(entry.parentPath, entry.name)).split(sep).join('/'))
    expect(files.length).toBeGreaterThan(10)
    const hashed = /(^|[-.])([0-9a-f]{16}\.(js|css)|[0-9a-f]{8}\.woff2)$|\/[0-9a-f]{16}\.css$/
    expect(files.filter((file) => !file.startsWith(`${buildId()}/`) && !hashed.test(file))).toEqual([])
  })

  // Only the Worker build holds the files the assets serve.
  it.runIf(worker)('gives the assets the _headers of public/', () => {
    expect(readFileSync(join(dir, 'assets/_headers'), 'utf8')).toBe(readFileSync('public/_headers', 'utf8'))
  })

  it.each(['/en', '/id'])('%s loads at most 115 kB of script first', (route) => {
    // The files and the measure of `next build`: each script of the page's entry in the manifest, gzipped, added up.
    const pages = json('app-build-manifest.json').pages as Record<string, string[]>
    const scripts = (pages[`${route}/page`] ?? []).filter((file) => file.endsWith('.js'))
    expect(scripts.length, `the scripts of ${route} in app-build-manifest.json`).toBeGreaterThan(0)
    const bytes = scripts.map((file) => gzipSync(readFileSync(join(dir, worker ? 'assets/_next' : '', file)), { level: 9 }).length)
    expect(bytes.reduce((sum, n) => sum + n, 0)).toBeLessThanOrEqual(FIRST_LOAD_LIMIT)
  })

  it('has stylesheets that load only the five fonts of the site, from the site', () => {
    const files = readdirSync(cssDir).filter((f) => f.endsWith('.css'))
    expect(files.length).toBeGreaterThan(0)
    const urls: string[] = []
    for (const file of files) {
      const css = readFileSync(join(cssDir, file), 'utf8')
      expect(cssViolations(css, CSP, file)).toEqual([])
      urls.push(...[...css.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]))
    }
    expect(urls.length).toBe(5)
    for (const url of urls) expect(url).toMatch(/^\/_next\/static\/media\/[\w.-]+\.woff2$/)
    expect(readdirSync(mediaDir).filter((f) => f.endsWith('.woff2'))).toHaveLength(5)
  })
})
