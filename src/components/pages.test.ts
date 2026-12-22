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
import { CONTACT_EMAIL, INSTALL_COMMAND, LOCALES, PATHS, RELEASE_URL, REPO_URL, copy, type Locale } from '@/lib/copy'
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

  it('names the release that is out above the headline', () => {
    const status = main.indexOf(t.home.status)
    expect(status).toBeGreaterThanOrEqual(0)
    expect(status).toBeLessThan(main.indexOf('<h1'))
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
  })

  it('is one screen: one heading, no list of features, one command box, no commit', () => {
    expect(main).not.toMatch(/<h2[\s>]/)
    expect(main).not.toMatch(/<(ul|ol)[\s>]/)
    expect(main.match(/<pre[\s>]/g)).toHaveLength(1)
    expect(textOf(main)).not.toMatch(/\b[0-9a-f]{7,40}\b/)
  })

  it('shows the install line as typed, in one box, under its label', () => {
    const box = /<pre[^>]*>([\s\S]*?)<\/pre>/.exec(main)?.[1] ?? ''
    expect(textOf(box)).toBe(INSTALL_COMMAND)
    expect(main.indexOf(t.home.install.label)).toBeLessThan(main.indexOf('<pre'))
    expect(textOf(main)).toContain(t.home.install.note)
  })

  it('names the install box by its label, with no keyboard stop now that the line wraps and nothing scrolls', () => {
    const box = /<pre([^>]*)>/.exec(main)?.[1] ?? ''
    expect(box).not.toMatch(/tabindex/i)
    expect(box).toMatch(/role="region"/)
    const label = /aria-labelledby="([^"]+)"/.exec(box)?.[1]
    expect(main).toMatch(new RegExp(`<p[^>]*id="${label}"[^>]*>${t.home.install.label}</p>`))
  })

  it('breaks the install line only at a space or after a slash of the address, never inside a flag', () => {
    const code = /<code>([\s\S]*?)<\/code>/.exec(/<pre[^>]*>([\s\S]*?)<\/pre>/.exec(main)?.[1] ?? '')?.[1] ?? ''
    // Every piece of the line sits in a word that does not break; between them only a space or <wbr/>.
    const pieces = [...code.matchAll(/<span class="cw-word">([^<]*)<\/span>/g)].map((m) => textOf(m[1]))
    expect(code.replace(/<span class="cw-word">[^<]*<\/span>/g, '').replace(/<wbr\/>/g, '').trim()).toMatch(/^ *$/)
    expect(pieces).toContain('--tlsv1.2')
    expect(pieces).toContain('-fsSL')
    expect(pieces).toContain('https://')
    expect(pieces.join('')).toBe(INSTALL_COMMAND.replace(/ /g, ''))
  })

  it('has a copy button for the install line, in its own language, with a status a screen reader hears', () => {
    const box = /<div class="cw-install-box">([\s\S]*?)<\/div>/.exec(main)?.[1] ?? ''
    expect(box).toContain('<pre')
    const button = /<button([^>]*)>([\s\S]*?)<\/button>/.exec(box)
    expect(button, 'no button in the install box').not.toBeNull()
    expect(button![1]).toMatch(/type="button"/)
    expect(textOf(button![2]).trim()).toBe(t.home.install.copy.label)
    // Without the script it cannot copy, so it is hidden until React runs: never a dead control.
    expect(button![1]).toMatch(/\shidden=""/)
    // The status region is in the page from the start, empty, so the word put in it later is read out.
    expect(box).toMatch(/<span class="cw-sr" role="status"><\/span>/)
    expect(Object.keys(t.home.install.copy).sort()).toEqual(['done', 'doneStatus', 'failed', 'label'])
  })

  it('links the release as its one action, and collects nothing', () => {
    const primary = anchors.filter((a) => /cw-btn--primary/.test(a.attrs))
    expect(primary.map((a) => a.href)).toEqual([RELEASE_URL])
    expect(RELEASE_URL.startsWith(`${REPO_URL}/releases/tag/v`)).toBe(true)
    expect(primary[0].text).toBe(t.home.release.cta)
    expect(textOf(main)).toContain(t.home.release.watch)
    expect(main).not.toMatch(/<form[\s>]|<input[\s>]/)
    // The copy button is the one other control, and it is a button, not a link.
    expect(main.match(/<button[\s>]/g)).toHaveLength(1)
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
        href === RELEASE_URL ||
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
    // for pages inside one language only, and the switch is an <a> to the same page in the other language.
    const chrome = readFileSync('src/components/SiteChrome.tsx', 'utf8')
    expect(chrome).toMatch(/const other = `\$\{PATHS\[t\.switchLang\.lang\]\}\$\{page\}`/)
    expect(chrome).toMatch(/<a href=\{other\} hrefLang=\{t\.switchLang\.lang\}/)
  })
})

describe.each(LOCALES)('the language switch on every page (%s)', (lang: Locale) => {
  const other = copy[lang].switchLang.lang
  const switchHref = (html: string) => anchorsOf(headerOf(html)).find((a) => /hreflang=/i.test(a.attrs))?.href

  it('goes from the home page to the home page of the other language', () => {
    expect(switchHref(render(HOME[lang]))).toBe(PATHS[other])
  })

  it.each(['risk', 'privacy', 'terms'] as const)('keeps the %s page: it goes to the same page in the other language', (kind) => {
    expect(switchHref(render(PAGES[lang][kind]))).toBe(`${PATHS[other]}/${kind}`)
  })
})

