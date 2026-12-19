import { readFileSync } from 'node:fs'
import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import EnglishLayout from '@/app/en/layout'
import EnglishHome from '@/app/en/page'
import EnglishPrivacy from '@/app/en/privacy/page'
import EnglishRisk from '@/app/en/risk/page'
import EnglishTerms from '@/app/en/terms/page'
import GlobalNotFound from '@/app/global-not-found'
import IndonesianLayout from '@/app/id/layout'
import IndonesianHome from '@/app/id/page'
import IndonesianPrivacy from '@/app/id/privacy/page'
import IndonesianRisk from '@/app/id/risk/page'
import IndonesianTerms from '@/app/id/terms/page'
import { CONTACT_EMAIL, LOCALES, PATHS, REPO_URL, copy, type Locale } from '@/lib/copy'
import { landingMetadata } from '@/lib/metadata'
import { leaves, textOf } from '@/lib/test-support'

const render = (Page: () => ReactElement) => renderToStaticMarkup(createElement(Page))

const HOME = { en: EnglishHome, id: IndonesianHome } as const
const PAGES = {
  en: { privacy: EnglishPrivacy, terms: EnglishTerms, risk: EnglishRisk },
  id: { privacy: IndonesianPrivacy, terms: IndonesianTerms, risk: IndonesianRisk },
} as const

function anchorsOf(html: string) {
  return [...html.matchAll(/<a\s([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: /href="([^"]*)"/.exec(m[1])?.[1] ?? '',
    attrs: m[1],
    text: m[2].replace(/<[^>]*>/g, '').trim(),
  }))
}
const idsOf = (html: string) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))
const headerOf = (html: string) => /<header[^>]*>([\s\S]*?)<\/header>/.exec(html)?.[1] ?? ''

describe.each(LOCALES)('the landing page (%s)', (lang: Locale) => {
  const html = render(HOME[lang])
  const anchors = anchorsOf(html)
  const ids = idsOf(html)
  const t = copy[lang]
  const main = /<main[^>]*>([\s\S]*?)<\/main>/.exec(html)?.[1] ?? ''

  it('says it is not available yet before it says what it will be', () => {
    // A product with no release is one screen (design-interface check 13): the goal is labelled, never stated as a fact.
    const status = main.indexOf(t.home.status)
    expect(status).toBeGreaterThanOrEqual(0)
    expect(status).toBeLessThan(main.indexOf('<h1'))
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
  })

  it('is one screen: one heading, no list of features, no command box, no commit or version', () => {
    expect(main).not.toMatch(/<h2[\s>]/)
    expect(main).not.toMatch(/<(ul|ol)[\s>]/)
    expect(main).not.toMatch(/<pre[\s>]/)
    expect(textOf(main)).not.toMatch(/\b[0-9a-f]{7,40}\b|\bv\d+\.\d+/)
  })

  it('offers one way to hear when it ships, which collects nothing: the releases of the public repository', () => {
    const primary = anchors.filter((a) => /cw-btn--primary/.test(a.attrs))
    expect(primary.map((a) => a.href)).toEqual([REPO_URL])
    expect(primary[0].text).toBe(t.home.watch.cta)
    expect(textOf(main)).toContain(t.home.watch.how)
    expect(main).not.toMatch(/<form[\s>]|<input[\s>]/)
  })

  it('says trading can lose money next to the action, and links the risk page from there and from the footer', () => {
    expect(textOf(main)).toContain(t.home.risk.body)
    expect(anchors.filter((a) => a.href === `${PATHS[lang]}/risk`).length).toBeGreaterThanOrEqual(2)
  })

  it('draws the grid with a name a screen reader can read, in its own language', () => {
    expect(main).toMatch(new RegExp(`<svg[^>]*role="img"[^>]*aria-label="${t.home.ladder.label}"`))
  })

  it('keeps the header to the brand, the other language and the theme switch', () => {
    const header = headerOf(html)
    expect(anchorsOf(header).map((a) => a.href)).toEqual([PATHS[lang], PATHS[t.switchLang.lang]])
    // The switch needs the script that runs it: it is hidden until that script shows it, so it is never a dead control.
    expect(header).toMatch(/<button[^>]*type="button"[^>]*data-theme-toggle[^>]*hidden/)
    expect(header).toContain(`aria-label="${t.nav.theme}"`)
  })

  it('has every aria-label in its own language, from its own dictionary', () => {
    const own = new Set(leaves(t).map(([, text]) => text))
    const labels = [...html.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1])
    expect(labels.length).toBeGreaterThanOrEqual(4)
    for (const label of labels) expect(own.has(label), label).toBe(true)
    expect(labels).toContain(t.nav.home)
  })

  it('has no sign-in link, no account link and no link into a host that does not answer', () => {
    for (const anchor of anchors) {
      expect(anchor.text, anchor.href).not.toMatch(/sign[ -]?in|log[ -]?in|continue with|lanjut dengan|^masuk$/i)
      expect(anchor.href).not.toMatch(/my\.efolusi\.com|app\.cuwan|\/login|\/signup|\/sign-in/)
    }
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

  it('links the other language with its hreflang, and no backtick is left in the text', () => {
    const other = t.switchLang.lang
    expect(html).toContain(`href="${PATHS[other]}"`)
    // React prints the attribute as `hrefLang`; HTML names are not case sensitive.
    expect(html).toMatch(new RegExp(`hreflang="${other}"`, 'i'))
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

describe('the theme', () => {
  const script = readFileSync('public/theme.js', 'utf8')

  it('is set by a script file of the site, loaded in the head of every document before the body paints', () => {
    // A file, not an inline script: the policy allows inline scripts for Next's page data only (build-output.test.ts).
    const documents = [
      renderToStaticMarkup(createElement(EnglishLayout, null, 'x')),
      renderToStaticMarkup(createElement(IndonesianLayout, null, 'x')),
      render(GlobalNotFound),
    ]
    for (const html of documents) {
      const head = /<head>([\s\S]*?)<\/head>/.exec(html)?.[1] ?? ''
      expect(head).toContain('<script src="/theme.js"></script>')
    }
  })

  it('offers light and dark only, starts from the device and keeps the choice', () => {
    expect(script).toContain("matchMedia('(prefers-color-scheme: dark)')")
    expect(script).toMatch(/localStorage\.getItem/)
    expect(script).toMatch(/localStorage\.setItem/)
    expect(script).not.toMatch(/system|auto/)
    // Storage can throw (private window, blocked site data): every use is inside a try.
    expect(script.match(/localStorage/g)?.length).toBe(script.match(/try\s*\{\s*(?:return\s+)?localStorage/g)?.length)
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
      expect(copy[lang].riskPage.sections).toHaveLength(11)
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
