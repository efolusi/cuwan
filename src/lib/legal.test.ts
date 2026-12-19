import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { LOCALES, type Locale } from './copy'
import { PARTS } from './legal'
import { leaves } from './test-support'

// The base text is copied from efolusi/efolusi at one commit and not edited here (its docs/legal-base.md).
const BASE_COMMIT = 'c521dd179ddd03afad78f67b76e98a7717d957bd'
const COPIES = ['legal-base-en.js', 'legal-base-id.js', 'legal-compose.js', 'legal-inline.js']

describe('the copies of the base text', () => {
  it.each(COPIES)('%s names the commit it was copied from on its first line, and has no licence header', (file) => {
    const source = readFileSync(`src/lib/${file}`, 'utf8')
    const first = source.split('\n')[0]
    expect(first).toContain('efolusi/efolusi')
    expect(first).toContain(BASE_COMMIT)
    // The licence of the copies is not decided yet, so they carry none.
    expect(source).not.toMatch(/SPDX-License-Identifier|Copyright \(c\)/i)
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

  it('names the folder where the command line keeps bots, keys and history', () => {
    expect(partText(lang, 'privacy')).toContain('`~/.cuwan`')
  })

  it('names the cookie and the browser storage key that the site really sets', () => {
    const cookie = /const COOKIE = '([^']+)'/.exec(readFileSync('src/middleware.ts', 'utf8'))?.[1]
    const key = /var KEY = '([^']+)'/.exec(readFileSync('public/theme.js', 'utf8'))?.[1]
    expect([cookie, key]).toEqual(['lang', 'cuwan-theme'])
    const privacy = partText(lang, 'privacy')
    expect(privacy).toContain(`\`${cookie}\``)
    expect(privacy).toContain(`\`${key}\``)
  })
})
