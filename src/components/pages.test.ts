import { readFileSync } from 'node:fs'
import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import EnglishHome from '@/app/en/page'
import EnglishPrivacy from '@/app/en/privacy/page'
import EnglishRisk from '@/app/en/risk/page'
import EnglishTerms from '@/app/en/terms/page'
import IndonesianHome from '@/app/id/page'
import IndonesianPrivacy from '@/app/id/privacy/page'
import IndonesianRisk from '@/app/id/risk/page'
import IndonesianTerms from '@/app/id/terms/page'
import { BUILD_COMMANDS, CONTACT_EMAIL, LOCALES, PATHS, REPO_URL, copy, type Locale } from '@/lib/copy'
import { landingMetadata } from '@/lib/metadata'

const render = (Page: () => ReactElement) => renderToStaticMarkup(createElement(Page))

const HOME = { en: EnglishHome, id: IndonesianHome } as const
const PAGES = {
  en: { privacy: EnglishPrivacy, terms: EnglishTerms, risk: EnglishRisk },
  id: { privacy: IndonesianPrivacy, terms: IndonesianTerms, risk: IndonesianRisk },
} as const

function anchorsOf(html: string) {
  return [...html.matchAll(/<a\s[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: m[1],
    text: m[2].replace(/<[^>]*>/g, '').trim(),
  }))
}
const idsOf = (html: string) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))

describe.each(LOCALES)('the landing page (%s)', (lang: Locale) => {
  const html = render(HOME[lang])
  const anchors = anchorsOf(html)
  const ids = idsOf(html)
  const t = copy[lang]

  it('leads with the open-source command line and how to get it today', () => {
    expect(anchors.map((a) => a.href)).toContain(REPO_URL)
    for (const line of BUILD_COMMANDS) expect(html).toContain(line.replace(/&/g, '&amp;'))
    expect(html).toContain('AGPL-3.0')
    expect(html).not.toMatch(/releases\/latest|install\.sh/)
  })

  it('shows every command of every row', () => {
    for (const item of t.what.items) {
      for (const line of item.commands) expect(html).toContain(line.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;'))
    }
  })

  it('has no sign-in link, no account link and no link into a host that does not answer', () => {
    for (const anchor of anchors) {
      expect(anchor.text, anchor.href).not.toMatch(/sign[ -]?in|log[ -]?in|continue with|lanjut dengan|^masuk$/i)
      expect(anchor.href).not.toMatch(/my\.efolusi\.com|app\.cuwan|\/login|\/signup|\/sign-in/)
    }
  })

  it('links the risk page from the header, the page body and the footer', () => {
    const risk = anchors.filter((a) => a.href === `${PATHS[lang]}/risk`)
    expect(risk.length).toBeGreaterThanOrEqual(3)
  })

  it('links only to places that exist', () => {
    const pages = [PATHS.en, PATHS.id, ...LOCALES.flatMap((l) => ['risk', 'privacy', 'terms'].map((p) => `${PATHS[l]}/${p}`))]
    for (const { href } of anchors) {
      const [pathPart, hash] = href.split('#')
      const ok =
        (href.startsWith('#') && ids.has(href.slice(1))) ||
        (pages.includes(pathPart) && (!hash || ids.has(hash))) ||
        href === REPO_URL ||
        href === `mailto:${CONTACT_EMAIL}`
      expect(ok, href).toBe(true)
    }
  })

  it('has one h1, a link to the other language, and no backtick left in the text', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    const other = t.switchLang.lang
    expect(html).toContain(`href="${PATHS[other]}"`)
    // React prints the attribute as `hrefLang`; HTML names are not case sensitive.
    expect(html).toMatch(new RegExp(`hreflang="${other}"`, 'i'))
    expect(html).toContain('<code class="cw-code-inline">')
    expect(html).not.toContain('`')
  })

  it('uses plain anchors for the language switch, so the click is a full page load', () => {
    // The two languages are two root layouts, each with its own <html lang>.
    const switchTag = /<a [^>]*hreflang="[a-z]+"[^>]*>/i.exec(html)?.[0] ?? ''
    expect(switchTag).toContain(`href="${PATHS[t.switchLang.lang]}"`)
    // next/link would add no attribute here, so the proof is in the source: the chrome imports Link
    // for pages inside one language only, and the switch is an <a>.
    const chrome = readFileSync('src/components/SiteChrome.tsx', 'utf8')
    expect(chrome).toMatch(/<a href=\{PATHS\[t\.switchLang\.lang\]\}/)
  })
})

describe.each(LOCALES)('the legal and risk pages (%s)', (lang: Locale) => {
  it.each(['privacy', 'terms'] as const)('%s opens with the note that the hosted service is not available', (kind) => {
    const html = render(PAGES[lang][kind])
    expect(html).toContain('role="note"')
    expect(html).toContain(`mailto:${CONTACT_EMAIL}`)
    expect(html.indexOf('role="note"')).toBeLessThan(html.indexOf('cw-lede'))
  })

  it('the risk page has no such note and every section of its text', () => {
    const html = render(PAGES[lang].risk)
    expect(html).not.toContain('role="note"')
    for (const section of copy[lang].riskPage.sections) {
      expect(html).toContain(`<h2>${section.title}</h2>`)
    }
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html).not.toContain('`')
  })
})

describe('the risk page text', () => {
  const text = (lang: Locale) => copy[lang].riskPage.sections.map((s) => `${s.title}. ${s.body}`).join('\n')

  it('says in plain words that trading can lose all the money and that it is not advice', () => {
    expect(text('en')).toMatch(/lose all the money you put in/)
    expect(text('en')).toMatch(/not investment advice/)
    expect(text('id')).toMatch(/Seluruh uang yang dipakai bisa hilang/)
    expect(text('id')).toMatch(/bukan nasihat investasi/)
  })

  it('covers what it does and does not do, keys, failures and responsibility', () => {
    for (const lang of LOCALES) {
      expect(copy[lang].riskPage.sections).toHaveLength(10)
    }
    const en = text('en')
    for (const needle of [/20x/, /every 5 seconds/, /cannot withdraw/, /~\/\.cuwan/, /six failed steps/, /responsible/, /terminal/]) {
      expect(en).toMatch(needle)
    }
  })

  it('promises no profit and no safety of funds', () => {
    // It may say "no promise of profit"; it may not say a bot earns or that money is safe.
    for (const lang of LOCALES) {
      expect(text(lang)).not.toMatch(/\b(earn\w*|passive income|guaranteed|risk[- ]free|safe(ly)?|menghasilkan|bebas risiko|dijamin aman)\b/i)
    }
  })
})

describe.each(LOCALES)('landing metadata (%s)', (lang: Locale) => {
  it('lists both languages as alternates and names its own description', () => {
    const meta = landingMetadata(lang)
    expect(meta.alternates?.canonical).toBe(PATHS[lang])
    expect(meta.alternates?.languages).toEqual({ en: '/en', id: '/id', 'x-default': '/en' })
    expect(meta.description).toBe(copy[lang].meta.description)
  })
})
