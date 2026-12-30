import { describe, expect, it } from 'vitest'
import { GET } from '@/app/llms.txt/route'
import { LOCALES, PAGE_PATHS, RELEASE_VERSION } from './copy'
import { llmsTxt } from './llms'
import { landingMetadata, pageMetadata, PAGE_KINDS } from './metadata'

/*
 * /llms.txt (plan "Search and AI visibility", 2026-12-24): what Cuwan is, its facts, every page in both languages
 * with the description the page carries, the docs, and who makes and publishes the command line.
 */
const text = llmsTxt()

describe('/llms.txt', () => {
  it('starts with the name and one line on what Cuwan is', () => {
    expect(text.split('\n')[0]).toBe('# Cuwan')
    expect(text).toContain(`> ${landingMetadata('en').description as string}`)
  })

  it('says who makes and publishes the command line, the person, and that the company makes the site', () => {
    expect(text).toContain('\nMade and published by Sugeng Agung Suganda\n')
    expect(text).toContain('The site: PT Efolusi Dunia Teknologi (https://efolusi.com)')
    expect(text).not.toMatch(/PT\.|Made by PT/)
  })

  it('names the released version, the systems, the free price, the licence, the source and the contact', () => {
    expect(RELEASE_VERSION).toBe('1.0.2')
    expect(text).toContain('- Version of the command line: 1.0.2 (https://github.com/sgnd/cuwan/releases/tag/v1.0.2)')
    expect(text).toContain('- Systems: macOS, Linux, amd64 and arm64; Windows: Coming soon')
    expect(text).toContain('- Licence: AGPL-3.0 (https://github.com/sgnd/cuwan/blob/main/LICENSE)')
    expect(text).toContain('- Source: https://github.com/sgnd/cuwan')
    expect(text).toContain('- Contact: hi@efolusi.com')
    expect(text).toMatch(/- Price: the command line is free; .*: Coming soon/)
  })

  it('lists every page in both languages with the description that page carries', () => {
    for (const lang of LOCALES) {
      for (const path of PAGE_PATHS) {
        const kind = path.slice(1) as (typeof PAGE_KINDS)[number] | ''
        const meta = kind === '' ? landingMetadata(lang) : pageMetadata(lang, kind)
        expect(text).toContain(`](https://cuwan.efolusi.com/${lang}${path}): ${meta.description as string}`)
      }
    }
  })

  it('lists the compare page in both languages', () => {
    expect(text).toContain('](https://cuwan.efolusi.com/en/compare): ')
    expect(text).toContain('](https://cuwan.efolusi.com/id/compare): ')
  })

  it('links the guides of the docs page', () => {
    for (const file of ['README.md', 'SECURITY.md', 'skills/cuwan/SKILL.md']) expect(text).toContain(`(https://github.com/sgnd/cuwan/blob/main/${file})`)
  })

  it('promises no gain and uses "Coming soon" as the only word for what is not built', () => {
    expect(text).not.toMatch(/\b(profit|earn\w*|passive income|guaranteed|roadmap|planned|soon\b(?<!Coming soon))/i)
  })

  it('is served as plain text', async () => {
    const response = GET()
    expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8')
    expect(await response.text()).toBe(text)
  })
})
