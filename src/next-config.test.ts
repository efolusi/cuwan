import { afterEach, describe, expect, it, vi } from 'vitest'
import config from '../next.config'
import { parsePolicy } from '@/lib/csp-test-support'
import { CONTENT_SECURITY_POLICY, SECURITY_HEADERS } from '@/lib/security-headers'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

// The policy, word for word. A change to it must change this text too, on purpose, in the same commit.
const POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "script-src-attr 'none'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ')

describe('the headers rule', () => {
  it('is one rule that covers every path', async () => {
    const rules = await config.headers?.()
    expect(rules).toEqual([{ source: '/:path*', headers: SECURITY_HEADERS }])
  })

  it('sends these seven headers with these values, and no other', () => {
    expect(Object.fromEntries(SECURITY_HEADERS.map((h) => [h.key, h.value]))).toEqual({
      'Content-Security-Policy': POLICY,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'Cross-Origin-Opener-Policy': 'same-origin',
    })
    expect(SECURITY_HEADERS).toHaveLength(7)
  })

  it('sends no header twice', () => {
    const keys = SECURITY_HEADERS.map((h) => h.key.toLowerCase())
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('does not advertise the framework', () => {
    expect(config.poweredByHeader).toBe(false)
  })
})

describe('the Content-Security-Policy', () => {
  const policy = parsePolicy(CONTENT_SECURITY_POLICY)

  it('is the text this test pins', () => {
    expect(CONTENT_SECURITY_POLICY).toBe(POLICY)
  })

  it('closes what the site does not use', () => {
    expect(policy.get('default-src')).toEqual(["'self'"])
    expect(policy.get('frame-ancestors')).toEqual(["'none'"])
    expect(policy.get('object-src')).toEqual(["'none'"])
    expect(policy.get('base-uri')).toEqual(["'self'"])
    expect(policy.get('form-action')).toEqual(["'self'"])
    // Inline event handlers (onclick="...") stay refused although inline <script> is allowed.
    expect(policy.get('script-src-attr')).toEqual(["'none'"])
  })

  it('lets scripts come from the site, from Next\'s inline data scripts and from the analytics host only', () => {
    // 'unsafe-inline' is here because the pages are prerendered: Next writes its page data into
    // each page as inline <script> elements, and a prerendered page cannot carry a per-request nonce.
    expect(policy.get('script-src')).toEqual(["'self'", "'unsafe-inline'", 'https://static.cloudflareinsights.com'])
  })

  it('lets styles, fonts and images come from the site only', () => {
    expect(policy.get('style-src')).toEqual(["'self'"])
    expect(policy.get('font-src')).toEqual(["'self'"])
    expect(policy.get('img-src')).toEqual(["'self'"])
  })

  it('lets the page talk to itself and to the analytics host only', () => {
    expect(policy.get('connect-src')).toEqual(["'self'", 'https://cloudflareinsights.com'])
  })

  it('never allows eval, a wildcard, a whole scheme, a plain-http host or a data: or blob: source', () => {
    for (const [directive, sources] of policy) {
      for (const source of sources) {
        expect(source, directive).not.toMatch(/unsafe-eval|wasm-unsafe-eval|unsafe-hashes|\*|^https?:$|^http:|^data:|^blob:/)
      }
    }
  })

  it('names no origin other than the two Cloudflare analytics hosts', () => {
    const origins = [...policy.values()].flat().filter((source) => /^https?:\/\//.test(source))
    expect([...new Set(origins)].sort()).toEqual(['https://cloudflareinsights.com', 'https://static.cloudflareinsights.com'])
  })

  it('is one line without a trailing semicolon, so no browser reads an empty directive', () => {
    expect(CONTENT_SECURITY_POLICY).not.toMatch(/[\n\r]|;\s*$|;;/)
  })
})

describe('the release marker in the build', () => {
  const sha = '3f6cfb1a2b3c4d5e6f708192a3b4c5d6e7f80910'

  it('is the commit GitHub Actions builds', async () => {
    vi.stubEnv('GITHUB_SHA', sha)
    vi.resetModules()
    const fresh = (await import('../next.config')).default
    expect(fresh.env).toEqual({ RELEASE_SHA: sha })
  })

  it('is dev when there is no commit to name', async () => {
    vi.stubEnv('GITHUB_SHA', '')
    vi.resetModules()
    const fresh = (await import('../next.config')).default
    expect(fresh.env).toEqual({ RELEASE_SHA: 'dev' })
  })
})

describe('the rest of the config the site relies on', () => {
  it('keeps the 404 as a whole document, which needs the option', () => {
    expect(config.experimental).toMatchObject({ globalNotFound: true })
  })

  it('keeps the old unprefixed legal addresses working, and redirects nowhere else', async () => {
    const redirects = (await config.redirects?.()) ?? []
    expect(redirects).toEqual([
      { source: '/terms', destination: '/en/terms', permanent: false },
      { source: '/privacy', destination: '/en/privacy', permanent: false },
    ])
  })
})
