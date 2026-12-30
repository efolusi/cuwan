import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { languageCookie } from '@efolusi/meridian/lang'
import { THEME_STORAGE_KEY } from '@efolusi/meridian/theme'
import { describe, expect, it } from 'vitest'
import { LOCALES, type Locale } from './copy'
import { LEGAL, PARTS } from './legal'
import * as baseEn from './legal-base-en.js'
import * as baseId from './legal-base-id.js'
import { leaves } from './test-support'

// The base text is copied from efolusi/efolusi at one commit and not edited here (its docs/legal-base.md, step 1).
const BASE_COMMIT = '36a5e1210f00e1951cd7ae3181dc38491539212c'
const BASE = { en: baseEn, id: baseId } as const
const COPIES = ['legal-base-en.js', 'legal-base-id.js', 'legal-compose.js', 'legal-inline.js']
// The git blob ids of the upstream files at BASE_COMMIT, read from the GitHub contents API of efolusi/efolusi.
const UPSTREAM_BLOBS: Record<string, string> = {
  'legal-base-en.js': '7bb5aa18bb96ed387098b5378b1e0816a941fbe6',
  'legal-base-id.js': '719060e120c99f9fe83df3a3b67c7bb0ad4f4685',
  'legal-compose.js': 'c920f1bbfa9c135dc3dc2e095f748e288ebf5405',
  'legal-inline.js': '3cc386afc5b40d6b8f35e23db713e6eacf33bc55',
}
/** The git blob id of some bytes, as `git hash-object` computes it. */
const blobId = (bytes: Buffer) =>
  createHash('sha1').update(Buffer.concat([Buffer.from(`blob ${bytes.length}\0`), bytes])).digest('hex')

describe('the copies of the base text', () => {
  it.each(COPIES)('%s starts with the licence header and the commit it was copied from', (file) => {
    const head = readFileSync(`src/lib/${file}`, 'utf8').split('\n').slice(0, 7).join('\n')
    expect(head).toContain('SPDX-License-Identifier: LicenseRef-Efolusi-Reference-License')
    expect(head).toContain(`Copied from efolusi/efolusi at ${BASE_COMMIT}. Copyright (c) 2026 PT Efolusi Dunia Teknologi.`)
    expect(head).toContain(`https://github.com/efolusi/efolusi/blob/${BASE_COMMIT}/LICENSE`)
    expect(head).toContain('it may not be used for another product, site or service.')
  })

  it.each(COPIES)('%s after its header equals the upstream file at the pinned commit, byte for byte', (file) => {
    const bytes = readFileSync(`src/lib/${file}`)
    let offset = 0
    for (let line = 0; line < 7; line++) offset = bytes.indexOf(0x0a, offset) + 1
    expect(blobId(bytes.subarray(offset))).toBe(UPSTREAM_BLOBS[file])
  })

  it('the README names every copy and says the licence that covers it', () => {
    const readme = readFileSync('README.md', 'utf8')
    for (const file of COPIES) expect(readme).toContain(`\`src/lib/${file}\``)
    expect(readme.replace(/\s+/g, ' ')).toContain('are copied from efolusi/efolusi and stay under the Efolusi Reference License of that repository. They may stay, unchanged, in this repository and its forks')
  })
})

/** All the text of Cuwan's own part of one document, markup included. */
const partText = (lang: Locale, kind: 'terms' | 'privacy') =>
  leaves(PARTS[lang][kind])
    .map(([, value]) => value)
    .join('\n')

