import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import EnglishLayout from '@/app/en/layout'
import EnglishDocs from '@/app/en/docs/page'
import EnglishDownload from '@/app/en/download/page'
import EnglishHome from '@/app/en/page'
import EnglishPricing from '@/app/en/pricing/page'
import EnglishCompare from '@/app/en/compare/page'
import EnglishPrivacy from '@/app/en/privacy/page'
import EnglishRisk from '@/app/en/risk/page'
import EnglishTerms from '@/app/en/terms/page'
import GlobalNotFound from '@/app/global-not-found'
import manifest from '@/app/manifest'
import { BOX, LOGO } from '@/components/BrandMark'
import IndonesianLayout from '@/app/id/layout'
import IndonesianDocs from '@/app/id/docs/page'
import IndonesianDownload from '@/app/id/download/page'
import IndonesianHome from '@/app/id/page'
import IndonesianPricing from '@/app/id/pricing/page'
import IndonesianCompare from '@/app/id/compare/page'
import IndonesianPrivacy from '@/app/id/privacy/page'
import IndonesianRisk from '@/app/id/risk/page'
import IndonesianTerms from '@/app/id/terms/page'
import {
  BREW_COMMAND,
  CONTACT_EMAIL,
  DEMO_BOT,
  EXCHANGES_LIVE,
  EXCHANGES_SOON,
  INSTALL_COMMAND,
  ISSUE_URL,
  LOCALES,
  PAGE_PATHS,
  PATHS,
  RELEASE_FILES,
  RELEASE_URL,
  RELEASE_VERSION,
  REPO_URL,
  copy,
  releaseFile,
  repoFile,
  type Locale,
} from '@/lib/copy'
import { landingMetadata } from '@/lib/metadata'
import { COMPARE, NOT_STATED, PROJECTS, ROWS, SOURCES } from '@/lib/compare'
import { leaves, textOf } from '@/lib/test-support'
import { COMMAND_GROUPS } from '@/components/InnerPages'
import { SECURITY_EMAIL } from '../lib/legal-base-en.js'

// The mailbox the legal base names, as a mailto link.
const SECURITY_MAILTO = SECURITY_EMAIL.replace(/^.*\((mailto:[^)]+)\)$/, '$1')

const render = (Page: () => ReactElement) => renderToStaticMarkup(createElement(Page))

const HOME = { en: EnglishHome, id: IndonesianHome } as const
const PAGES = {
  en: { privacy: EnglishPrivacy, terms: EnglishTerms, risk: EnglishRisk, download: EnglishDownload, docs: EnglishDocs, pricing: EnglishPricing, compare: EnglishCompare },
  id: { privacy: IndonesianPrivacy, terms: IndonesianTerms, risk: IndonesianRisk, download: IndonesianDownload, docs: IndonesianDocs, pricing: IndonesianPricing, compare: IndonesianCompare },
} as const
/** Every page of one language, by its path under the language. */
const ALL = (lang: Locale): Array<[string, string]> => [
  ['', render(HOME[lang])],
  ...(['download', 'docs', 'pricing', 'compare', 'risk', 'privacy', 'terms'] as const).map((k): [string, string] => [`/${k}`, render(PAGES[lang][k])]),
]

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
  const t = copy[lang]
  const main = /<main[^>]*>([\s\S]*?)<\/main>/.exec(html)?.[1] ?? ''
  const hero = /<section class="hero"[\s\S]*?<\/section>/.exec(main)?.[0] ?? ''

  it('has one heading 1, the title, in the first section', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(textOf(hero)).toContain(t.home.title)
  })

  it('names the release that is out on the first screen, and links no commit', () => {
    expect(textOf(hero)).toContain(t.home.status)
    expect(textOf(hero)).toContain(t.home.release.cta)
    expect(textOf(main)).not.toMatch(/\b[0-9a-f]{40}\b/)
  })

  it('shows the install line as typed on the first screen, with its copy button in its own language', () => {
    const box = /<div class="quiet">([\s\S]*?)<\/div>/.exec(hero)?.[1] ?? ''
    expect(textOf(/<code[^>]*>([\s\S]*?)<\/code>/.exec(box)?.[1] ?? '')).toBe(INSTALL_COMMAND)
    const button = /<button([^>]*)>([\s\S]*?)<\/button>/.exec(box)
    expect(button, 'no copy button in the install box').not.toBeNull()
    expect(button![1]).toMatch(/type="button"/)
    expect(textOf(button![2]).trim()).toBe(t.home.install.copy.label)
    // Without the script it cannot copy, so it is hidden until React runs: never a dead control.
    expect(button![1]).toMatch(/\shidden=""/)
    expect(hero).toMatch(/<span class="sr" role="status"><\/span>/)
  })

  it('shows the install line whole: it breaks only at a space or after a slash of the address, never inside a flag', () => {
    const code = /<code role="region" aria-label="([^"]+)">([\s\S]*?)<\/code>/.exec(hero)
    expect(code, 'no named install line').not.toBeNull()
    expect(code![1]).toBe(t.home.install.regions.install)
    // Nothing scrolls, so the line takes no keyboard stop.
    expect(code![0]).not.toMatch(/tabindex/)
    // Every piece sits in a word that does not break; between two pieces only a space or <wbr/>.
    expect(code![2].replace(/<span class="cw-word">[^<]*<\/span>/g, '').replace(/<wbr\/>/g, '').trim()).toMatch(/^ *$/)
    const pieces = [...code![2].matchAll(/<span class="cw-word">([^<]*)<\/span>/g)].map((m) => textOf(m[1]))
    expect(pieces).toContain('--proto')
    expect(pieces).toContain('-fsSL')
    expect(pieces).toContain('https://')
    expect(pieces.join('')).toBe(INSTALL_COMMAND.replace(/ /g, ''))
  })

  it('has one primary action on the first screen, to the download page, and collects nothing', () => {
    const primary = anchorsOf(hero).filter((a) => /btn-primary/.test(a.attrs))
    expect(primary.map((a) => a.href)).toEqual([`${PATHS[lang]}/download`])
    expect(main).not.toMatch(/<form[\s>]|<input[\s>]/)
  })

  it('says trading can lose money next to the action, and links the risk page from there, the strip and the footer', () => {
    // The risk notice stays where it was: in the first section, under the actions.
    expect(textOf(hero)).toContain(t.home.risk.body)
    expect(hero.indexOf(t.home.risk.body)).toBeGreaterThan(hero.indexOf('btn-primary'))
    // Risk left the navigation (header standard, 2026-12-26): the first section, the strip and the footer keep it.
    const risk = `${PATHS[lang]}/risk`
    expect(anchorsOf(hero).filter((a) => a.href === risk)).toHaveLength(1)
    expect(anchorsOf(headerOf(html)).filter((a) => a.href === risk)).toHaveLength(0)
    expect(anchorsOf(/<footer[\s\S]*<\/footer>/.exec(html)?.[0] ?? '').filter((a) => a.href === risk)).toHaveLength(1)
    expect(anchors.filter((a) => a.href === risk)).toHaveLength(3)
  })

  it('draws the hero picture and the keys picture with a name in its own language, and hides the phone copy', () => {
    const named = [...main.matchAll(/<svg class="iso"[^>]*role="img"[^>]*aria-label="([^"]+)"/g)].map((m) => m[1])
    expect(named).toHaveLength(2)
    expect(main.match(/<svg class="iso"[^>]*aria-hidden="true"/g)).toHaveLength(2)
  })

  it('draws the grid of the README bot: its ten levels, buys below the price and sells above it', () => {
    const ladder = /<ol class="rows" aria-label="([^"]+)"[^>]*>([\s\S]*?)<\/ol>/.exec(main)
    expect(ladder?.[1]).toBe(t.home.ladder.label)
    const rows = [...(ladder?.[2] ?? '').matchAll(/<li class="row (sell|buy)[^"]*">/g)].map((m) => m[1])
    expect(rows).toHaveLength(DEMO_BOT.levels)
    expect(rows.indexOf('buy')).toBe(rows.lastIndexOf('sell') + 1)
    // The filled buy is the highest buy; the new sell stands one level above it (refill, engine.go).
    const filled = (ladder?.[2] ?? '').split('<li class="row').findIndex((r) => /^ buy f\b/.test(r))
    const fresh = (ladder?.[2] ?? '').split('<li class="row').findIndex((r) => /^ sell n\b/.test(r))
    expect(fresh).toBe(filled - 1)
    // That level keeps its grid sell and gains the counter sell beside it (PlaceGrid and refill, engine.go).
    const level = (ladder?.[2] ?? '').split('<li class="row')[fresh]
    expect(level).toContain('class="badge badge-sell st st-open"')
    expect(level).toContain('class="badge badge-sell st st-new"')
    expect(textOf(level)).toContain(t.home.ladder.sell)
    expect(textOf(level)).toContain(t.home.ladder.newSell)
  })

  it('shows the question of a live start as v1.1.0 asks it, without a price that could read as a live one', () => {
    const win = /<div class="win"[\s\S]*?<div class="win-btns">/.exec(main)?.[0] ?? ''
    const question = textOf(/<div class="win-q">([\s\S]*?)<\/div>/.exec(win)?.[1] ?? '')
    expect(question).toContain(`LIVE, REAL MONEY: start bot "${DEMO_BOT.name}" and place its grid?`)
    expect(question).toContain(`range: ${DEMO_BOT.lower} to ${DEMO_BOT.upper}, ${DEMO_BOT.levels} levels`)
    expect(question).toContain('most the grid can spend: 1000 quote, if every level buys (margin about 333.33333 at 3x)')
    // The price the exchange reports at the start is a variable, never a number.
    expect(question).toMatch(new RegExp(`price now: about ${t.home.approve.window.price}$`))
    expect(win).toContain(`<var>${t.home.approve.window.price}</var>`)
    expect(textOf(main)).not.toMatch(/(?:price now|at) about \d/)
  })

  it('lists the exchanges it trades on as available, and the others only as Coming soon, with no logo of theirs', () => {
    const where = /<section class="sec" id="where"[\s\S]*?<\/section>/.exec(main)?.[0] ?? ''
    const items = [...where.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1])
    for (const name of EXCHANGES_LIVE) {
      const item = items.find((i) => textOf(i).includes(t.home.where[name === 'Binance spot' ? 'spot' : 'futures']))
      expect(item, name).toBeDefined()
      expect(item).toContain('badge-ready')
    }
    // Written out, so dropping one from the copy and from this list together still fails.
    expect([...EXCHANGES_SOON]).toEqual(['Hyperliquid mainnet', 'Bybit', 'OKX', 'Kraken', 'Coinbase'])
    for (const name of ['Bybit', 'OKX', 'Kraken', 'Coinbase']) expect(textOf(where), name).toContain(name)
    for (const name of EXCHANGES_SOON) {
      const item = items.find((i) => textOf(i).includes(name))
      expect(item, name).toBeDefined()
      expect(item, name).toContain('badge-soon')
      expect(item, name).not.toContain('badge-ready')
      expect(item, name).not.toMatch(/<img /)
    }
  })

  it('names every part that is not built only beside the Coming soon label', () => {
    const text = textOf(main)
    for (const part of [t.soon.web, t.soon.apps, t.soon.hosted]) {
      const card = [...main.matchAll(/<div class="card">[\s\S]*?<\/p><\/div>/g)].map((m) => m[0]).find((c) => textOf(c).includes(part.name))
      expect(card, part.name).toBeDefined()
      expect(card).toContain('badge-soon')
    }
    expect(text).toContain(t.badge.soon)
  })

  it('has every aria-label in its own language, from its own dictionary or the pictures', () => {
    const own = new Set(leaves(t).map(([, text]) => text))
    const labels = [...html.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1])
    expect(labels.length).toBeGreaterThanOrEqual(6)
    const pictures = labels.filter((label) => !own.has(label) && label !== 'Efolusi')
    // The two names of the pictures come from src/art/scenes.js, in the language of the page.
    expect(pictures).toHaveLength(2)
    expect(labels).toContain(t.nav.home)
  })

  it('has no sign-in link, no account link and no link into a host that does not answer', () => {
    for (const anchor of anchors) {
      expect(anchor.text, anchor.href).not.toMatch(/sign[ -]?in|log[ -]?in|continue with|lanjut dengan|^masuk$/i)
      expect(anchor.href).not.toMatch(/my\.efolusi\.com|app\.cuwan|\/login|\/signup|\/sign-in/)
    }
  })
})

