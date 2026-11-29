import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

// Hosts the product no longer answers on. A refused-host test may name them; user-facing source may not.
const OLD_HOSTS = /cuwan\.xyz|sso\.efolusi\.com/
// Contact addresses of their own: hi@efolusi.com is the one for every product (owner, 2026-11-29).
const OWN_CONTACTS = /(privacy|legal)@efolusi\.com/

const ROOT = path.resolve(__dirname, '..', '..')
const SCANNED = ['src', 'README.md', 'wrangler.jsonc', 'next.config.mjs']
const THIS_FILE = path.join('src', 'lib', 'addresses.test.ts')

function* files(entry: string): Generator<string> {
  const full = path.join(ROOT, entry)
  if (statSync(full).isDirectory()) {
    for (const name of readdirSync(full)) yield* files(path.join(entry, name))
  } else {
    yield entry
  }
}

describe('addresses', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('no user-facing source names an old host', () => {
    const hits: string[] = []
    for (const entry of SCANNED) {
      for (const file of files(entry)) {
        if (file === THIS_FILE) continue
        readFileSync(path.join(ROOT, file), 'utf8')
          .split('\n')
          .forEach((line, i) => {
            if (OLD_HOSTS.test(line)) hits.push(`${file}:${i + 1}: ${line.trim()}`)
          })
      }
    }
    expect(hits).toEqual([])
  })

  it('shows hi@efolusi.com as the one contact address', async () => {
    const hits: string[] = []
    for (const entry of SCANNED) {
      for (const file of files(entry)) {
        if (file === THIS_FILE) continue
        readFileSync(path.join(ROOT, file), 'utf8')
          .split('\n')
          .forEach((line, i) => {
            if (OWN_CONTACTS.test(line)) hits.push(`${file}:${i + 1}: ${line.trim()}`)
          })
      }
    }
    expect(hits).toEqual([])
    const { CONTACT_EMAIL } = await import('./copy')
    expect(CONTACT_EMAIL).toBe('hi@efolusi.com')
  })

  it('signs in on my.efolusi.com when no override is set', async () => {
    vi.stubEnv('NEXT_PUBLIC_SSO_URL', '')
    vi.resetModules()
    const { SSO_URL } = await import('./copy')
    expect(SSO_URL).toBe('https://my.efolusi.com')
  })

  it('keeps the site address on cuwan.efolusi.com when no override is set', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '')
    vi.resetModules()
    const { SITE_URL } = await import('./copy')
    expect(SITE_URL).toBe('https://cuwan.efolusi.com')
  })
})