describe.each(LOCALES)("Cuwan's part of the terms and the privacy notice (%s)", (lang) => {
  it('names the licence of the command line and the licence of this site, each with its repository', () => {
    const terms = partText(lang, 'terms')
    expect(terms).toContain('[github.com/sgnd/cuwan](https://github.com/sgnd/cuwan)')
    expect(terms).toContain('GNU Affero General Public License')
    expect(terms).toContain('[github.com/efolusi/cuwan](https://github.com/efolusi/cuwan)')
    // The first line of the site's own LICENSE is the name of its licence.
    expect(terms).toContain(readFileSync('LICENSE', 'utf8').split('\n')[0].trim())
  })

  it('names the folder where the command line keeps bots, keys and history, and the variable that moves it', () => {
    // `home()` in internal/cli/cli.go of sgnd/cuwan: CUWAN_HOME when set, else ~/.cuwan.
    expect(partText(lang, 'privacy')).toContain('`~/.cuwan`')
    expect(partText(lang, 'privacy')).toContain('`CUWAN_HOME`')
  })

  it('names the closing orders Cuwan places, not only the grid', () => {
    expect(partText(lang, 'terms')).toContain(lang === 'en' ? 'the closing orders of the exits you set' : 'order penutupan dari mode keluar yang Anda atur')
  })

  it('says in its own words that Efolusi never holds funds', () => {
    const sentence = { en: 'and we never hold your funds.', id: 'dan kami tidak pernah memegang dana Anda.' }
    expect(partText(lang, 'terms')).toContain(sentence[lang])
  })

  // Cloudflare Web Analytics is on: Cloudflare adds its beacon to the live pages, so the notice shows the
  // base text's paragraph about it, no paragraph of its own, and names it among Cloudflare's jobs.
  it("shows the base text's visit statistics paragraph once, and writes none of its own", () => {
    const opening = {
      en: '**Visit statistics:** Cloudflare Web Analytics runs on the site.',
      id: '**Statistik kunjungan:** Web Analytics milik Cloudflare berjalan di situs ini.',
    }
    expect(BASE[lang].webAnalytics.startsWith(opening[lang])).toBe(true)
    const site = LEGAL[lang].privacy.sections.find((section) => section.id === 'site')
    const items = site?.blocks.flatMap((block) => (typeof block === 'string' ? [] : block.ul)) ?? []
    expect(items.filter((item) => item === BASE[lang].webAnalytics)).toHaveLength(1)
    expect(partText(lang, 'privacy').replace(BASE[lang].webAnalytics, '').replace(PROVIDER[lang], '')).not.toMatch(
      /analytics|statistic|statistik/i,
    )
  })

  // Like efolusi.com's provider line, this one ends Cloudflare's jobs with the visit statistics.
  const PROVIDER = {
    en: 'Service provider for cuwan.efolusi.com: Cloudflare (delivery, protection, request logs and visit statistics).',
    id: 'Penyedia layanan untuk cuwan.efolusi.com: Cloudflare (pengiriman, perlindungan, log permintaan, dan statistik kunjungan).',
  }
  it('names the visit statistics among the jobs of Cloudflare, as efolusi.com does', () => {
    expect(partText(lang, 'privacy')).toContain(PROVIDER[lang])
  })

  it.each(['terms', 'privacy'] as const)('%s shows the day it last changed', (kind) => {
    const day = { en: 'Last updated 26 December 2026', id: 'Terakhir diperbarui 27 Desember 2026' }
    expect(PARTS[lang][kind].updated).toBe({ en: '2026-12-26', id: '2026-12-27' }[lang])
    expect(LEGAL[lang][kind].metaLine).toContain(day[lang])
  })

  const LOG_PERIOD = {
    en: 'Request logs stay in our Cloudflare account for at most 7 days, and we keep no other copy.',
    id: 'Log permintaan tersimpan di akun Cloudflare kami paling lama 7 hari, dan kami tidak menyimpan salinan lain.',
  }

  it('says how long the request logs are kept', () => {
    expect(partText(lang, 'privacy')).toContain(LOG_PERIOD[lang])
  })

  it('gives the period of the cookies the site sets (Meridian\'s languageCookie and theme cookie, a year each), and besides the request logs and visit statistics no other period', () => {
    const maxAge = Number(/Max-Age=(\d+)/.exec(languageCookie('en'))?.[1])
    expect(maxAge / (60 * 60 * 24)).toBe(365)
    const periods = {
      en: /\b(?:one|two|three|four|five|six|\d+) (?:years?|months?|weeks?|days?)\b/g,
      id: /\b(?:satu|dua|tiga|empat|lima|enam|\d+) (?:tahun|bulan|minggu|hari)\b/g,
    }
    const found = [...partText(lang, 'privacy').replace(LOG_PERIOD[lang], '').replace(BASE[lang].webAnalytics, '').matchAll(periods[lang])].map((m) => m[0])
    expect(found.length).toBeGreaterThanOrEqual(2)
    for (const period of found) expect(period).toBe(lang === 'en' ? 'one year' : 'satu tahun')
  })
})

/*
 * Sentences of the part that name a sign-in, an account, a profit or a service we host. Each may only deny it: a negation
 * stands before the word in the same clause ("Cuwan has no account", "makes no promise of profit").
 * The base text speaks of Efolusi accounts and lost profits in general, so only the part is scanned.
 */