describe.each(LOCALES)('every page (%s)', (lang: Locale) => {
  const t = copy[lang]
  const pages = ALL(lang)
  const known = new Map<string, Set<string>>(LOCALES.flatMap((l) => ALL(l).map(([path, html]) => [`${PATHS[l]}${path}`, idsOf(html)] as const)))
  const outside = (href: string) =>
    href === REPO_URL ||
    href === RELEASE_URL ||
    href.startsWith(`${REPO_URL}/blob/main/`) ||
    // a file of the command line at the tag the site shows, and a file of that release
    href.startsWith(`${REPO_URL}/blob/v${RELEASE_VERSION}/`) ||
    href.startsWith(`${REPO_URL}/releases/download/v${RELEASE_VERSION}/`) ||
    // the compare page cites the command line at the commit the site checks, and the competitors' own docs
    Object.values(SOURCES).includes(href) ||
    href === 'https://github.com/efolusi/cuwan' ||
    href === `mailto:${CONTACT_EMAIL}` ||
    href === ISSUE_URL ||
    href === SECURITY_MAILTO ||
    href === 'https://efolusi.com' ||
    href === 'https://komando.efolusi.com'

  it('names the language button with the language and its visible code, and shows the language as its tooltip', () => {
    // The header standard (2026-12-26), drawn by Meridian's SiteHeaderTools; WCAG 2.5.3: the name holds the text on the button.
    const html = pages[0][1]
    const link = /<a class="ef-header-tools__button ef-header-tools__language"([^>]*)>([\s\S]*?)<\/a>/.exec(headerOf(html))
    const other = lang === 'en' ? ['ID', 'Bahasa Indonesia'] : ['EN', 'English']
    expect(/class="ef-header-tools__code"[^>]*>([^<]+)</.exec(link?.[2] ?? '')?.[1]).toBe(other[0])
    expect(/class="ef-header-tools__tip"[^>]*>([^<]+)</.exec(link?.[2] ?? '')?.[1]).toBe(other[1])
    expect(link?.[1]).toContain(`aria-label="${other[1]} (${other[0]})"`)
  })

  it('has one page per path of the sitemap', () => {
    expect(pages.map(([path]) => path)).toEqual([...PAGE_PATHS])
  })

  it.each(PAGE_PATHS)('%s links only to places that exist', (path) => {
    const html = pages.find(([p]) => p === path)![1]
    const own = idsOf(html)
    for (const { href } of anchorsOf(html)) {
      const [pathPart, hash] = href.split('#')
      const ok =
        (href.startsWith('#') && own.has(href.slice(1))) ||
        (known.has(pathPart) && (!hash || known.get(pathPart)!.has(hash))) ||
        outside(href)
      expect(ok, href).toBe(true)
    }
  })

  it.each(PAGE_PATHS)('%s marks its own item of the main navigation as the current page', (path) => {
    const html = pages.find(([p]) => p === path)![1]
    const nav = /<nav class="ef-site-header__nav"[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? ''
    const current = anchorsOf(nav).filter((a) => /aria-current="page"/.test(a.attrs))
    const inNav = ['', '/pricing', '/compare', '/docs'].includes(path)
    expect(current.map((a) => a.href)).toEqual(inNav ? [`${PATHS[lang]}${path}`] : [])
  })

  it.each(PAGE_PATHS)('%s has the links of the header standard, in order, and no other link in either navigation', (path) => {
    // Header standard, 2026-12-26: Product, Pricing, Compare, Docs.
    const html = pages.find(([p]) => p === path)![1]
    const want = lang === 'en' ? ['Product', 'Pricing', 'Compare', 'Docs'] : ['Produk', 'Harga', 'Perbandingan', 'Dokumentasi']
    const hrefs = ['', '/pricing', '/compare', '/docs'].map((p) => `${PATHS[lang]}${p}`)
    const navs = [...headerOf(html).matchAll(/<nav[^>]*>([\s\S]*?)<\/nav>/g)]
    expect(navs).toHaveLength(2)
    for (const nav of navs) {
      expect(anchorsOf(nav[1])).toHaveLength(4)
      expect(anchorsOf(nav[1]).map((a) => a.text)).toEqual(want)
      expect(anchorsOf(nav[1]).map((a) => a.href)).toEqual(hrefs)
    }
  })

  it.each(PAGE_PATHS)('%s has the four tools in order, with the names of the header standard, and folds at 872 px', (path) => {
    const html = pages.find(([p]) => p === path)![1]
    const header = /<header[^>]*>/.exec(html)?.[0] ?? ''
    expect(header).toContain('data-fold="872"')
    const bar = /<div class="ef-site-header__inner">([\s\S]*?)<div[^>]*class="ef-site-header__panel"/.exec(html)?.[1] ?? ''
    const tools = /data-slot="header-tools"[\s\S]*/.exec(bar)?.[0] ?? ''
    const kinds = [...tools.matchAll(/<(a|button)\b[^>]*?class="([^"]*)"/g)].map((m) => m[2]).filter((c) => /ef-header-tools__(language|github|primary)|theme-toggle|ef-site-header__menu/.test(c) || /data-slot="theme-toggle"/.test(c))
    expect(kinds.map((c) => /language/.test(c) ? 'lang' : /github/.test(c) ? 'gh' : /primary/.test(c) ? 'dl' : /menu/.test(c) ? 'menu' : 'theme')).toEqual(['lang', 'theme', 'gh', 'dl', 'menu'])
    expect(tools).toMatch(/<button[^>]*data-slot="theme-toggle"/)
    const menu = /<button([^>]*class="ef-site-header__menu"[^>]*)>/.exec(html)?.[1] ?? ''
    expect(menu).toContain(`aria-label="${lang === 'en' ? 'Open menu' : 'Buka menu'}"`)
    expect(menu).toContain('aria-expanded="false"')
    // The two glyphs of the menu button carry data-icon on their span (scripts/check-look.mjs reads them there).
    const button = /<button[^>]*class="ef-site-header__menu"[\s\S]*?<\/button>/.exec(html)?.[0] ?? ''
    expect([...button.matchAll(/<span data-icon="([a-z]+)"/g)].map((m) => m[1])).toEqual(['menu', 'x'])
    // Nothing of the header is hidden from assistive technology but its icons and tooltips.
    for (const control of headerOf(html).matchAll(/<(?:a|button)\b([^>]*)>/g)) expect(control[1]).not.toMatch(/\shidden=""|aria-hidden/)
  })

  it.each(PAGE_PATHS)('%s has the skip link first and the one main content it goes to', (path) => {
    const html = pages.find(([p]) => p === path)![1]
    expect(html.match(/<main id="main"/g)).toHaveLength(1)
    expect(copy[lang].skip).toBe(lang === 'en' ? 'Skip to content' : 'Lewati ke konten')
    // Meridian's SiteHeader draws the skip link first, before the bar, in the language of the page.
    const skip = anchorsOf(html)[0]
    expect([skip.href, skip.text]).toEqual(['#main', copy[lang].skip])
  })

  it.each(PAGE_PATHS)('%s has one Download control in the header bar and the menu each, and GitHub as the icon alone', (path) => {
    // Owner, 2026-12-26: one Download button, no Download link in the navigation; "github di navbar icon aja".
    const html = pages.find(([p]) => p === path)![1]
    const header = headerOf(html)
    const [bar, menu = ''] = header.split(/<div[^>]*class="ef-site-header__panel"/)
    const download = (part: string) => anchorsOf(part).filter((a) => a.href === `${PATHS[lang]}/download`)
    for (const part of [bar, menu]) {
      expect(download(part)).toHaveLength(1)
      expect(download(part)[0].text).toBe(t.nav.download)
    }
    const gh = anchorsOf(bar).filter((a) => /github\.com/.test(a.href))
    expect(gh).toHaveLength(1)
    expect(gh[0].attrs).toMatch(/ef-header-tools__github/)
    // The header standard: "GitHub" in both languages, as its name and its tooltip.
    expect(gh[0].attrs).toContain('aria-label="GitHub"')
    expect(gh[0].text).toBe('GitHub')
    // The phone menu: the links, then Download full width, then language, theme and GitHub in one row.
    expect(anchorsOf(menu).filter((a) => /github\.com/.test(a.href))).toHaveLength(1)
    const order = ['<nav', 'class="ef-site-header__panel-actions"', 'data-slot="header-tools"'].map((m) => menu.indexOf(m))
    expect(order.every((at, i) => at > (order[i - 1] ?? -1))).toBe(true)
  })

  it.each(PAGE_PATHS)('%s has no moving strip of words (ticker)', (path) => {
    // Owner, 2026-12-26: "saya ga butuh section itu" (a ticker on another site), and "ya" to removing one here.
    const html = pages.find(([p]) => p === path)![1]
    expect(html).not.toMatch(/<marquee[\s>]|class="[^"]*\b(ticker|marquee)\b/)
  })

  it.each(PAGE_PATHS)('%s has one heading 1 and no heading that skips a level', (path) => {
    const html = pages.find(([p]) => p === path)![1]
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]))
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1], `${path}: h${levels[i - 1]} then h${levels[i]}`).toBeLessThanOrEqual(1)
  })

  it.each(PAGE_PATHS)('%s puts the copy buttons behind the script, so none is a dead control', (path) => {
    const html = pages.find(([p]) => p === path)![1]
    for (const button of html.matchAll(/<button([^>]*class="[^"]*cpy[^>]*)>/g)) expect(button[1], button[1]).toMatch(/\shidden=""/)
  })

  it.each(PAGE_PATHS)('%s has no button that starts or pauses motion', (path) => {
    // Owner, 2026-12-24. Motion rests on its own within 5 s (src/app/globals-css.test.ts).
    const html = pages.find(([p]) => p === path)![1]
    const buttons = [...html.matchAll(/<button([^>]*)>/g)].map((m) => m[1])
    expect(buttons.filter((b) => !/theme-toggle|ef-site-header__menu|cpy/.test(b))).toEqual([])
    expect(textOf(html)).not.toMatch(/pause the motion|play the motion|jeda gerakan|putar gerakan/i)
  })

  it('shows the download page with the three ways to install and the files of the release', () => {
    const html = render(PAGES[lang].download)
    const codes = [...html.matchAll(/<div class="quiet">[\s\S]*?<code[^>]*>([\s\S]*?)<\/code>/g)].map((m) => textOf(m[1]))
    expect(codes).toContain(INSTALL_COMMAND)
    expect(codes).toContain(BREW_COMMAND)
    for (const file of ['cuwan_darwin_arm64.tar.gz', 'cuwan_linux_amd64.tar.gz', 'checksums.txt.sig']) expect(textOf(html)).toContain(file)
    expect(textOf(html)).toContain(t.download.watch)
  })

  it('tells a person who ran a bot live before v1.1.0 to check the exchange, before the first install command', () => {
    const notice = {
      en: 'Ran a bot live before v1.1.0? In rare cases Cuwan could send a closing order more than once; on spot this could also sell coins you already held. It could also leave a position open. Check your open orders, position and balance on the exchange.',
      id: 'Pernah menjalankan bot live sebelum v1.1.0? Dalam kasus yang jarang terjadi, Cuwan bisa mengirim order penutupan lebih dari sekali; di spot, ini juga bisa menjual koin yang sudah Anda miliki. Posisi juga bisa tetap terbuka. Periksa order terbuka, posisi, dan saldo Anda di bursa.',
    }[lang]
    const html = render(PAGES[lang].download)
    const at = html.indexOf(notice)
    const command = html.indexOf('<div class="quiet">')
    expect(at).toBeGreaterThan(-1)
    expect(command).toBeGreaterThan(-1)
    expect(at).toBeLessThan(command)
  })

  it('shows the docs page with the 24 commands of `cuwan --help` and each part of the product', () => {
    const html = render(PAGES[lang].docs)
    expect(html.match(/<dt><code>(printf [^<]*\| )?cuwan [a-z]+/g)).toHaveLength(24)
    for (const part of [t.soon.web, t.soon.apps, t.soon.hosted]) expect(textOf(html)).toContain(part.name)
  })

  it('puts the web and phone apps under the free plan and hosted bots and sync under the paid one, all Coming soon', () => {
    const html = render(PAGES[lang].pricing)
    const free = /<div class="card free">([\s\S]*?)<div class="card later">/.exec(html)?.[1] ?? ''
    const later = /<div class="card later">([\s\S]*?)<\/ul><\/div>/.exec(html)?.[1] ?? ''
    const names = (card: string) => [...card.matchAll(/<b>([\s\S]*?)<\/b>/g)].map((m) => textOf(m[1]))
    expect(names(free)).toEqual([t.soon.web, t.soon.apps].map((part) => textOf(part.name)))
    expect(names(later)).toEqual([t.soon.hosted, t.soon.sync].map((part) => textOf(part.name)))
    expect(free.match(/badge-soon/g)).toHaveLength(2)
    expect(later.match(/badge-soon/g)).toHaveLength(3)
  })

  it('shows the pricing page with the free command line and the paid plan as Coming soon, with no price for it', () => {
    const html = render(PAGES[lang].pricing)
    const later = /<div class="card later">([\s\S]*?)<\/ul><\/div>/.exec(html)?.[1] ?? ''
    expect(later).toContain('badge-soon')
    expect(textOf(later)).not.toMatch(/\d|Rp|\$|USD|IDR/)
    expect(textOf(html)).toContain(t.pricing.free.price)
  })

  it('compares the two plans feature by feature in a table that names each cell', () => {
    const html = render(PAGES[lang].pricing)
    const table = /<table[^>]*>([\s\S]*?)<\/table>/.exec(html)?.[1] ?? ''
    const columns = [...table.matchAll(/<th scope="col"[^>]*>([\s\S]*?)<\/th>/g)].map((m) => textOf(m[1]))
    expect(columns).toHaveLength(3)
    expect(columns[1]).toContain(t.pricing.free.name)
    expect(columns[1]).toContain(t.pricing.free.price)
    expect(columns[2]).toContain(t.pricing.paid.name)
    expect(columns[2]).toContain(t.badge.soon)
    /** Each feature row as [name, value of the command line, value of the paid plan]. */
    const rows = [...table.matchAll(/<tr><th scope="row">([\s\S]*?)<\/th>([\s\S]*?)<\/tr>/g)].map((m) => [
      textOf(/<span class="ef-matrix__name">([\s\S]*?)<\/span>/.exec(m[1])?.[1] ?? ''),
      ...[...m[2].matchAll(/<td data-plan="\d" data-value="(\w+)"/g)].map((v) => v[1]),
    ])
    expect(rows).toEqual([
      ...t.pricing.free.points.map((point) => [textOf(point), 'yes', 'yes']),
      ...[t.soon.web, t.soon.apps].map((part) => [textOf(part.name), 'soon', 'soon']),
      ...[t.soon.hosted, t.soon.sync].map((part) => [textOf(part.name), 'no', 'soon']),
    ])
  })

  it('offers one plan at a time with a switch of two radio buttons, the command line first', () => {
    const html = render(PAGES[lang].pricing)
    const radios = [...html.matchAll(/<input type="radio"[^>]*>/g)].map((m) => m[0])
    expect(radios).toHaveLength(2)
    expect(radios[0]).toMatch(/checked/)
    expect(radios[1]).not.toMatch(/checked/)
  })
})

