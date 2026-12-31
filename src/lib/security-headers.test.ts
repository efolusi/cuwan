import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SECURITY_HEADERS, withSecurityHeaders } from './security-headers'

const pairs = SECURITY_HEADERS.map(({ key, value }) => [key, value])

describe('the security headers on the way out of the Worker', () => {
  it('are added to a redirect, which the middleware answers before the Next headers rule', () => {
    const redirect = new Response(null, { status: 307, headers: { location: '/en', 'cache-control': 'private, no-store' } })
    const out = withSecurityHeaders(redirect)
    expect(out.status).toBe(307)
    expect(out.headers.get('location')).toBe('/en')
    expect(out.headers.get('cache-control')).toBe('private, no-store')
    for (const [key, value] of pairs) expect(out.headers.get(key), key).toBe(value)
  })

  it('leave an answer that carries them all as it is', () => {
    const page = new Response('page', { headers: Object.fromEntries(pairs) })
    expect(withSecurityHeaders(page)).toBe(page)
  })

  it('fill only what is missing, and keep the body', async () => {
    const out = withSecurityHeaders(new Response('body', { headers: { 'X-Frame-Options': 'SAMEORIGIN' } }))
    expect(out.headers.get('x-frame-options')).toBe('SAMEORIGIN')
    expect(out.headers.get('x-content-type-options')).toBe('nosniff')
    expect(await out.text()).toBe('body')
  })
})

describe('public/_headers', () => {
  it('gives every static file the same headers as a page', () => {
    const lines = readFileSync('public/_headers', 'utf8').split('\n').filter((line) => line.trim() && !line.startsWith('#'))
    const start = lines.indexOf('/*')
    expect(start).toBeGreaterThan(-1)
    const rest = lines.slice(start + 1)
    const end = rest.findIndex((line) => !line.startsWith('  '))
    const block = rest.slice(0, end === -1 ? undefined : end)
    expect(block.map((line) => [line.slice(2, line.indexOf(':')), line.slice(line.indexOf(':') + 2)])).toEqual(pairs)
    // Cloudflare takes lines of up to 2,000 characters.
    for (const line of block) expect(line.length).toBeLessThan(2000)
  })
})