const CLAIMS = {
  signIn: {
    en: /\b(?:sign[ -]?in|log[ -]?in|sign[ -]?up|(?<!Cloudflare )accounts?)\b/i,
    id: /\b(?:masuk|login|daftar|akun(?! Cloudflare))\b/i,
  },
  profit: {
    en: /\b(?:profits?|profitable|earn\w*|income|returns?|gains?|yield\w*|guarantee\w*|passive)\b/i,
    id: /\b(?:untung|keuntungan|menguntungkan|penghasilan|pendapatan|imbal|jaminan|dijamin|menjamin|pasif)\b/i,
  },
  hosted: {
    en: /\b(?:our servers?|hosted|hosting|cloud|we (?:can |will )?run)\b/i,
    id: /\b(?:peladen kami|server kami|di-hosting|hosting|cloud|awan|kami (?:dapat |akan |bisa )?menjalankan)\b/i,
  },
  not: { en: /\b(?:no|not|never|cannot|without)\b|n['’]t\b/i, id: /\b(?:tidak|tak|bukan|tanpa|belum)\b/i },
}

/** The sentences of one part with a claim the sentence does not deny. */
function undenied(lang: Locale, kind: 'terms' | 'privacy', claim: 'signIn' | 'profit' | 'hosted'): string[] {
  return partText(lang, kind)
    .split(/(?<=[.!?])\s+|\n/)
    .filter((sentence) =>
      sentence.split(/[,;:()]/).some((clause) => {
        const hit = CLAIMS[claim][lang].exec(clause)
        return hit !== null && !CLAIMS.not[lang].test(clause.slice(0, hit.index))
      }),
    )
}

describe.each(LOCALES)("Cuwan's part promises nothing that is not there (%s)", (lang) => {
  it.each(['terms', 'privacy'] as const)('%s claims no sign-in and no account', (kind) => {
    expect(undenied(lang, kind, 'signIn')).toEqual([])
  })

  it.each(['terms', 'privacy'] as const)('%s promises no profit', (kind) => {
    expect(undenied(lang, kind, 'profit')).toEqual([])
  })

  it.each(['terms', 'privacy'] as const)('%s offers no service that we host', (kind) => {
    expect(undenied(lang, kind, 'hosted')).toEqual([])
  })

  it('the scans can fail', () => {
    const claims = {
      en: ['Sign in with your Efolusi account to sync your bots.', 'Cuwan helps you earn steady profits.', 'Returns are guaranteed.', 'We can run Cuwan for you on our servers.'],
      id: ['Masuk dengan akun Efolusi untuk menyinkronkan bot.', 'Cuwan membantu Anda meraih keuntungan.', 'Hasilnya dijamin.', 'Kami dapat menjalankan Cuwan untuk Anda di server kami.'],
    }
    const honest = {
      en: ['Cuwan has no account to sign in to.', 'It makes no promise of profit.', 'We do not run Cuwan for anyone.'],
      id: ['Cuwan tidak punya akun untuk masuk.', 'Cuwan tidak menjanjikan keuntungan.', 'Kami tidak menjalankan Cuwan untuk siapa pun.'],
    }
    const scan = (text: string, claim: 'signIn' | 'profit' | 'hosted') =>
      text.split(/[,;:()]/).some((clause) => {
        const hit = CLAIMS[claim][lang].exec(clause)
        return hit !== null && !CLAIMS.not[lang].test(clause.slice(0, hit.index))
      })
    const any = (text: string) => scan(text, 'signIn') || scan(text, 'profit') || scan(text, 'hosted')
    for (const text of claims[lang]) expect(any(text), text).toBe(true)
    for (const text of honest[lang]) expect(any(text), text).toBe(false)
  })
})

describe.each(LOCALES)("Cuwan's privacy notice and the site's code (%s)", (lang) => {
  it('names the cookie and the browser storage key that the site really sets', () => {
    // The page's own script writes Meridian's languageCookie (named `lang`); public/theme.js reads Meridian's theme contract.
    expect(readFileSync('src/lib/language-memory.ts', 'utf8')).toContain('languageCookie(lang)')
    expect(readFileSync('src/middleware.ts', 'utf8')).not.toContain('Set-Cookie')
    expect(languageCookie('en')).toMatch(/^lang=en;.*Max-Age=31536000/)
    const theme = readFileSync('public/theme.js', 'utf8')
    const key = /var KEY = '([^']+)'/.exec(theme)?.[1]
    const cookie = /var COOKIE = '([^']+)'/.exec(theme)?.[1]
    expect([key, cookie]).toEqual([THEME_STORAGE_KEY, 'efolusi_theme'])
    const privacy = partText(lang, 'privacy')
    for (const name of ['lang', key, cookie]) expect(privacy).toContain(`\`${name}\``)
  })
})

// The site has no consent bar, so it runs no Google Analytics and its notice must not describe it. The base keeps
// its googleAnalytics item (the copies stay unchanged); Cuwan's part never puts it in a list.
describe.each(LOCALES)('Google Analytics stays out of the privacy notice (%s)', (lang) => {
  it('the privacy page names no Google Analytics', () => {
    expect(JSON.stringify(LEGAL[lang].privacy)).not.toContain('Google Analytics')
  })
})
