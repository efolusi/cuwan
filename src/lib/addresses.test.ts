import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

// Hosts the product no longer answers on, or that lead a visitor nowhere: the old .xyz domain, the old
// sign-in host, the account host (it has no Cuwan page to sign in to) and the app host (it has no DNS record).
// A refused-host test may name them; user-facing source may not.
const OLD_HOSTS = /cuwan\.xyz|sso\.efolusi\.com|my\.efolusi\.com|app\.cuwan\.efolusi\.com/
// What the old page promised and the command line does not do (an AI-drafted range, watching from a phone, a sign-in).
const RETIRED_PROMISES =
  /Continue with Efolusi|Lanjut dengan Efolusi|SSO_URL|APP_URL|AI-drafted|draf AI|Rentang draf|Anti-liquidation|Anti-likuidasi/
// Contact addresses of their own: hi@efolusi.com is the one for every product.
const OWN_CONTACTS = /(privacy|legal)@efolusi\.com/

const ROOT = path.resolve(__dirname, '..', '..')
const SCANNED = ['src', 'README.md', 'wrangler.jsonc', 'next.config.ts']
const THIS_FILE = path.join('src', 'lib', 'addresses.test.ts')

function* files(entry: string): Generator<string> {
  const full = path.join(ROOT, entry)
  if (statSync(full).isDirectory()) {
    for (const name of readdirSync(full)) yield* files(path.join(entry, name))
  } else {
    yield entry
  }
}

/** Lines of the scanned files that match a pattern, as `file:line: text`. */
function hitsFor(pattern: RegExp, skip: string[] = []): string[] {
  const hits: string[] = []
  for (const entry of SCANNED) {
    for (const file of files(entry)) {
      if (file === THIS_FILE || skip.includes(file)) continue
      readFileSync(path.join(ROOT, file), 'utf8')
        .split('\n')
        .forEach((line, i) => {
          if (pattern.test(line)) hits.push(`${file}:${i + 1}: ${line.trim()}`)
        })
    }
  }
  return hits
}

describe('addresses', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('no user-facing source names an old host or a host that leads nowhere', () => {
    // The copies of the base text are not edited here, and a comment in one names the Efolusi account host.
    // Their rendered text is checked by the link test of the terms and privacy pages (pages.test.ts).
    const baseCopies = ['legal-base-en.js', 'legal-base-id.js', 'legal-compose.js', 'legal-inline.js'].map((f) => path.join('src', 'lib', f))
    expect(hitsFor(OLD_HOSTS, baseCopies)).toEqual([])
  })

  it('no source keeps a promise the command line does not keep', () => {
    // copy.test.ts names the promises on purpose, to check that the landing copy has none of them.
    expect(hitsFor(RETIRED_PROMISES, [path.join('src', 'lib', 'copy.test.ts')])).toEqual([])
  })

  it('shows hi@efolusi.com as the one contact address', async () => {
    expect(hitsFor(OWN_CONTACTS)).toEqual([])
    const { CONTACT_EMAIL } = await import('./copy')
    expect(CONTACT_EMAIL).toBe('hi@efolusi.com')
  })

  it('exports no sign-in or app address', async () => {
    // The old page signed people in at my.efolusi.com and linked an app host. Neither exists for Cuwan.
    const copyModule = await import('./copy')
    expect('SSO_URL' in copyModule).toBe(false)
    expect('APP_URL' in copyModule).toBe(false)
  })

  it('keeps the site address on cuwan.efolusi.com when no override is set', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '')
    vi.resetModules()
    const { SITE_URL } = await import('./copy')
    expect(SITE_URL).toBe('https://cuwan.efolusi.com')
  })
})