describe('the language switch on the 404', () => {
  it('goes to the Indonesian home page, as the 404 has no page of its own in Indonesian', () => {
    const header = headerOf(render(GlobalNotFound))
    expect(anchorsOf(header).find((a) => /hreflang=/i.test(a.attrs))?.href).toBe(PATHS.id)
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

// The section ids of the base text (docs/legal-base.md of efolusi/efolusi, table "Ids the base uses"),
// and the ones Cuwan's part adds between `before` and `after`. Written out here, not read from the
// dictionaries, so a section that goes missing or moves fails the test.
const SECTION_IDS = {
  terms: {
    before: ['scope', 'device', 'licences', 'third-party', 'use', 'content', 'marks', 'output'],
    own: ['cuwan', 'trading', 'site'],
    after: ['availability', 'warranty', 'liability', 'ending', 'law', 'changes', 'contact'],
  },
  privacy: {
    before: ['scope', 'device', 'bases'],
    own: ['cuwan', 'site'],
    after: ['sharing', 'transfers', 'retention', 'rights', 'security', 'children', 'changes', 'contact'],
  },
} as const
const LEGAL_KINDS = ['terms', 'privacy'] as const

const sectionIdsOf = (html: string) => [...html.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1])
const htmlOf = (lang: Locale, kind: 'privacy' | 'terms' | 'risk') => render(PAGES[lang][kind])

// What the pages said about a hosted service, with sign-in, an app and an API, that does not exist.
const HOSTED = {
  en: /Efolusi SSO|cuwan-cloud|Cuwan app|linked (?:Cuwan )?(?:app|service)|after you sign in|stop-out guardrails|hosted Cuwan service/i,
  id: /Efolusi SSO|cuwan-cloud|aplikasi Cuwan|layanan Cuwan terkait|masuk dengan Efolusi|setelah Anda masuk|layanan Cuwan yang dihosting/i,
}

describe.each(LOCALES)('the privacy and terms pages (%s)', (lang: Locale) => {
  it.each(LEGAL_KINDS)('%s has the sections of the base text in order, with Cuwan\'s own between them', (kind) => {
    const { before, own, after } = SECTION_IDS[kind]
    expect(sectionIdsOf(htmlOf(lang, kind))).toEqual([...before, ...own, ...after])
  })

  it.each(LEGAL_KINDS)('%s has the same section ids as the page in the other language', (kind) => {
    const other = copy[lang].switchLang.lang
    const ids = sectionIdsOf(htmlOf(lang, kind))
    expect(ids.length).toBeGreaterThan(10)
    expect(ids).toEqual(sectionIdsOf(htmlOf(other, kind)))
  })

  it.each(LEGAL_KINDS)('%s says nothing about a hosted service, a sign-in or an app', (kind) => {
    const text = textOf(htmlOf(lang, kind))
    expect(text.length).toBeGreaterThan(4000)
    expect(text).not.toMatch(HOSTED[lang])
  })

  it.each(LEGAL_KINDS)('%s points the command line to the base section on software that runs on your device', (kind) => {
    const html = htmlOf(lang, kind)
    const cuwan = /<section[^>]*aria-labelledby="cuwan"[^>]*>([\s\S]*?)<\/section>/.exec(html)?.[1] ?? ''
    expect(anchorsOf(cuwan).map((a) => a.href)).toContain('#device')
  })

  it('terms links the risk page of its own language from the trading section', () => {
    const html = htmlOf(lang, 'terms')
    const trading = /<section[^>]*aria-labelledby="trading"[^>]*>([\s\S]*?)<\/section>/.exec(html)?.[1] ?? ''
    expect(anchorsOf(trading).map((a) => a.href)).toContain(`${PATHS[lang]}/risk`)
  })

  it.each(LEGAL_KINDS)('%s has one heading 1 and leaves no markup of the text in the page', (kind) => {
    const html = htmlOf(lang, kind)
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    const text = textOf(html)
    // The text that carried the markup is there, as strong text and as a link.
    expect(html).toMatch(/<strong>Cuwan<\/strong>/)
    expect(anchorsOf(html).some((a) => a.href === `${PATHS[lang]}/${kind === 'terms' ? 'privacy' : 'terms'}`)).toBe(true)
    for (const left of ['`', '**', '](', '{lang}', '{terms}', '{privacy}']) expect(text, left).not.toContain(left)
  })

  it.each(LEGAL_KINDS)('%s links only to places that exist', (kind) => {
    // Every page of the site with the ids it has, so a link to another page's section is checked too.
    const pages = new Map<string, Set<string>>(
      LOCALES.flatMap((l) => (['risk', 'privacy', 'terms'] as const).map((k) => [`${PATHS[l]}/${k}`, idsOf(htmlOf(l, k))] as const)),
    )
    pages.set(PATHS.en, idsOf(render(HOME.en)))
    pages.set(PATHS.id, idsOf(render(HOME.id)))
    const html = htmlOf(lang, kind)
    const own = idsOf(html)
    // The base text names its own security mailbox (legal-base-en.js, SECURITY_EMAIL).
    const outside = [REPO_URL, 'https://github.com/efolusi/cuwan', `mailto:${CONTACT_EMAIL}`, 'mailto:security@efolusi.com']
    const anchors = anchorsOf(html)
    // The contents list alone links every section; the header and the footer have six links.
    expect(anchors.length).toBeGreaterThan(SECTION_IDS[kind].before.length + SECTION_IDS[kind].after.length + 6)
    for (const { href } of anchors) {
      const [pathPart, hash] = href.split('#')
      const ok =
        (href.startsWith('#') && own.has(href.slice(1))) ||
        (pages.has(pathPart) && (!hash || pages.get(pathPart)!.has(hash))) ||
        outside.includes(href)
      expect(ok, href).toBe(true)
    }
  })
})

describe.each(LOCALES)('the risk page (%s)', (lang: Locale) => {
  it('has every section of its text', () => {
    const html = render(PAGES[lang].risk)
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