describe.each(LOCALES)('the language switch on every page (%s)', (lang: Locale) => {
  const other = copy[lang].switchLang.lang
  const switchHref = (html: string) => anchorsOf(headerOf(html)).find((a) => /hreflang=/i.test(a.attrs))?.href

  it('goes from the home page to the home page of the other language', () => {
    expect(switchHref(render(HOME[lang]))).toBe(PATHS[other])
  })

  it.each(['download', 'docs', 'pricing', 'compare', 'risk', 'privacy', 'terms'] as const)('keeps the %s page: it goes to the same page in the other language', (kind) => {
    expect(switchHref(render(PAGES[lang][kind]))).toBe(`${PATHS[other]}/${kind}`)
  })
})

describe.each(LOCALES)('the compare page (%s)', (lang: Locale) => {
  const html = render(PAGES[lang].compare)
  const t = copy[lang]
  const c = COMPARE[lang]
  const table = /<table[^>]*>([\s\S]*?)<\/table>/.exec(html)?.[1] ?? ''
  const bodyRows = [...(/<tbody>([\s\S]*?)<\/tbody>/.exec(table)?.[1] ?? '').matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => m[1])
  const cellsOf = (row: string) => [...row.matchAll(/<td data-stated="(yes|no)">([\s\S]*?)<\/td>/g)].map((m) => ({ stated: m[1], html: m[2] }))

  it('has one heading 1, the title of the draft, and its lede', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(textOf(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? '')).toBe(c.title)
    expect(textOf(html)).toContain(c.lede)
  })

  it('puts the risk box above the table', () => {
    const risk = html.indexOf(c.risk.replace(/'/g, '&#x27;'))
    expect(risk).toBeGreaterThan(-1)
    expect(risk).toBeLessThan(html.indexOf('<table'))
  })

  it('is a table with a caption, one column heading per project, Cuwan first, and one row heading per question', () => {
    expect(textOf(/<caption class="sr">([\s\S]*?)<\/caption>/.exec(table)?.[1] ?? '')).toBe(c.caption)
    expect([...table.matchAll(/<th scope="col">([\s\S]*?)<\/th>/g)].map((m) => textOf(m[1]))).toEqual([...PROJECTS])
    expect(bodyRows.map((r) => textOf(/<th scope="row">([\s\S]*?)<\/th>/.exec(r)?.[1] ?? ''))).toEqual(ROWS.map((r) => r.label[lang]))
    expect(ROWS).toHaveLength(10)
  })

  it('gives every competitor claim a visible source link, or says "Not stated" as plain text', () => {
    for (const row of bodyRows) {
      const cells = cellsOf(row)
      expect(cells).toHaveLength(PROJECTS.length)
      for (const cell of cells.slice(1)) {
        const links = anchorsOf(cell.html)
        if (cell.stated === 'no') {
          expect(cell.html).toBe(NOT_STATED[lang])
          expect(links).toHaveLength(0)
        } else {
          expect(links.length).toBeGreaterThan(0)
          for (const a of links) {
            expect(a.href).toMatch(/^https:\/\//)
            expect(Object.values(SOURCES)).toContain(a.href)
            expect(a.text).toMatch(new RegExp(`^${c.source}( \\d)?$`))
          }
        }
      }
    }
  })

  it('backs every claim about Cuwan with a link to the command line at the commit the site checks', () => {
    for (const row of bodyRows) {
      const cuwan = cellsOf(row)[0]
      expect(cuwan.stated).toBe('yes')
      const links = anchorsOf(cuwan.html)
      expect(links.length).toBeGreaterThan(0)
      for (const a of links) expect(a.href).toMatch(new RegExp(`^${REPO_URL}/blob/[0-9a-f]{7}/`))
    }
  })

  it('marks the parts of Cuwan not built yet with the Coming soon chip: paper trading, backtest, the apps, Windows', () => {
    const soon = bodyRows.map((r) => /badge-soon/.test(cellsOf(r)[0].html))
    expect(soon).toEqual(ROWS.map((r) => ['Paper trading on live prices', 'Backtest on past prices', 'Screen and alerts', 'Platforms'].includes(r.label.en)))
    for (const r of bodyRows) for (const cell of cellsOf(r).slice(1)) expect(cell.html).not.toMatch(/badge-soon/)
    expect(textOf(table)).toContain(t.badge.soon)
  })

  it('names each source link with the project and the row it backs', () => {
    const named = anchorsOf(table).map((a) => /aria-label="([^"]*)"/.exec(a.attrs)?.[1] ?? '')
    expect(named.length).toBeGreaterThan(0)
    for (const name of named) expect(name).toMatch(new RegExp(`^${c.source}( \\d)?: (${PROJECTS.join('|')}), `))
  })

  it('shows the seven picks of "when to pick something else" and "when Cuwan fits"', () => {
    for (const item of c.other.items) expect(textOf(html)).toContain(`${item.lead} ${item.body}`)
    expect(c.other.items).toHaveLength(7)
    expect(textOf(html)).toContain(c.fits.body)
  })

  it('lets the wide table scroll in its own box, named by the visible title, with a keyboard stop (the form of Zoyya)', () => {
    expect(html).toMatch(/<div class="vs-scroll" role="region" aria-labelledby="vs-h" tabindex="0">/)
    expect(textOf(/<h2[^>]*id="vs-h"[^>]*>([\s\S]*?)<\/h2>/.exec(html)?.[1] ?? '')).toBe(c.caption)
  })

  it('keeps the title and the source note outside the scroll box, so they wrap in the card and are never clipped', () => {
    const box = /<div class="vs-scroll"[\s\S]*<\/table><\/div>/.exec(html)?.[0] ?? ''
    expect(box).not.toContain('id="vs-h"')
    expect(box).not.toContain('vs-from')
    expect(html.indexOf('vs-from')).toBeLessThan(html.indexOf('class="vs-scroll"'))
  })

  it('says right under the scroll box that the table scrolls sideways', () => {
    const after = html.slice(html.indexOf('</table></div>'))
    expect(after).toMatch(/^<\/table><\/div><p class="t-small vs-hint">/)
    expect(textOf(/<p class="t-small vs-hint">([\s\S]*?)<\/p>/.exec(html)?.[1] ?? '')).toBe(c.scroll)
  })

  it('names the table by what it compares, and says where its text comes from in a note under the name', () => {
    expect(c.caption).not.toMatch(/README|2026|Desember/)
    expect(c.caption).toMatch(/Cuwan/)
    expect(c.from).toMatch(lang === 'en' ? /README or docs, as of 2026-12-27/ : /README atau dokumentasi .* 27 Desember 2026/)
    expect(textOf(/<p class="t-small vs-from">([\s\S]*?)<\/p>/.exec(html)?.[1] ?? '')).toBe(c.from)
  })

  it('shows the art of the compare scene in the hero, named in its language', () => {
    const hero = /<section class="page-hero"[\s\S]*?<\/section>/.exec(html)?.[0] ?? ''
    expect(hero).toContain('data-part="others"')
    expect(hero).toMatch(lang === 'en' ? /aria-label="Your computer with Cuwan/ : /aria-label="Komputer Anda dengan Cuwan/)
  })
})

describe('the language switch', () => {
  it('is a plain anchor to the same page in the other language, so the click is a full page load', () => {
    // The two languages are two root layouts, each with its own <html lang>; next/link would keep the old one.
    // Meridian's SiteHeaderTools draws the language as a plain <a>, never with linkComponent.
    const chrome = readFileSync('src/components/SiteChrome.tsx', 'utf8')
    expect(chrome).toMatch(/language: \{ code: other, href: `\$\{PATHS\[other\]\}\$\{page\}`/)
    for (const lang of LOCALES) {
      const a = anchorsOf(headerOf(render(HOME[lang]))).find((x) => /ef-header-tools__language/.test(x.attrs))
      expect(a?.href).toBe(PATHS[copy[lang].switchLang.lang])
    }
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

  it("offers light and dark only and reads Meridian's theme contract: the stored choice, the shared cookie, the device", () => {
    expect(script).toContain("var KEY = 'efolusi-theme'")
    expect(script).toContain("var COOKIE = 'efolusi_theme'")
    expect(script).toContain("matchMedia('(prefers-color-scheme: dark)')")
    expect(script).toMatch(/localStorage\.getItem/)
    // It stores nothing: Meridian's theme button writes the choice when a reader presses it.
    expect(script).not.toMatch(/localStorage\.setItem|document\.cookie\s*=/)
    expect(script).not.toMatch(/system|auto/)
    // Storage can throw (private window, blocked site data): every use is inside a try.
    expect(script.match(/localStorage/g)?.length).toBe(script.match(/try\s*\{\s*(?:return\s+)?localStorage/g)?.length)
  })

  it('only sets data-theme and the two motion classes', () => {
    expect(script).not.toMatch(/data-mode|aria-label|setAttribute\('title'|data-tip|addEventListener/)
    expect(script).not.toMatch(/\.hidden\s*=/)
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
    const pages = new Map<string, Set<string>>(LOCALES.flatMap((l) => ALL(l).map(([path, page]) => [`${PATHS[l]}${path}`, idsOf(page)] as const)))
    const html = htmlOf(lang, kind)
    const own = idsOf(html)
    // The base text names its own security mailbox (legal-base-en.js, SECURITY_EMAIL); the footer names the
    // repository's files, efolusi.com and komando.
    const outside = (href: string) =>
      [REPO_URL, RELEASE_URL, ISSUE_URL, 'https://github.com/efolusi/cuwan', `mailto:${CONTACT_EMAIL}`, SECURITY_MAILTO, 'https://efolusi.com', 'https://komando.efolusi.com'].includes(href) ||
      href.startsWith(`${REPO_URL}/blob/main/`)
    const anchors = anchorsOf(html)
    // The contents list alone links every section; the header and the footer have more than six links.
    expect(anchors.length).toBeGreaterThan(SECTION_IDS[kind].before.length + SECTION_IDS[kind].after.length + 6)
    for (const { href } of anchors) {
      const [pathPart, hash] = href.split('#')
      const ok =
        (href.startsWith('#') && own.has(href.slice(1))) ||
        (pages.has(pathPart) && (!hash || pages.get(pathPart)!.has(hash))) ||
        outside(href)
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
    expect(meta.alternates?.languages).toEqual({ en: '/en', id: '/id', 'x-default': '/' })
    expect(meta.description).toBe(copy[lang].meta.description)
  })
})

describe('the Cuwan mark', () => {
  // Plan "Product logo colours" (2026-12-23): the boxed form in the header, the tab icon and the share picture,
  // the plain form in the footer and inside text; soft green.
  const html = render(HOME.en)
  const header = headerOf(html)
  const footer = /<footer[^>]*>([\s\S]*?)<\/footer>/.exec(html)?.[1] ?? ''

  it('stands in its box in the header and without it in the footer', () => {
    expect(header).toMatch(/<svg class="mark-boxed"[^>]*><rect width="64" height="64" rx="15.36"><\/rect><path d="[^"]+" transform="translate\(9\.6 9\.6\) scale\(0\.7\)"/)
    expect(footer).toContain('<svg class="mark-plain"')
    expect(footer).not.toContain('mark-boxed')
  })

  it('uses the official tab icons of efolusi/efolusi brand/logos at 2c55a3e, byte for byte', () => {
    const sha = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex')
    expect(sha('src/app/icon.svg')).toBe('f1abb90ac96afdb0395b54980c4c8db2ea34c320409a801ee899d5217a1f945f') // favicons/cuwan/icon.svg
    expect(sha('src/app/favicon.ico')).toBe('5ba0f0ac832b4d4acbb7808f6ba662b163c764bab86654a49fa6975804d0145e') // favicons/cuwan/favicon.ico
    expect(sha('src/app/apple-icon.png')).toBe('ebd58c3a11c48968bb1c08dca6e6d93042ba6516cbfd184a29d2625fe9bd7fff') // favicons/cuwan/apple-touch-icon.png
    expect(sha('public/icon-192.png')).toBe('d8d6c6fa8cfec50ac366cab3ff1bbbf4ea7f10ba4e367a5d24a43a9b0aa0a50e') // favicons/cuwan/icon-192.png
    expect(sha('public/icon-512.png')).toBe('6cd9bd607e6089851cca20c293dc980c5d665834b7f939d37d509516c0c588d7') // favicons/cuwan/icon-512.png
    expect(sha('public/apple-touch-icon.png')).toBe('ebd58c3a11c48968bb1c08dca6e6d93042ba6516cbfd184a29d2625fe9bd7fff') // the default path browsers ask for, same file
    expect(sha('public/icon-maskable-512.png')).toBe('617dc4123208c21183fbf50414fa915f502c1dcbfa5d608fad04d9cfcafceb2c') // favicons/cuwan/icon-maskable-512.png
  })

  it('lists the 192, 512 and maskable icons in the web manifest, each a file of the site, with the version of the set', () => {
    const icons = manifest().icons ?? []
    expect(icons).toEqual([
      { src: '/icon-192.png?v=2026-12-24', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png?v=2026-12-24', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-512.png?v=2026-12-24', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ])
    for (const icon of icons) expect(existsSync(`public${icon.src.split('?')[0]}`), icon.src).toBe(true)
    expect(manifest()).toMatchObject({ name: 'Cuwan', start_url: '/', theme_color: '#FCFBF9' })
  })

  it('draws the header and footer marks in the colours and box of brand/logos/forms.json at 2c55a3e', () => {
    // forms.json: radius 0.24, scale 0.7; cuwan mark #2D753D / #8FCB9A, box #CFE6D2 + #1F5A2D / #A9D6B2 + #173D20.
    expect(LOGO).toEqual({
      mark: { light: '#2D753D', dark: '#8FCB9A' },
      box: { light: '#CFE6D2', dark: '#A9D6B2' },
      ink: { light: '#1F5A2D', dark: '#173D20' },
    })
    expect(BOX).toEqual({ radius: 64 * 0.24, inset: (64 * 0.3) / 2, scale: 0.7 })
  })

  it('takes its colours from the stylesheet, which switches them with the theme', () => {
    const css = readFileSync('src/app/globals.css', 'utf8')
    expect(css).toContain('--logo-mark:#2D753D;--logo-box:#CFE6D2;--logo-ink:#1F5A2D;')
    expect(css.match(/--logo-mark:#8FCB9A;--logo-box:#A9D6B2;--logo-ink:#173D20;/g)).toHaveLength(2)
  })
})

// The killer features of the command line each appear on their page, in both languages (issue #96).
const PROVENANCE = 'gh attestation verify cuwan_linux_amd64.tar.gz --repo sgnd/cuwan'
describe.each(LOCALES)('the killer features of the command line (%s)', (lang: Locale) => {
  const t = copy[lang]
  const home = textOf(render(HOME[lang]))
  it('shows take-profit and stop-loss with real values in the start question, and names them where the home page says what a bot does', () => {
    expect(home).toContain(`take-profit: ${DEMO_BOT.takeProfit} (flatten and stop)`)
    expect(home).toContain(`stop-loss: ${DEMO_BOT.stopLoss} (flatten and stop)`)
    expect(home).not.toMatch(/(?:take-profit|stop-loss): none/)
    const edge = t.home.grid.points[2].body
    expect(edge).toContain('`--take-profit`')
    expect(edge).toContain('`--stop-loss`')
    const grid = textOf(/<section class="sec" id="grid"[\s\S]*?<\/section>/.exec(render(HOME[lang]))?.[0] ?? '')
    for (const flag of ['--take-profit', '--stop-loss']) expect(grid).toContain(flag)
    // It says plainly that the prices are not orders and do not cap a loss.
    expect(edge).toMatch(lang === 'en' ? /do not cap a loss/ : /tidak membatasi kerugian/)
  })
  it('says an order can be sized in the quote currency where order size is described', () => {
    expect(t.home.grid.lede).toContain('`--order-size`')
    expect(t.home.grid.lede).toContain('`--quote-amount`')
    expect(t.home.grid.lede).toMatch(lang === 'en' ? /quote currency/ : /mata uang kuotasi/)
    expect(home).toContain('--quote-amount')
  })
  it('names the commands that read the exchange on the home page', () => {
    for (const c of ['cuwan orders', 'cuwan positions', 'cuwan balance']) expect(home).toContain(c)
  })
  it('says beside the signed checksums that each release carries build provenance, with the command to check it', () => {
    const files = t.download.files.lede
    expect(files).toContain('checksum')
    expect(files).toContain('build provenance')
    expect(files).toContain(`\`${PROVENANCE}\``)
    expect(textOf(render(PAGES[lang].download))).toContain(PROVENANCE)
  })
})

// The same features, read from the command line's source at the tag the page names, where CI checks it out.
const cliDir = process.env.CUWAN_CLI_DIR
const haveCli = Boolean(cliDir && existsSync(join(cliDir, 'internal/cli/bot.go')))
const cli = (file: string) => readFileSync(join(cliDir ?? '', file), 'utf8')
describe('the killer features match the command line source', () => {
  it.skipIf(!haveCli)('takes each flag the page names, and prints the take-profit and stop-loss line the window shows', () => {
    const bot = cli('internal/cli/bot.go')
    for (const flag of ['take-profit', 'stop-loss', 'quote-amount', 'order-size']) expect(bot, flag).toContain(`"${flag}"`)
    expect(bot).toContain('(--order-size N | --quote-amount N)')
    expect(bot).toContain('[--take-profit PRICE] [--stop-loss PRICE]')
    expect(cli('internal/cli/guide.go')).toContain('--quote-amount (quote asset)')
    const q = cli('internal/cli/question.go')
    expect(q).toContain('tp = fmt.Sprintf("%g (flatten and stop)", t.TakeProfit)')
    expect(q).toContain('sl = fmt.Sprintf("%g (flatten and stop)", t.StopLoss)')
    expect(DEMO_BOT.stopLoss).toBeLessThan(DEMO_BOT.takeProfit)
  })
  it.skipIf(!haveCli)('quotes the playbook of `cuwan guide` on what an agent may stop, word for word', () => {
    // The page lets the lines wrap to the box, so the line breaks of the source do not count.
    const guide = cli('internal/cli/guide.go').replace(/\s+/g, ' ')
    for (const lang of LOCALES) {
      const quote = /7\. cuwan run start NAME[\s\S]*?question yourself\./.exec(textOf(render(HOME[lang])))?.[0] ?? ''
      expect(quote, lang).toContain('run stop --flatten')
      expect(guide, lang).toContain(quote)
    }
  })

  it.skipIf(!haveCli)('has the commands that read the exchange', () => {
    expect(cli('internal/cli/cli.go')).toContain('"orders": cmdOrders, "positions": cmdPositions, "balance": cmdBalance')
  })
  it.skipIf(!haveCli)('checks build provenance with the command of SECURITY.md', () => {
    const security = cli('SECURITY.md')
    expect(security).toContain('The workflow also stores build\nprovenance for every archive.')
    expect(security).toContain(PROVENANCE)
  })
})

// What happens to live orders when a run ends, the testnet-first path and the key step, per language.
const RUN_END = {
  en: {
    cancel: "Ctrl-C, a closed terminal or SIGTERM ends the run: Cuwan cancels the bot's orders first, marks it halted and leaves the position open.",
    crash: "A crash inside the bot's loop does the same.",
    unwatched: '`kill -9` or a power cut ends it with no cancel: the orders stay on the exchange and nothing is watching them.',
    oldCrash: /A crash, `kill -9`|After a crash/,
  },
  id: {
    cancel: 'Ctrl-C, terminal yang ditutup, atau SIGTERM mengakhiri jalannya bot: Cuwan membatalkan order bot lebih dulu, menandainya terhenti, dan membiarkan posisi tetap terbuka.',
    crash: 'Crash di dalam loop bot juga begitu.',
    unwatched: '`kill -9` atau mati listrik mengakhirinya tanpa pembatalan: order tetap ada di bursa dan tidak ada yang mengawasinya.',
    oldCrash: /Crash, `kill -9`|Setelah crash/,
  },
} as const
describe.each(LOCALES)('money truths (%s)', (lang: Locale) => {
  const t = copy[lang]
  it('says the same thing about a run that ends in the home FAQ and on the risk page', () => {
    const faq = leaves(t.home).map(([, v]) => v).filter((v) => v.includes('SIGTERM'))
    const risk = t.riskPage.sections.map((s) => s.body).filter((v) => v.includes('SIGTERM'))
    expect(faq).toHaveLength(1)
    expect(risk).toHaveLength(1)
    for (const body of [faq[0], risk[0]]) {
      expect(body).toContain(RUN_END[lang].cancel)
      expect(body).toContain(RUN_END[lang].unwatched)
      // Since v1.0.2 a crash inside the loop cancels first (runLoop's recover, internal/cli/run.go).
      expect(body).toContain(RUN_END[lang].crash)
      expect(body).not.toMatch(RUN_END[lang].oldCrash)
    }
    // The old claim that a closed terminal leaves the orders unwatched is gone.
    expect(risk[0]).not.toMatch(lang === 'en' ? /If you close the terminal/ : /Jika terminal ditutup/)
  })
  it('adds the testnet exchange before the live one on the docs page', () => {
    const text = textOf(render(PAGES[lang].docs))
    expect(text).toContain('--testnet')
    expect(text.indexOf('--testnet')).toBeLessThan(text.indexOf('--live'))
    expect(text.indexOf(t.docs.key.title)).toBeLessThan(text.indexOf('--testnet'))
  })
  it('names the withdrawal permission as off in the key step', () => {
    const allowed = t.docs.key.steps[1].body
    expect(allowed).toMatch(lang === 'en' ? /Leave withdrawals off/ : /izin penarikan \(withdrawal\) mati/)
    expect(textOf(render(PAGES[lang].docs))).toContain(textOf(allowed).slice(0, 40))
  })
})
describe('the money truths match the command line source', () => {
  it.skipIf(!haveCli)('cancels on SIGINT, SIGTERM and SIGHUP, refuses a key that can withdraw, and takes --testnet and --live', () => {
    const run = cli('internal/cli/run.go')
    expect(run).toContain('signal.Notify(c, syscall.SIGINT, syscall.SIGTERM, syscall.SIGHUP)')
    expect(run).toContain('const maxStepErrors = 6')
    expect(run).toContain('errors.New("refusing: the key can withdraw or transfer funds")')
    expect(cli('internal/cli/exchange.go')).toContain('[]string{"testnet", "live"}')
    const binance = cli('internal/exchangex/binance/binance.go')
    for (const host of ['https://testnet.binance.vision', 'https://testnet.binancefuture.com']) {
      expect(binance, host).toContain(`"${host}"`)
      for (const lang of LOCALES) expect(copy[lang].docs.key.steps[0].body).toContain(host)
    }
    expect(binance).toContain('raw.EnableWithdrawals || raw.EnableInternalTransf || raw.PermitsUniversalTran')
  })
})

// The newcomer walk of the site (2026-12-29) and of the command line (2026-12-30): what a first reader needs, per language.
const NEWCOMER = {
  en: {
    count: 'prints how many orders the grid would place around the price now',
    json: 'prints each order as JSON',
    oldDry: /counts the orders of the grid|lists each one|see the orders of its grid/,
    did: 'How do I see what a bot did?',
    fees: /fees/,
    states: ['running', 'halted', 'stopped'],
    oldDoctor: /the store|the folder, the key store|first write/,
    oldVoice: null,
    oldPick: 'You want to test before you spend.',
  },
  id: {
    count: 'mencetak jumlah order yang ditempatkan grid di sekitar harga saat ini',
    json: 'setiap order dicetak sebagai JSON',
    oldDry: /menghitung order grid|setiap order tercantum|lihat order grid-nya/,
    did: 'Bagaimana melihat apa yang dilakukan bot?',
    fees: /biaya/,
    states: ['running', 'halted', 'stopped'],
    oldDoctor: /penyimpanan kunci, dan jam|first write/,
    // The impersonal voice the risk page mixed with "Anda" (bahasa-indonesia skill, voice.md).
    oldVoice: /pengguna|komputer sendiri|kunci yang diberikan|grid yang ditentukan|angka yang dimasukkan|terminal sendiri/,
    oldPick: 'Anda ingin menguji dulu sebelum memakai uang.',
  },
} as const

describe.each(LOCALES)('what a newcomer needs (%s)', (lang: Locale) => {
  const t = copy[lang]
  const n = NEWCOMER[lang]
  const home = textOf(render(HOME[lang]))
  const docs = render(PAGES[lang].docs)
  const download = render(PAGES[lang].download)
  const compare = textOf(render(PAGES[lang].compare))

  it('describes the dry run one way on every page: a count for a person, each order as JSON for an agent', () => {
    // dryRun (internal/cli/run.go): "dry run NAME: N orders around PRICE, nothing sent"; the JSON form carries the orders.
    const dry = [t.home.grid.points[1].body, t.riskPage.sections[10].body]
    for (const body of dry) {
      expect(body).toContain(n.count)
      expect(body).toContain(n.json)
    }
    expect(t.home.close.lede).not.toMatch(n.oldDry)
    for (const [, text] of leaves(t)) expect(text).not.toMatch(n.oldDry)
  })

  it('shows the exit modes in the spot stop card as code, with no backtick left', () => {
    const card = render(HOME[lang]).split(`<h3 class="t-h4">${t.home.guards.spot.title}</h3>`)[1]?.split('</div>')[0] ?? ''
    for (const word of ['--on-exit', 'stop', 'trail']) expect(card).toMatch(new RegExp(`<code[^>]*><span[^>]*>${word}</span></code>`))
    expect(card).not.toContain('`')
  })

  it('answers what a bot did, with the commands that show it and the fees it does not count', () => {
    const item = t.home.faq.items.find((i) => i.title === n.did)
    expect(item).toBeDefined()
    expect(item!.body).toContain('`cuwan run status btc-grid`')
    expect(item!.body).toContain('`cuwan audit`')
    expect(item!.body).toMatch(n.fees)
    expect(home).toContain(n.did)
  })

  it('names the three states of a bot and the step from halted to a new run, in the FAQ and on the risk page', () => {
    const faq = t.home.faq.items.find((i) => i.body.includes('SIGTERM'))!.body
    const risk = t.riskPage.sections[5].body
    for (const body of [faq, risk]) {
      for (const state of n.states) expect(body).toContain(state)
      expect(body).toContain('`cuwan run status btc-grid`')
      expect(body).toContain('`cuwan run stop btc-grid`')
    }
  })

  it('shows the price line of the question as the program prints it, with one placeholder in both languages', () => {
    expect(t.home.approve.window.price).toBe('PRICE')
    expect(t.home.approve.foot).toContain('PRICE')
    expect(home).not.toMatch(/about harga/)
  })

  it('links every file of the command line it names to that file at the release tag', () => {
    for (const html of [render(HOME[lang]), download]) {
      const files = anchorsOf(html).filter((a) => a.href.startsWith(`${REPO_URL}/blob/v${RELEASE_VERSION}/`))
      for (const path of ['internal/cli/run.go', 'internal/live/engine.go', 'internal/cli/question.go', 'internal/cli/window.go', 'docs/design/guard.md', 'SECURITY.md']) {
        if (!textOf(html).includes(path)) continue
        expect(files.map((a) => a.href), path).toContain(repoFile(path))
      }
    }
    // A home or project folder in code is not a repository file.
    expect(download).not.toContain(`href="${repoFile('.claude/skills/cuwan/SKILL.md')}"`)
    expect(repoFile('SECURITY.md')).toBe(`https://github.com/sgnd/cuwan/blob/v${RELEASE_VERSION}/SECURITY.md`)
  })

  it('gives the reason for the "none given" rows of the preventive close', () => {
    // docs/design/guard.md: estimate E × (1 - 1/(2L)) long, E × (1 + 1/(2L)) short; gap max(5% of the distance, 0.2% of E).
    const note = t.home.guards.table.note
    expect(note).toContain('1 - 1/(2 × leverage)')
    expect(note).toContain('1 + 1/(2 × leverage)')
    expect(note).toContain(lang === 'en' ? '97.5 and 105' : '97,5 dan 105')
    expect(note).toContain(lang === 'en' ? '0.002 × the entry' : '0,002 × harga masuk')
    expect(note).toContain(lang === 'en' ? '97.7 and 104.75' : '97,7 dan 104,75')
  })

  it('pins the docs links to the release the site shows', () => {
    // The page's own links; the footer is shared by every page and is not the docs.
    const links = anchorsOf(/<main[^>]*>([\s\S]*?)<\/main>/.exec(docs)?.[1] ?? '').map((a) => a.href)
    expect(links).toContain(repoFile('README.md'))
    expect(links).toContain(repoFile('SECURITY.md'))
    expect(links).toContain(repoFile('skills/cuwan/SKILL.md'))
    expect(links.filter((href) => href.startsWith(`${REPO_URL}/blob/main/`))).toEqual([])
  })

  it('shows the state and the stop of a bot, a spot bot and a Hyperliquid exchange in the docs, with the values of --venue and --market', () => {
    const text = textOf(docs)
    expect(text).toContain('cuwan run status btc-grid')
    expect(text).toContain('cuwan run stop btc-grid')
    expect(text).toContain('--flatten')
    const spotAdd = /cuwan exchange add binance-spot --venue binance --market spot --secret binance-spot --testnet/
    expect(text).toMatch(spotAdd)
    const spotBot = /cuwan bot add btc-spot [^$]*/.exec(text)?.[0] ?? ''
    expect(spotBot).toContain('--exchange binance-spot')
    expect(spotBot).not.toContain('--leverage')
    expect(text).toContain('cuwan exchange add hl-test --venue hyperliquid --secret hl-test --testnet')
    for (const word of ['`binance`', '`hyperliquid`', '`spot`', '`usdm`', '`perp`']) expect(t.docs.more.lede).toContain(word)
    expect(t.docs.more.lede).toContain('ADDRESS:PRIVATE_KEY')
  })

  it('says what doctor checks with one word for the folder', () => {
    expect(t.download.after.lede).toContain('`~/.cuwan`')
    expect(t.download.after.lede).toContain('`cuwan secret set`')
    expect(t.download.after.lede).not.toMatch(n.oldDoctor)
  })

  it('names the install variables, the step after the install, every skill file to remove, and links each release file', () => {
    const text = textOf(download)
    for (const word of ['CUWAN_INSTALL_DIR=', 'CUWAN_VERSION=v', 'cuwan version', 'export PATH=']) expect(text).toContain(word)
    for (const file of ['~/.claude/skills/cuwan/SKILL.md', '~/.agents/skills/cuwan/SKILL.md', '.claude/skills/cuwan/SKILL.md', '.agents/skills/cuwan/SKILL.md'])
      expect(t.download.after.update.body).toContain(`\`${file}\``)
    expect(t.download.after.update.body).toContain('`--project`')
    const links = anchorsOf(download).map((a) => a.href)
    for (const file of RELEASE_FILES) expect(links).toContain(releaseFile(file))
    expect(releaseFile('checksums.txt')).toBe(`https://github.com/sgnd/cuwan/releases/download/v${RELEASE_VERSION}/checksums.txt`)
  })

  it('agrees with the home page on what Cuwan can test, and says the table scrolls', () => {
    expect(compare).not.toContain(n.oldPick)
    const pick = COMPARE[lang].other.items[1].body
    expect(pick).toMatch(lang === 'en' ? /dry run/ : /simulasi/)
    expect(pick).toMatch(/testnet/)
    expect(compare).toContain(COMPARE[lang].scroll)
  })

  it('keeps one voice on the Indonesian risk page', () => {
    if (n.oldVoice === null) return
    const risk = t.riskPage.sections.map((s) => `${s.title} ${s.body}`).join('\n')
    expect(risk).not.toMatch(n.oldVoice)
    expect(t.riskPage.sections[9].title).toBe(t.riskCards[2].title)
  })
})

describe('the newcomer fixes match the command line source', () => {
  it.skipIf(!haveCli)('cancels on a crash inside the loop, names the install variables, the skill folders, the markets and the states', () => {
    const run = cli('internal/cli/run.go')
    expect(run).toContain('code = halt(e, bot, drv, rt, fmt.Sprintf("the loop stopped on a panic: %v", r))')
    expect(run).toContain('rt.Status = "halted"')
    expect(run).toContain('rt.Status = "stopped"')
    expect(run).toContain('only a running bot resumes; run `cuwan run stop %s` first')
    expect(run).toContain('fmt.Sprintf("dry run %s: %d orders around %g, nothing sent"')
    expect(run).toContain('fmt.Sprintf("%s status=%s orders=%d net=%g"')
    const install = cli('install.sh')
    expect(install).toContain('if [ -n "${CUWAN_INSTALL_DIR:-}" ]; then')
    expect(install).toContain('if [ -n "${CUWAN_VERSION:-}" ]; then')
    expect(install).toContain('echo "  export PATH=\\"$dir:\\$PATH\\""')
    expect(cli('internal/cli/guide_install.go')).toContain('var skillDirs = []string{".claude/skills", ".agents/skills"}')
    const exchange = cli('internal/cli/exchange.go')
    expect(exchange).toContain('"binance":     {exchangex.MarketSpot, exchangex.MarketUSDM},')
    expect(exchange).toContain('"hyperliquid": {exchangex.MarketPerp},')
    expect(cli('internal/cli/bot.go')).toContain('errors.New("--leverage is for futures; this exchange is spot")')
    expect(cli('internal/cli/guide.go')).toContain('"store": "missing (made on the first write)"')
    expect(cli('internal/cli/question.go')).toContain('now := fmt.Sprintf("price now: about %g", price)')
  })
  it.skipIf(!haveCli)('links only files that the command line has', () => {
    for (const lang of LOCALES) {
      for (const [, html] of ALL(lang)) {
        for (const { href } of anchorsOf(html)) {
          if (!href.startsWith(`${REPO_URL}/blob/v${RELEASE_VERSION}/`)) continue
          const path = href.slice(`${REPO_URL}/blob/v${RELEASE_VERSION}/`.length)
          expect(existsSync(join(cliDir ?? '', path)), path).toBe(true)
        }
      }
    }
  })
})

describe.each(LOCALES)('what a newcomer finds on the docs and around them (%s)', (lang: Locale) => {
  const t = copy[lang]
  const docs = render(PAGES[lang].docs)
  const commands = COMMAND_GROUPS.flatMap(([, , list]) => list.map(([name, line]) => ({ name, line })))

  it('lists each of the 24 commands with its flags and one line on what it does', () => {
    expect(commands).toHaveLength(24)
    for (const { name, line } of commands) {
      expect(line, name).toContain(`cuwan ${name}`)
      expect(t.docs.commands.about[name], name).toBeTruthy()
      expect(docs).toContain(`<dt><code>${line.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/</g, '&lt;')}</code></dt>`)
    }
    expect(Object.keys(t.docs.commands.about).sort()).toEqual(commands.map((c) => c.name).sort())
    expect(commands.find((c) => c.name === 'bot add')!.line).toMatch(/--order-size N \| --quote-amount N.*--stop-loss PRICE/)
    expect(commands.find((c) => c.name === 'run stop')!.line).toContain('[--flatten]')
  })

  it.skipIf(!haveCli)('takes each usage line from the usage map of the command line, v1.1.0', () => {
    const source = cli('internal/cli/cli.go') + cli('internal/cli/bot.go') + cli('internal/cli/guide_install.go')
    for (const { name, line } of commands) {
      if (name === 'bot add' || name === 'bot edit') {
        expect(source).toContain(line.replace(`cuwan ${name}`, 'cuwan bot add'))
      } else {
        expect(source, name).toContain(line)
      }
    }
  })

  it('says in one sentence that v1.1.0 shows no earnings or fees, and that the exchange trade history does', () => {
    expect(textOf(docs)).toContain(t.docs.results)
    expect(t.docs.results).toContain('v1.1.0')
    expect(t.docs.results).toMatch(lang === 'en' ? /trade history on the exchange/ : /riwayat transaksi di bursa/)
    expect(t.docs.results).not.toMatch(/\b20\d\d\b|soon|segera|v1\.2/i)
  })

  it('writes the comments of the command blocks in the language of the page, one per line', () => {
    expect(t.docs.first.notes).toHaveLength(11)
    expect(t.docs.more.notes).toHaveLength(6)
    const comments = [...docs.matchAll(/<span class="c">([\s\S]*?)<\/span>/g)].map((m) => textOf(m[1]))
    expect(comments).toEqual([...t.docs.first.notes, ...t.docs.more.notes].filter(Boolean).map((n) => textOf(n)))
    if (lang === 'id') {
      expect(t.docs.first.bar).not.toBe(copy.en.docs.first.bar)
      for (const [i, note] of t.docs.first.notes.entries()) if (note) expect(note).not.toBe(copy.en.docs.first.notes[i])
    }
  })

  it('gives a place for help: the contact address, labelled, and Open an issue on GitHub', () => {
    for (const html of [docs, render(HOME[lang])]) {
      const footer = /<footer[\s\S]*<\/footer>/.exec(html)?.[0] ?? ''
      const mail = anchorsOf(footer).find((a) => a.href === `mailto:${CONTACT_EMAIL}`)
      expect(mail?.text).toBe(`${t.help.mail}: ${CONTACT_EMAIL}`)
      expect(anchorsOf(footer).find((a) => a.href === ISSUE_URL)?.text).toMatch(new RegExp(`^${t.help.issue}`))
    }
    const help = /<section[^>]*aria-labelledby="help-h"[\s\S]*?<\/section>/.exec(docs)?.[0] ?? ''
    expect(textOf(help)).toContain(t.help.title)
    expect(anchorsOf(help).map((a) => a.href)).toEqual([`mailto:${CONTACT_EMAIL}`, ISSUE_URL])
  })

  it('has no card that leads to a page which only says Coming soon again', () => {
    const home = render(HOME[lang])
    const paid = /<div class="paid">([\s\S]*?)<\/section>/.exec(home)?.[1] ?? ''
    expect(paid.match(/class="card"/g)).toHaveLength(3)
    expect(anchorsOf(paid)).toHaveLength(0)
    for (const card of paid.split('class="card"').slice(1)) expect(card).toContain('badge-soon')
    for (const html of ALL(lang).map(([, page]) => page)) {
      for (const a of anchorsOf(html)) {
        if (a.attrs.includes('class="card')) expect(a.attrs + a.text).not.toContain('badge-soon')
      }
    }
  })

  it('says on an Indonesian page when a link leads to English, and never on an English page', () => {
    const marked = ALL(lang).flatMap(([, page]) => anchorsOf(page).filter((a) => a.text.includes('(bahasa Inggris)')))
    if (lang === 'en') {
      expect(t.inEnglish).toBe('')
      expect(marked).toHaveLength(0)
      return
    }
    expect(t.inEnglish).toBe('bahasa Inggris')
    // Every link to the repository's pages (README, SECURITY.md, the skill, the release, an issue) says so. The
    // legal text is not changed here, so the terms and the privacy notice are left out.
    const github = ALL(lang).filter(([path]) => path !== '/privacy' && path !== '/terms').flatMap(([, page]) =>
      // The header's GitHub button is Meridian's icon tool: its name says GitHub, and it leads to the code.
      anchorsOf(page.replace(/<header[\s\S]*?<\/header>/, '')).filter((a) => a.href.startsWith(REPO_URL) && !a.href.includes('/releases/download/') && !Object.values(SOURCES).includes(a.href) && a.text && !/\.(go|md)$/.test(a.text)),
    )
    expect(github.length).toBeGreaterThan(5)
    for (const a of github) {
      if (a.href === REPO_URL && a.attrs.includes('btn-m')) continue // the star button is an action, not a page to read
      expect(a.text, a.href).toContain('(bahasa Inggris)')
    }
    expect(COMPARE.id.from).toMatch(/berbahasa Inggris/)
  })

  it('shows no invented proof of use: no user counts, ratings, testimonials, stars or results', () => {
    const proof = lang === 'en'
      ? /\b(\d[\d,.]*\+?\s*(users|traders|downloads|installs|bots running|stars)|trusted by|used by|loved by|testimonial|rating|reviews?\b|customers|join (the )?\d|thousands of|millions of|returns? of|profit of|earned \d|\+\d+(\.\d+)?%)/i
      : /\b(\d[\d.,]*\+?\s*(pengguna|trader|unduhan|bintang)|dipercaya|dipakai oleh|digunakan oleh|testimoni|ulasan|rating|pelanggan|ribuan|jutaan|keuntungan sebesar|untung \d|\+\d+(,\d+)?%)/i
    for (const [path, page] of ALL(lang)) {
      if (path === '/privacy' || path === '/terms') continue // the legal text is not changed here
      expect(textOf(page), path).not.toMatch(proof)
    }
  })
})
