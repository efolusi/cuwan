#!/usr/bin/env node
// The look check of the owner's details (Meridian guidelines/details-the-owner-checks.md), measured in a real
// browser against a running site. It starts its own headless Chrome (--use-mock-keychain --password-store=basic, --hide-scrollbars,
// the real HOME, a --user-data-dir from mktemp that it removes at the end) and drives it over the DevTools protocol
// with the WebSocket Node has built in. No test library.
// The same Chrome runs the automatic accessibility check (axe-core, scripts/axe-check.mjs) on every page.
//
//   node scripts/check-look.mjs <site> [picture folder]
//
// CHROME names another Chrome binary (on Linux the CI job passes the pinned Chrome). LOOK_PAGES (comma list) and LOOK_WIDTHS narrow or widen a run; LOOK_FULL=1 also
// saves a full page picture of each page, width and theme. Every page in both languages, at 390 and 1280 px wide, light and dark (the
// header standard also at 1440 and on the legal pages). Each
// measurement is printed against its rule; any miss, a page that does not answer, or a page where an item it must
// have is missing (the scene links, the plan table, the FAQ) makes the exit code 1. With a picture folder it saves
// the header, home #faq, #grid and #agents, the top of the download page, the pictures and the plan table.
import { spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { inflateSync } from 'node:zlib'
import { AXE_SOURCE, AXE_TAGS, findings, runAxe } from './axe-check.mjs'

const [site, shots] = process.argv.slice(2)
if (!site) {
  console.error('usage: node scripts/check-look.mjs <site> [picture folder]')
  process.exit(2)
}
const ALL_PAGES = ['/en', '/id', '/en/download', '/id/download', '/en/docs', '/id/docs', '/en/pricing', '/id/pricing', '/en/compare', '/id/compare', '/en/risk', '/id/risk']
const PAGES = process.env.LOOK_PAGES ? process.env.LOOK_PAGES.split(',') : ALL_PAGES
const HEADER_PAGES = process.env.LOOK_PAGES ? PAGES : [...PAGES, '/en/privacy', '/id/privacy', '/en/terms', '/id/terms']
const WIDTHS = process.env.LOOK_WIDTHS ? process.env.LOOK_WIDTHS.split(',').map(Number) : [390, 1280]
const THEMES = ['light', 'dark']
const TOL = 1
/** What a page must hold, so a selector that finds nothing fails instead of passing on nothing. */
const MUST = {
  links: { '/en': 2, '/id': 2, '/en/download': 2, '/id/download': 2, '/en/pricing': 1, '/id/pricing': 1 },
  tables: { '/en': 1, '/id': 1, '/en/pricing': 1, '/id/pricing': 1, '/en/compare': 1, '/id/compare': 1 },
  faq: { '/en': 1, '/id': 1 },
}
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms))

for (const path of HEADER_PAGES) {
  const res = await fetch(site + path).catch((e) => ({ ok: false, status: e.cause?.code ?? e.message }))
  if (!res.ok) {
    console.error(`the site does not answer: ${site}${path} gave ${res.status}`)
    process.exit(1)
  }
}

const profile = await mkdtemp(join(tmpdir(), 'check-look-'))
// Chrome refuses to start as root with its sandbox on (a CI container runs as root). Only then is the sandbox
// switched off; GitHub's hosted runner and this Mac run as a normal user and keep it.
const ROOT = process.getuid?.() === 0 ? ['--no-sandbox'] : []
const chrome = spawn(CHROME, [...ROOT, '--headless=new', '--remote-debugging-port=0', '--use-mock-keychain', '--password-store=basic', '--hide-scrollbars', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
// Any early end is a failure; only the normal end below sets the real code.
process.exitCode = 1
let stopping = false
let closing = false
async function stop(code) {
  if (stopping) return
  stopping = true
  // A Chrome killed by a signal has exitCode null but signalCode set, and its 'exit' event has already fired:
  // waiting for it again hung, Node drained its loop and exited 0, so a crash passed CI.
  process.exitCode = code
  if (chrome.exitCode === null && chrome.signalCode === null) {
    chrome.kill()
    await new Promise((ok) => (chrome.exitCode !== null ? ok() : chrome.once('exit', ok)))
  }
  await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
  process.exit(code)
}
// Any failure after Chrome starts still stops it and removes its profile.
const fail = (e) => { process.exitCode = 1; console.error(e); stop(1) }
process.on('unhandledRejection', fail)
process.on('uncaughtException', fail)
const browserUrl = await new Promise((ok, no) => {
  let err = ''
  const timer = setTimeout(() => no(new Error(`Chrome gave no DevTools address in 20 s: ${err.slice(-400)}`)), 20000)
  chrome.stderr.on('data', (d) => { err += d; const m = /DevTools listening on (ws:\/\/[^\s]+)/.exec(err); if (m) { clearTimeout(timer); ok(m[1]) } })
  chrome.on('exit', (code) => { clearTimeout(timer); no(new Error(`Chrome exited (${code}): ${err.slice(-400)}`)) })
})
const port = new URL(browserUrl).port

const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json()
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no })
// After startup nothing else waits on Chrome: a crash would leave a DevTools send pending forever and Node
// would exit on an empty loop. A Chrome exit or a closed DevTools socket is a failure, unless we closed it.
chrome.on('exit', (code, signal) => { if (!stopping) fail(new Error(`Chrome exited during the run (${code ?? signal})`)) })
ws.addEventListener('close', () => { if (!stopping && !closing) fail(new Error('the DevTools connection closed during the run')) })
let seq = 0
const waiting = new Map()
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data)
  if (msg.id && waiting.has(msg.id)) { waiting.get(msg.id)(msg); waiting.delete(msg.id) }
  if (msg.method) for (const f of [...(events.get(msg.method) ?? [])]) f(msg.params)
}
const events = new Map()
/** The next `method` event, or an error after `ms`. */
const once = (method, ms = 15000) => new Promise((ok, no) => {
  const list = events.get(method) ?? []
  events.set(method, list)
  const f = (p) => { clearTimeout(timer); list.splice(list.indexOf(f), 1); ok(p) }
  const timer = setTimeout(() => { list.splice(list.indexOf(f), 1); no(new Error(`no ${method} in ${ms} ms`)) }, ms)
  list.push(f)
})
const send = (method, params = {}) => new Promise((ok, no) => {
  const id = ++seq
  waiting.set(id, (msg) => (msg.error ? no(new Error(`${method}: ${msg.error.message}`)) : ok(msg.result)))
  ws.send(JSON.stringify({ id, method, params }))
})
const evaluate = async (fn, ...args) => {
  const r = await send('Runtime.evaluate', { expression: `(${fn})(...${JSON.stringify(args)})`, returnByValue: true, awaitPromise: true })
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
  return r.result.value
}

await send('Page.enable')
await send('Runtime.enable')
await send('DOM.enable')
await send('CSS.enable')
await send('Accessibility.enable')

const misses = []
const lines = []
const check = (ok, text) => { lines.push(`${ok ? 'ok  ' : 'MISS'} ${text}`); if (!ok) misses.push(text) }

async function open(path, width, theme) {
  await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 2, mobile: width < 600 })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }, { name: 'prefers-reduced-motion', value: 'reduce' }] })
  await send('Page.navigate', { url: site + path })
  for (let i = 0; i < 100; i++) {
    await wait(100)
    if (await evaluate(() => document.readyState === 'complete' && document.fonts.status === 'loaded').catch(() => false)) break
  }
  await wait(200)
}

async function picture(name, selector) {
  if (!shots) return
  const box = await evaluate((s) => { const e = document.querySelector(s); if (!e) return null; if (getComputedStyle(e).position === 'sticky') scrollTo(0, 0); else e.scrollIntoView({ block: 'start' }); const r = e.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height } }, selector)
  if (!box) return
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...box, scale: 1 } })
  const { writeFile, mkdir } = await import('node:fs/promises')
  await mkdir(shots, { recursive: true })
  await writeFile(`${shots}/${name}.png`, Buffer.from(data, 'base64'))
}

// ---------------------------------------------------------------- measurements, run in the page
const M = {
  // rule 7, the header standard (Meridian research 2026-12-26-header-standard.md): what the bar shows, in screen px
  header: () => {
    const shown = (e) => !!e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.getClientRects().length > 0 && !e.closest('[hidden]')
    const probe = document.createElement('i')
    probe.style.cssText = 'position:absolute;border:1px solid var(--border-control)'
    document.body.append(probe)
    const control = getComputedStyle(probe).borderTopColor
    probe.remove()
    // Meridian's SiteHeader: each tool by its class. The theme button holds both faces (icon and name); the one shown is its icon, name and tooltip
    const kind = (e) => (e.matches('.ef-header-tools__language') ? 'lang' : e.matches('[data-slot="theme-toggle"]') ? 'theme' : e.matches('.ef-header-tools__github') ? 'gh' : e.matches('.ef-btn--primary') ? 'dl' : e.matches('.ef-site-header__menu') ? 'menu' : '')
    const pair = (e) => (kind(e) === 'theme' ? [...e.children].find(shown) : null)
    const tipOf = (e) => (pair(e) ?? e).querySelector('.ef-header-tools__tip, .ef-theme-toggle__tip')
    const own = (e) => { const c = e.cloneNode(true); c.querySelectorAll('.ef-header-tools__tip, .ef-theme-toggle__tip, [data-theme-for]:not([data-theme-for="' + (pair(e)?.dataset.themeFor ?? '') + '"])').forEach((x) => x.remove()); return c.textContent.trim() }
    const box = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { cls: kind(e) || e.className, left: r.left, right: r.right, top: r.top, w: r.width, h: r.height, edge: s.borderTopColor, border: parseFloat(s.borderTopWidth), radius: parseFloat(s.borderTopLeftRadius), padL: parseFloat(s.paddingLeft), icon: Math.max(0, ...[...e.querySelectorAll('svg')].filter(shown).map((v) => v.getBoundingClientRect().width)), text: own(e), name: e.getAttribute('aria-label') ?? tipOf(e)?.textContent ?? e.textContent.trim(), tip: tipOf(e)?.textContent ?? null, primary: e.matches('.ef-btn--primary'), href: e.getAttribute('href') } }
    const bar = document.querySelector('.site-header .ef-site-header__inner')
    const navs = [...document.querySelectorAll('.site-header nav')].filter(shown).map((n) => [...n.querySelectorAll('a')].map((a) => { const st = getComputedStyle(a); return { text: a.textContent.trim(), href: a.getAttribute('href'), h: a.getBoundingClientRect().height, w: a.getBoundingClientRect().width, current: a.getAttribute('aria-current'), ground: st.backgroundColor, color: st.color, deco: st.textDecorationLine, under: `${st.borderBottomWidth} ${getComputedStyle(a, '::after').content}`, radius: parseFloat(st.borderTopLeftRadius) } }))
    const menu = document.querySelector('.site-header .ef-site-header__menu')
    const th = document.querySelector('.site-header .ef-site-header__inner [data-slot="theme-toggle"]')
    const panel = document.querySelector('.site-header .ef-site-header__panel')
    const links = shown(panel) ? [...panel.querySelectorAll('nav a')].map((a) => { const st = getComputedStyle(a); return { h: a.getBoundingClientRect().height, icons: a.querySelectorAll('svg').length, ground: st.backgroundColor, divider: `${st.borderBottomWidth} ${st.borderBottomStyle}`, weight: Number(st.fontWeight), current: a.getAttribute('aria-current') } }) : []
    const icon = th && shown(th) ? [...th.children].filter(shown).map((e) => `to-${e.dataset.themeFor === 'light' ? 'dark' : 'light'}`) : []
    const rows = shown(panel) ? [...panel.querySelectorAll('nav a, .ef-site-header__panel-actions > *, [data-slot="header-tools"] > *')].filter(shown).map(box) : []
    const inner = shown(panel) ? panel.clientWidth - parseFloat(getComputedStyle(panel).paddingLeft) - parseFloat(getComputedStyle(panel).paddingRight) : 0
    return {
      barH: bar.getBoundingClientRect().height,
      control,
      navs,
      tools: [...document.querySelectorAll('.site-header .ef-site-header__inner > .ef-header-tools > *')].filter(shown).map(box),
      menu: shown(menu) ? box(menu) : null,
      expanded: menu?.getAttribute('aria-expanded'),
      barParts: [...bar.children].filter(shown).map((e) => e.className.split(' ')[0]),
      rows,
      links,
      icon,
      barGround: getComputedStyle(document.querySelector('.site-header')).backgroundColor,
      sunken: (() => { const i = document.createElement('i'); i.style.cssText = 'position:absolute;background:var(--surface-sunken);color:var(--text-primary);border-radius:var(--radius-md)'; document.body.append(i); const st = getComputedStyle(i); const v = { bg: st.backgroundColor, fg: st.color, radius: parseFloat(st.borderTopLeftRadius) }; i.remove(); return v })(),
      // Meridian puts data-icon on the span that holds each glyph, not on the svg
      menuIcon: menu ? [...menu.querySelectorAll('[data-icon]')].filter(shown).map((e) => e.dataset.icon) : [],
      barTop: bar.getBoundingClientRect().top,
      panelGap: shown(panel) ? (() => { const kids = [...panel.children].filter(shown); const last = kids.at(-1).getBoundingClientRect().bottom; const pr = panel.getBoundingClientRect(); return pr.bottom - last - parseFloat(getComputedStyle(panel).paddingBottom) - parseFloat(getComputedStyle(panel).borderBottomWidth) })() : null,
      inner,
      hiddenControls: [...document.querySelectorAll('.site-header a, .site-header button')].filter((e) => !e.closest('.ef-site-header__panel:not([data-open])')).filter((e) => e.hasAttribute('hidden') || e.closest('[aria-hidden="true"]')).length,
    }
  },
  // rule 7: the header's ground, sampled in the screenshot at five x with the darkest block of main under it
  ground: () => {
    let dark = [...document.querySelectorAll('main *')].find((e) => { const c = getComputedStyle(e).backgroundColor.match(/[\d.]+/g)?.map(Number); return c && (c[3] ?? 1) > 0.9 && c[0] + c[1] + c[2] < 200 && e.getBoundingClientRect().height > 120 })
    const head = document.querySelector('.site-header').getBoundingClientRect().height
    // a page with no dark block of its own gets a test block in black, the hardest ground to hide
    if (!dark) { dark = document.createElement('div'); dark.dataset.lookProbe = ''; dark.style.cssText = 'height:400px;background:#000'; document.querySelector('main').prepend(dark) }
    if (dark) scrollTo({ top: dark.getBoundingClientRect().top + scrollY - head + 20, behavior: 'instant' })
    const probe = document.createElement('i')
    probe.style.cssText = 'position:fixed;inset:0;width:4px;height:4px;background:var(--surface-page)'
    document.body.append(probe)
    const page = getComputedStyle(probe).backgroundColor
    probe.remove()
    return { dark: !!dark, page, y: Math.round(head / 2) }
  },
  // rule 7: what the keyboard reaches first, and the tooltip each tool shows on keyboard focus
  focused: () => { const e = document.activeElement; const face = e.matches('[data-slot="theme-toggle"]') ? [...e.children].find((c) => getComputedStyle(c).display !== 'none') : e; const tip = face.querySelector?.('.ef-header-tools__tip, .ef-theme-toggle__tip'); const k = e.matches('.ef-header-tools__language') ? 'lang' : e.matches('[data-slot="theme-toggle"]') ? 'theme' : e.matches('.ef-header-tools__github') ? 'gh' : ''; return { cls: `${e.className} ${k}`.trim(), text: e.textContent.trim(), tip: tip && getComputedStyle(tip).display !== 'none' && tip.getBoundingClientRect().width > 1 ? `"${tip.textContent}"` : 'none' } },
  // rule 1: each link's dashed ends meet the edges of its parts, as the generator wrote them, in screen px
  links: () => [...document.querySelectorAll('svg.iso path.iso-link')].filter((p) => p.getClientRects().length && getComputedStyle(p.closest('.d,.p') ?? p).display !== 'none').map((p) => {
    p.ownerSVGElement.scrollIntoView({ block: 'center' })
    const svg = p.ownerSVGElement, [s0, s1] = p.dataset.ends.split(' ').map(Number), ctm = p.getScreenCTM()
    const at = (s) => { const q = p.getPointAtLength(Math.max(0, Math.min(p.getTotalLength(), s))); return new DOMPoint(q.x, q.y).matrixTransform(ctm) }
    const under = (pt) => document.elementsFromPoint(pt.x, pt.y).some((e) => e.closest('g.part') && svg.contains(e))
    const scale = ctm.a, step = 1 / scale
    // the first clear screen px after each end, walking out from under the part
    const clearAt = (s, dir) => { let k = 0; while (k < 400 && under(at(s + dir * k * step))) k++; return k }
    const coverAt = (s, dir) => { let k = 0; while (k < 400 && !under(at(s + dir * k * step))) k++; return k }
    const dash = p.getAttribute('stroke-dasharray').split(' ').map(Number), off = Number(p.getAttribute('stroke-dashoffset'))
    const phase = (s) => (((s + off) % (dash[0] + dash[1])) + dash[0] + dash[1]) % (dash[0] + dash[1])
    return { link: `${p.dataset.from}-${p.dataset.to}`, startCover: coverAt(s0, -1), startClear: clearAt(s0, 1), endCover: coverAt(s1, 1), endClear: clearAt(s1, -1), startPhase: Math.min(phase(s0), dash[0] + dash[1] - phase(s0)) * scale, endPhase: Math.abs(phase(s1) - dash[0]) * scale }
  }),
  // rule 2: a control after running text >= 16 px below the text's last line; a chip above a heading >= 12 px
  gaps: () => {
    const out = []
    const lastLine = (e) => { const r = document.createRange(); r.selectNodeContents(e); const rs = [...r.getClientRects()].filter((q) => q.height > 0); return rs.length ? Math.max(...rs.map((q) => q.bottom)) : e.getBoundingClientRect().bottom }
    const shown = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'
    for (const c of document.querySelectorAll('main .actions, main .risk > .btn, main .later-list .badge, main .files .badge')) {
      if (!shown(c)) continue
      const box = c.getBoundingClientRect()
      // the running text: the nearest earlier text block that ends above the control
      let prev = c.previousElementSibling, t = null
      while (prev && !t) { if (shown(prev) && /\S/.test(prev.textContent) && lastLine(prev) <= box.top + 1) t = prev; prev = prev.previousElementSibling }
      if (!t && c.classList.contains('badge')) { const row = c.parentElement; t = [...row.children].find((e) => e !== c && /\S/.test(e.textContent) && lastLine(e) <= box.top + 1) ?? null }
      if (!t) continue
      out.push({ kind: 'after text', min: 16, gap: box.top - lastLine(t), what: `${c.className.trim() || c.tagName} after ${t.tagName.toLowerCase()}.${t.className}` })
    }
    for (const top of document.querySelectorAll('main .card > .top, main .plan-name')) {
      const badge = top.querySelector('.badge'), h = top.nextElementSibling
      if (!badge || !h || !shown(badge)) continue
      const b = badge.getBoundingClientRect(), hb = h.getBoundingClientRect()
      if (hb.top < b.bottom - 1) continue // badge beside the heading, not above it
      out.push({ kind: 'above heading', min: 12, gap: hb.top - b.bottom, what: `badge above ${h.tagName.toLowerCase()}` })
    }
    return out
  },
  // rule 3: every column of every row has its divider at the same y and thickness; a tinted cell's divider
  // contrast is at least the plain divider's contrast on a plain cell
  tables: () => {
    const rgb = (c) => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 } }
    const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
    const ground = (e) => { for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c.a > 0) return c } return rgb(getComputedStyle(document.body).backgroundColor) }
    const out = []
    for (const table of document.querySelectorAll('main table')) {
      if (!table.getClientRects().length) continue
      const rows = [...table.rows], tinted = []
      const plain = []
      const faults = []
      const tintedWhere = new Set()
      rows.forEach((row, ri) => {
        if (ri === rows.length - 1) return
        const cells = [...row.cells].filter((td) => td.getBoundingClientRect().width > 0)
        const edges = cells.map((td) => { const s = getComputedStyle(td); const r = td.getBoundingClientRect(); return { y: r.bottom, w: parseFloat(s.borderBottomWidth), c: s.borderBottomColor, bg: ground(td), top: parseFloat(getComputedStyle(row.nextElementSibling?.cells[0] ?? td).borderTopWidth) } })
        // a divider is this cell's bottom border, or the top border of the cell under it (border-collapse tables)
        const next = rows[ri + 1] ? [...rows[ri + 1].cells].filter((td) => td.getBoundingClientRect().width > 0) : []
        cells.forEach((td, ci) => {
          const own = edges[ci]
          const below = next.find((n) => { const a = n.getBoundingClientRect(), b = td.getBoundingClientRect(); return a.left < b.right - 1 && a.right > b.left + 1 })
          const bs = below ? getComputedStyle(below) : null
          const w = own.w > 0 ? own.w : bs ? parseFloat(bs.borderTopWidth) : 0
          const c = own.w > 0 ? own.c : bs?.borderTopColor
          if (!(w > 0) || !c || rgb(c).a === 0) faults.push(`row ${ri} column ${ci}: no divider`)
          else {
            const k = ratio(rgb(c), own.bg)
            const tint = rgb(getComputedStyle(td).backgroundColor).a > 0 && getComputedStyle(td).backgroundColor !== getComputedStyle(table.closest('.card,.ef-matrix__scroll') ?? table).backgroundColor
            ;(tint ? tinted : plain).push(k)
            if (tint) tintedWhere.add(td.getAttribute('scope') ? `${td.tagName.toLowerCase()}[scope=${td.getAttribute('scope')}]` : td.tagName.toLowerCase())
          }
        })
        const ys = edges.map((e) => Math.round(e.y)), ws = edges.map((e) => e.w)
        if (Math.max(...ys) - Math.min(...ys) > 1) faults.push(`row ${ri}: dividers at y ${[...new Set(ys)].join(',')}`)
        if (new Set(ws).size > 1) faults.push(`row ${ri}: divider widths ${[...new Set(ws)].join(',')}`)
      })
      out.push({ table: table.className || table.getAttribute('aria-label') || 'table', faults, plainMin: plain.length ? Math.min(...plain) : null, tintedMin: tinted.length ? Math.min(...tinted) : null, tintedCells: tinted.length, tintedWhere: [...tintedWhere].join(',') })
    }
    return out
  },
  // rule 4: a tag of a list row stays inside the row's box (also the hover ground)
  tags: () => [...document.querySelectorAll('main li .badge, main .doc-links .badge')].filter((b) => b.getClientRects().length).map((b) => {
    const row = b.closest('li'), r = row.getBoundingClientRect(), q = b.getBoundingClientRect()
    return { text: b.textContent.trim(), out: Math.max(r.left - q.left, q.right - r.right, r.top - q.top, q.bottom - r.bottom) }
  }),
  // rule 5: a code block in a card keeps the card's padding on all four sides
  code: () => [...document.querySelectorAll('main .card .term, main .card .quiet, main .card pre')].filter((e) => e.getClientRects().length && !e.closest('.term,.quiet')?.isSameNode?.(null)).filter((e, i, a) => !a.some((o) => o !== e && o.contains(e))).map((e) => {
    const card = e.closest('.card'), s = getComputedStyle(card), c = card.getBoundingClientRect(), r = e.getBoundingClientRect()
    const pad = { t: parseFloat(s.paddingTop) + parseFloat(s.borderTopWidth), r: parseFloat(s.paddingRight) + parseFloat(s.borderRightWidth), b: parseFloat(s.paddingBottom) + parseFloat(s.borderBottomWidth), l: parseFloat(s.paddingLeft) + parseFloat(s.borderLeftWidth) }
    return { what: e.className, short: Math.max(pad.t - (r.top - c.top), pad.r - (c.right - r.right), pad.b - (c.bottom - r.bottom), pad.l - (r.left - c.left)) }
  }),
  // rule 6: text fields
  fields: () => [...document.querySelectorAll('input:not([type=radio]):not([type=checkbox]):not([type=hidden]), textarea, [role=searchbox]')].length,
  // rule 8: nothing moves sideways for ever
  ticker: () => [...document.querySelectorAll('main *, header *, footer *')].filter((e) => { const s = getComputedStyle(e); return s.animationIterationCount === 'infinite' && /\S/.test(e.textContent) }).length + document.querySelectorAll('marquee,[class*=ticker],[class*=marquee]').length,
  // rule 9: a FAQ's title on the left, its questions under it, sharing the left edge
  faq: () => [...document.querySelectorAll('main .faq')].map((f) => {
    const sec = f.closest('section'), h = sec.querySelector('#faq-h') ?? sec.querySelector('.sec-head h2'), hb = h.getBoundingClientRect(), fb = f.getBoundingClientRect()
    return { left: Math.abs(hb.left - fb.left), below: fb.top - hb.bottom, align: getComputedStyle(h).textAlign }
  }),
  // rule 10: a group of cards whose last row holds one card: that card is as wide as a sibling
  groups: () => [...document.querySelectorAll('main .lanes, main .ways, main .paid, main .docs-groups, main .guard-grid, main .venues, main .plans, main .exits, main .risk-sum, main .cmd-groups')].filter((g) => g.getClientRects().length).map((g) => {
    const cards = [...g.children].filter((e) => e.classList.contains('card') && !e.classList.contains('tbl-card'))
    const ws = cards.map((c) => Math.round(c.getBoundingClientRect().width))
    return { group: g.className, widths: ws, table: !!g.querySelector('.tbl-card') }
  }),
}

// ---------------------------------------------------------------- rule 7, the header standard
/** The pixels of a PNG from Chrome (8 bit, RGB or RGBA, not interlaced): at(x, y) gives [r, g, b]. */
function png(buf) {
  const width = buf.readUInt32BE(16), height = buf.readUInt32BE(20), ch = buf[25] === 6 ? 4 : 3
  const idat = []
  for (let o = 8; o < buf.length; ) { const n = buf.readUInt32BE(o), type = buf.toString('ascii', o + 4, o + 8); if (type === 'IDAT') idat.push(buf.subarray(o + 8, o + 8 + n)); o += n + 12 }
  const raw = inflateSync(Buffer.concat(idat)), stride = width * ch, out = Buffer.alloc(stride * height)
  for (let y = 0; y < height; y++) {
    const ft = raw[y * (stride + 1)], row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1))
    for (let i = 0; i < stride; i++) {
      const a = i >= ch ? out[y * stride + i - ch] : 0, b = y ? out[(y - 1) * stride + i] : 0, c = y && i >= ch ? out[(y - 1) * stride + i - ch] : 0
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c)
      const pred = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][ft]
      out[y * stride + i] = (row[i] + pred) & 255
    }
  }
  return { width, height, at: (x, y) => [...out.subarray(y * stride + x * ch, y * stride + x * ch + 3)] }
}
const WORDS = {
  en: { nav: [['Product', ''], ['Pricing', '/pricing'], ['Compare', '/compare'], ['Docs', '/docs']], lang: ['ID', 'Bahasa Indonesia (ID)', 'Bahasa Indonesia'], theme: { light: 'Switch to dark theme', dark: 'Switch to light theme' }, dl: 'Download', menu: ['Open menu', 'Close menu'], skip: 'Skip to content' },
  id: { nav: [['Produk', ''], ['Harga', '/pricing'], ['Perbandingan', '/compare'], ['Dokumentasi', '/docs']], lang: ['EN', 'English (EN)', 'English'], theme: { light: 'Ganti ke tema gelap', dark: 'Ganti ke tema terang' }, dl: 'Unduh', menu: ['Buka menu', 'Tutup menu'], skip: 'Lewati ke konten' },
}
const near = (a, b) => Math.abs(a - b) <= TOL
const tab = async () => {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
  await wait(60)
}
// The fold: the phone bar starts where the open bar of the longer language no longer fits on one row with the
// standard's gaps (never below 860 px, links never shrunk). Meridian's SiteHeader shows the phone bar at fold={872}
// and below (site-header-folds/872.css), so FOLD, the first open bar, is 873.
// Measured with four links on 2026-12-27: 873 px in Indonesian, 825 px in English.
const FOLD = 873
for (const path of ['/en', '/id']) {
  await open(path, 1440, 'light')
  const need = await evaluate(() => {
    const w = (s) => document.querySelector(s).getBoundingClientRect().width
    const bar = document.querySelector('.site-header .ef-site-header__inner'), st = getComputedStyle(bar)
    // the bar's side padding, the brand, the nav and the tools, with the bar's gap between each
    return Math.ceil(parseFloat(st.paddingLeft) + parseFloat(st.paddingRight) + w('.site-header .ef-site-header__brand') + w('.ef-site-header__nav') + w('.site-header .ef-site-header__inner > .ef-header-tools') + 2 * parseFloat(st.columnGap))
  })
  lines.push(`info ${path} the open bar needs ${need} px`)
  check(Math.max(860, need) <= FOLD, `${path} rule 7 fold ${FOLD} px holds the open bar (${need} px)`)
  for (const [width, phone] of [[FOLD, false], [FOLD - 1, true]]) {
    await open(path, width, 'light')
    const f = await evaluate(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect()
      const shown = (s) => getComputedStyle(document.querySelector(s)).display !== 'none'
      const T = '.site-header .ef-site-header__inner > .ef-header-tools'
      return { menu: shown('.site-header .ef-site-header__menu'), nav: shown('.ef-site-header__nav'), navRight: r('.ef-site-header__nav').right, toolsLeft: r(T).left, toolsRight: r(T).right, wrapRight: r('.site-header .ef-site-header__inner').right, oneRow: new Set([...document.querySelectorAll(`.ef-site-header__nav a, ${T} > *`)].map((e) => Math.round(e.getBoundingClientRect().top))).size === 1 }
    })
    if (phone) check(f.menu && !f.nav, `${path} ${width} rule 7 one px below the fold the menu button shows`)
    else check(!f.menu && f.nav && f.oneRow && f.navRight - TOL <= f.toolsLeft && f.toolsRight <= f.wrapRight + TOL, `${path} ${width} rule 7 at the fold the bar fits one row: nav ends ${f.navRight.toFixed(0)}, tools ${f.toolsLeft.toFixed(0)} to ${f.toolsRight.toFixed(0)} of ${f.wrapRight.toFixed(0)}`)
  }
  // the keyboard, as a person presses it: Tab to the menu button, Enter, Escape, then open again and Tab the links
  await open(path, 390, 'light')
  const key = async (k, code, vk) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, text: k === 'Enter' ? '\r' : undefined }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); await wait(120) }
  const state = () => evaluate(() => ({ focus: document.activeElement.className, text: document.activeElement.textContent.trim(), ring: document.activeElement.matches(':focus-visible'), expanded: document.querySelector('.site-header .ef-site-header__menu').getAttribute('aria-expanded'), open: document.querySelector('.site-header .ef-site-header__panel').hasAttribute('data-open') }))
  let st, n = 0
  do { await key('Tab', 'Tab', 9); st = await state() } while (!/ef-site-header__menu/.test(st.focus) && ++n < 8)
  check(/ef-site-header__menu/.test(st.focus) && st.expanded === 'false' && !st.open, `${path} keys: Tab reaches the menu button in ${n + 1} presses, menu closed`)
  await key('Enter', 'Enter', 13); st = await state()
  const first = path === '/en' ? 'Product' : 'Produk'
  check(st.expanded === 'true' && st.open && st.text === first && st.ring, `${path} keys: Enter opens the menu and the first link "${st.text}" has the focus, ring ${st.ring}`)
  await key('Escape', 'Escape', 27); st = await state()
  check(st.expanded === 'false' && !st.open && /ef-site-header__menu/.test(st.focus), `${path} keys: Escape closes it and the focus stays on the button`)
  await key('Enter', 'Enter', 13)
  const order = [(await state()).text]
  // the open panel with each item focused: the picture shows whether its ring is whole
  await picture(`focus-menu-${path.slice(1)}-390-light-0`, '.site-header .ef-site-header__panel')
  for (let i = 0; i < 6; i++) { await key('Tab', 'Tab', 9); st = await state(); order.push(st.text || st.focus); await picture(`focus-menu-${path.slice(1)}-390-light-${i + 1}`, '.site-header .ef-site-header__panel') }
  const w = path === '/en' ? ['Product', 'Pricing', 'Compare', 'Docs', 'Download'] : ['Produk', 'Harga', 'Perbandingan', 'Dokumentasi', 'Unduh']
  check(JSON.stringify(order.slice(0, 5)) === JSON.stringify(w) && st.open, `${path} keys: Tab walks the open menu ${order.join(' > ')}`)
  // a tap: the pointer opens the menu; the first link takes the focus without a ring, and no ring shows anywhere
  await open(path, 390, 'light')
  const mb = await evaluate(() => { const r = document.querySelector('.site-header .ef-site-header__menu').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: mb.x, y: mb.y, button: 'left', clickCount: 1 })
  await wait(150)
  st = await state()
  const rings = await evaluate(() => document.querySelectorAll('.site-header :focus-visible').length)
  check(st.open && st.text === (path === '/en' ? 'Product' : 'Produk') && !st.ring && rings === 0, `${path} tap: the menu opens, focus on "${st.text}" with no ring (${rings} rings in the header)`)
}
if (process.env.FOLD_ONLY) { console.log(lines.join('\n')); console.log(misses.length ? `\n${misses.length} miss(es)` : '\nall measurements within their rules'); closing = true; ws.close(); await stop(misses.length ? 1 : 0) }

for (const width of [390, FOLD - 1, FOLD, 1280, 1440]) for (const theme of THEMES) for (const path of HEADER_PAGES) {
  await open(path, width, theme)
  const lang = path.slice(1, 3), w = WORDS[lang], base = `/${lang}`
  const tag = `${path} ${width} ${theme} rule 7`
  const navWant = JSON.stringify(w.nav.map(([text, p]) => [text, base + p]))
  const navSeen = (h) => JSON.stringify(h.navs[0]?.map((a) => [a.text, a.href]))
  let h = await evaluate(M.header)
  {
    const g = await evaluate(M.ground)
    await wait(300)
    // the header's place on the screen as it is now: the strip 4 px above its bottom border
    // (a clip is in page coordinates, so the scroll is added)
    const [top, sy] = await evaluate(() => [document.querySelector('.site-header').getBoundingClientRect().top, scrollY])
    const { data } = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: top + sy, width, height: g.y * 2, scale: 1 } })
    const xs = [0.03, 0.25, 0.5, 0.75, 0.97].map((f) => Math.round(width * f))
    // decoded here, not in the page: the site's policy blocks data: images
    const img = png(Buffer.from(data, 'base64'))
    const f = img.height / (g.y * 2)
    const px = xs.map((x) => img.at(Math.round(x * f), img.height - Math.round(4 * f)))
    const at = await evaluate((xs, y) => xs.map((x) => { const e = document.elementFromPoint(x, y); return e ? `${e.tagName.toLowerCase()}.${e.className}` : '' }), xs, top + g.y * 2 - 4)
    const want = g.page.match(/[\d.]+/g).map(Number).slice(0, 3)
    const off = Math.max(...px.flatMap((p) => p.map((v, i) => Math.abs(v - want[i]))))
    check(g.dark && off <= 3, `${tag} header ground over a dark block (${g.dark ? 'found' : 'none found'}): ${JSON.stringify(px)} vs --surface-page ${want}, off ${off}${off > 3 ? `; at ${at.join(' | ')}` : ''}`)
    if (off > 3 && shots) { const { writeFile, mkdir } = await import('node:fs/promises'); await mkdir(shots, { recursive: true }); await writeFile(`${shots}/ground-miss-${path.slice(1).replace('/', '-')}-${width}-${theme}.png`, Buffer.from(data, 'base64')) }
    await evaluate(() => { document.querySelector('[data-look-probe]')?.remove(); scrollTo(0, 0) })
    await wait(100)
  }
  check(h.hiddenControls === 0, `${tag} no control of the header is hidden from assistive technology (${h.hiddenControls})`)
  // the skip link is the first stop of the keyboard
  await tab()
  const first = await evaluate(M.focused)
  check(/\bskip\b/.test(first.cls) && first.text === w.skip, `${tag} first keyboard stop: "${first.text}"`)
  if (width >= FOLD) {
    if (width === 1440) check(near(h.barH, 76), `${tag} bar ${h.barH} px high, 76 at 1440`)
    check(h.navs.length === 1 && navSeen(h) === navWant, `${tag} nav ${navSeen(h)}`)
    const kinds = h.tools.map((t) => t.cls)
    check(JSON.stringify(kinds) === '["lang","theme","gh","dl"]', `${tag} tools in order: ${kinds.join(' ')}`)
    const [lg, th, gh, dl] = h.tools
    if (kinds.length === 4) {
      check(lg.text === w.lang[0] && lg.name === w.lang[1] && lg.tip === w.lang[2], `${tag} language "${lg.text}", name "${lg.name}", tooltip "${lg.tip}"`)
      check(th.name === w.theme[theme] && th.tip === w.theme[theme] && th.text === '', `${tag} theme name and tooltip "${th.name}"`)
      check(gh.text === '' && gh.name === 'GitHub' && gh.tip === 'GitHub', `${tag} GitHub icon alone, name "${gh.name}"`)
      // the brand ring: Meridian's one focus ring is the same on every tool (RV1)
      check(dl.text === w.dl && dl.primary && dl.href === `${base}/download`, `${tag} Download "${dl.text}" filled, to ${dl.href}`)
      for (const t of h.tools) check(near(t.h, 44), `${tag} ${t.cls} ${t.h} px high`)
      for (const t of h.tools) check(near(t.icon, 20), `${tag} ${t.cls} icon ${t.icon} px`)
      check(near(th.w, gh.w) && near(th.h, gh.h) && near(gh.w, 44), `${tag} theme ${th.w}x${th.h} and GitHub ${gh.w}x${gh.h}, 44 x 44`)
      check(lg.w >= 44 - TOL, `${tag} language ${lg.w} px wide`)
      for (const t of [lg, th, gh]) check(t.edge === h.control && t.border === 1, `${tag} ${t.cls} edge ${t.border} px ${t.edge}, --border-control is ${h.control}`)
      check(lg.radius === th.radius && th.radius === gh.radius && gh.radius === dl.radius, `${tag} corners ${[lg, th, gh, dl].map((t) => t.radius).join(' ')}`)
      const gaps = h.tools.slice(1).map((t, i) => t.left - h.tools[i].right)
      check(gaps.every((g) => near(g, 8)), `${tag} gaps ${gaps.map((g) => g.toFixed(1)).join(' ')}, 8 each`)
    }
    check(!h.menu, `${tag} no menu button at ${width}`)
    // the current page: a light rounded ground only (--surface-sunken, --radius-md, --text-primary), no underline or bar
    const curPath = base + path.replace(/^\/(en|id)/, '')
    for (const a of h.navs[0] ?? []) {
      if (a.href === curPath) check(a.current === 'page' && a.ground === h.sunken.bg && a.ground !== h.barGround && a.color === h.sunken.fg && a.deco === 'none' && a.under === '0px none', `${tag} current nav "${a.text}": ground ${a.ground}, text ${a.color}, corner ${a.radius}, decoration ${a.deco}, under ${a.under}`)
      else check(!a.current && /rgba\(0, 0, 0, 0\)/.test(a.ground), `${tag} nav "${a.text}" not current, no ground`)
    }
    check(JSON.stringify(h.icon) === JSON.stringify([theme === 'light' ? 'to-dark' : 'to-light']), `${tag} theme switch draws the theme it goes to: ${h.icon}`)
    // the tooltip on keyboard focus: Tab on through the header to each tool
    const tips = {}
    for (let i = 0; i < 16 && Object.keys(tips).length < 3; i++) {
      await tab()
      const f = await evaluate(M.focused)
      for (const c of ['lang', 'theme', 'gh']) if (f.cls.split(' ').includes(c)) tips[c] = f.tip
    }
    check(tips.lang === `"${w.lang[2]}"` && tips.theme === `"${w.theme[theme]}"` && tips.gh === '"GitHub"', `${tag} tooltips on focus ${JSON.stringify(tips)}`)
    // the picture shows the header at rest: no focus ring or tooltip left from the walk above
    await evaluate(() => document.activeElement?.blur())
    await wait(100)
    if (path === '/en' || path === '/id') await picture(`header-standard-${lang}-${width}-${theme}`, '.site-header')
  } else {
    check(JSON.stringify(h.barParts) === '["ef-site-header__brand","ef-site-header__menu"]', `${tag} phone bar: ${h.barParts.join(' | ')}`)
    check(!!h.menu && near(h.menu.w, 44) && near(h.menu.h, 44) && h.menu.name === w.menu[0] && h.expanded === 'false', `${tag} menu button ${h.menu?.w}x${h.menu?.h} "${h.menu?.name}"`)
    check(JSON.stringify(h.menuIcon) === '["menu"]', `${tag} closed menu button shows the menu icon: ${h.menuIcon}`)
    check(h.menu?.edge === h.control && h.menu?.border === 1, `${tag} menu button edge ${h.menu?.border} px ${h.menu?.edge}, --border-control is ${h.control}`)
    if (path === '/en' || path === '/id') await picture(`header-standard-${lang}-${width}-${theme}-closed`, '.site-header')
    await evaluate(() => document.querySelector('.site-header .ef-site-header__menu').click())
    await wait(150)
    h = await evaluate(M.header)
    check(h.menu?.name === w.menu[1] && h.expanded === 'true', `${tag} open menu button "${h.menu?.name}"`)
    check(JSON.stringify(h.menuIcon) === '["x"]', `${tag} open menu button shows the X: ${h.menuIcon}`)
    check(near(h.barTop, 0), `${tag} the bar stays at the top above the open panel (${h.barTop})`)
    check(h.panelGap !== null && Math.abs(h.panelGap) <= TOL, `${tag} the open panel is as tall as its content (${h.panelGap?.toFixed(1)} px left over)`)
    check(navSeen(h) === navWant, `${tag} menu links ${navSeen(h)}`)
    const kinds = h.rows.map((t) => t.cls)
    const want = [...w.nav.map(() => ''), 'dl', 'lang', 'theme', 'gh']
    check(JSON.stringify(kinds.map((k) => (want.includes(k) ? k : ''))) === JSON.stringify(want), `${tag} menu order ${kinds.join(' ')}`)
    const cur = path.replace(/^\/(en|id)/, '')
    for (const [i, l] of h.links.entries()) {
      check(l.h >= 52 - TOL && l.icons === 0 && /rgba\(0, 0, 0, 0\)|transparent/.test(l.ground) && l.divider === '1px solid', `${tag} menu row ${i}: ${l.h} px, ${l.icons} icons, ground ${l.ground}, divider ${l.divider}`)
      const isCur = w.nav[i][1] === cur
      check(isCur ? l.current === 'page' && l.weight >= 600 : !l.current && l.weight < 600, `${tag} menu row ${i} current ${l.current} weight ${l.weight}`)
    }
    const dl = h.rows.find((t) => t.cls === 'dl'), tools = h.rows.filter((t) => ['lang', 'theme', 'gh'].includes(t.cls))
    check(!!dl && near(dl.w, h.inner) && dl.text === w.dl, `${tag} Download full width ${dl?.w} of ${h.inner}`)
    check(tools.length === 3 && tools.every((t) => near(t.top, tools[0].top)) && tools.every((t) => t.top > dl.top), `${tag} language, theme and GitHub in one row under Download`)
    for (const t of h.rows) check(t.h >= 44 - TOL && t.w >= 44 - TOL, `${tag} menu target ${t.cls || t.text} ${t.w.toFixed(0)}x${t.h.toFixed(0)}`)
    for (const t of tools) check(t.edge === h.control && near(t.h, 44), `${tag} menu ${t.cls} edge ${t.edge}, ${t.h} px high`)
    if (path === '/en' || path === '/id') await picture(`header-standard-${lang}-${width}-${theme}-open`, '.site-header')
  }
}

for (const width of WIDTHS) for (const theme of THEMES) for (const path of PAGES) {
  await open(path, width, theme)
  const tag = `${path} ${width} ${theme}`
  const need = (kind, n) => { const want = MUST[kind][path] ?? 0; if (want) check(n >= want, `${tag} ${kind}: found ${n}, the page must have at least ${want}`) }
  const links = await evaluate(M.links)
  need('links', links.length)
  for (const k of links) {
    check(k.startCover <= TOL && k.startClear <= TOL && k.endCover <= TOL && k.endClear <= TOL, `${tag} rule 1 link ${k.link} ends: start ${k.startCover}/${k.startClear} px, end ${k.endCover}/${k.endClear} px from the part edge`)
    check(k.startPhase <= TOL && k.endPhase <= TOL, `${tag} rule 1 link ${k.link} dash meets each edge (${k.startPhase.toFixed(2)}, ${k.endPhase.toFixed(2)} px): no stub`)
  }
  for (const g of await evaluate(M.gaps)) check(g.gap >= g.min - TOL, `${tag} rule 2 ${g.what}: ${g.gap.toFixed(1)} px >= ${g.min}`)
  const tables = await evaluate(M.tables)
  need('tables', tables.length)
  for (const t of tables) {
    check(t.faults.length === 0, `${tag} rule 3 table ${t.table}: ${t.faults.join('; ') || 'a divider in every column of every row, same y and width'}`)
    if (t.tintedMin !== null) check(t.tintedMin >= t.plainMin - 0.005, `${tag} rule 3 table ${t.table}: tinted (${t.tintedWhere}) divider ${t.tintedMin.toFixed(2)}:1 >= plain ${t.plainMin.toFixed(2)}:1`)
    else lines.push(`info ${tag} rule 3 table ${t.table}: no tinted cell; plain divider ${t.plainMin?.toFixed(2)}:1`)
  }
  // rule 4: each row's tag inside the row's box (the rows of this site carry no hover ground)
  for (const t of await evaluate(M.tags)) check(t.out <= TOL, `${tag} rule 4 tag "${t.text}" ${t.out.toFixed(1)} px out of its row`)
  for (const c of await evaluate(M.code)) check(c.short <= TOL, `${tag} rule 5 ${c.what} in a card: ${c.short.toFixed(1)} px short of the padding`)
  const fields = await evaluate(M.fields)
  lines.push(`info ${tag} rule 6 text fields: ${fields}`)
  check(fields === 0, `${tag} rule 6 the site has no text field, so no double ring can show (${fields})`)
  check((await evaluate(M.ticker)) === 0, `${tag} rule 8 no moving strip of words`)
  const faqs = await evaluate(M.faq)
  need('faq', faqs.length)
  for (const f of faqs) check(f.left <= TOL && f.below > 0 && f.align !== 'center', `${tag} rule 9 FAQ: title and questions ${f.left.toFixed(1)} px apart at the left, questions ${f.below.toFixed(0)} px below`)
  for (const g of await evaluate(M.groups)) {
    const ws = g.widths
    check(ws.length < 2 || Math.max(...ws) - Math.min(...ws) <= TOL || g.group.includes('plans') || g.group.includes('guard-grid'), `${tag} rule 10 ${g.group}: card widths ${ws.join(',')}${g.table ? ' (+ a table card)' : ''}`)
  }

  if (path === '/en' || path === '/id') {
    const name = `${path.slice(1)}-${width}-${theme}`
    await picture(`header-${name}`, '.site-header')
    await picture(`faq-${name}`, '#faq')
    await picture(`grid-${name}`, '#grid')
    await picture(`agents-${name}`, '#agents')
    let i = 0
    for (const sel of ['.hero .stage', '#keys .stage, section:has(svg.iso) .stage']) await picture(`scene-${name}-${++i}`, sel)
  }
  if (path.endsWith('/compare')) {
    const v = await evaluate(() => {
      const box = document.querySelector('.vs-scroll'), table = box.querySelector('table')
      const tb = table.getBoundingClientRect()
      // every row's divider: the union of its cells' bottom borders, from the table's inner left edge to its right one
      const rows = [...table.rows].slice(0, -1).map((tr) => {
        const cells = [...tr.cells]
        const drawn = cells.every((c) => parseFloat(getComputedStyle(c).borderBottomWidth) >= 1)
        return { drawn, left: Math.min(...cells.map((c) => c.getBoundingClientRect().left)), right: Math.max(...cells.map((c) => c.getBoundingClientRect().right)) }
      })
      const title = document.getElementById('vs-h'), from = document.querySelector('.vs-from'), card = document.querySelector('.vs-card').getBoundingClientRect()
      const clipped = [title, from].some((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > card.right + 1 || box.contains(e))
      const sticky = table.querySelector('th[scope="row"]').getBoundingClientRect()
      const next = table.rows[1].cells[2].getBoundingClientRect(), view = box.getBoundingClientRect()
      const scrolls = box.scrollWidth > box.clientWidth
      // part of the next column shows at rest: at least 16 px of it inside the box, or the table fits
      const peek = !scrolls || (next.left < view.right - 16)
      box.scrollLeft = 400
      const stays = Math.abs(table.querySelector('th[scope="row"]').getBoundingClientRect().left - sticky.left) <= 1
      box.scrollLeft = 0
      // the empty space under the content of each Cuwan cell, the column a phone shows at rest
      const gaps = [...table.tBodies[0].rows].map((tr) => {
        const c = tr.cells[1], r = c.getBoundingClientRect(), last = [...c.children].at(-1)?.getBoundingClientRect()
        return { row: tr.cells[0].textContent, gap: last ? r.bottom - parseFloat(getComputedStyle(c).paddingBottom) - last.bottom : 0, line: parseFloat(getComputedStyle(c).lineHeight) }
      })
      return { rows, inner: [tb.left + table.clientLeft, tb.left + table.clientLeft + table.clientWidth], clipped, peek, stays, scrolls, region: box.getAttribute('role') === 'region' && box.tabIndex === 0 && !!box.getAttribute('aria-labelledby'), gaps }
    })
    check(v.rows.every((r) => r.drawn && near(r.left, v.inner[0]) && near(r.right, v.inner[1])), `${path} ${width} ${theme} every divider of the compare table runs from ${v.inner[0].toFixed(0)} to ${v.inner[1].toFixed(0)}`)
    check(!v.clipped, `${path} ${width} ${theme} the table's title and source note wrap inside the card, outside the scroll box`)
    check(v.region && v.peek && (!v.scrolls || v.stays), `${path} ${width} ${theme} the table box is a named region with a keyboard stop, part of the next column shows at rest, the row headings stay fixed`)
    if (width <= 390) {
      const fit = await evaluate(() => {
        const box = document.querySelector('.vs-scroll'), b = box.getBoundingClientRect(), inner = b.left + box.clientLeft + box.clientWidth
        const row = box.querySelector('tbody tr'), cuwan = row.cells[1].getBoundingClientRect(), next = row.cells[2].getBoundingClientRect()
        return { cuwanRight: cuwan.right, inner, peek: inner - next.left }
      })
      check(fit.cuwanRight <= fit.inner + TOL && fit.peek >= 24 - TOL, `${path} ${width} ${theme} the row headings and the whole Cuwan column fit (Cuwan ends ${fit.cuwanRight.toFixed(0)} of ${fit.inner.toFixed(0)}) and ${fit.peek.toFixed(0)} px of the next column show (24 or more)`)
      const kinds = v.gaps[1]
      check(kinds.gap <= TOL + 2, `${path} ${width} ${theme} the bot kinds row leaves no empty space under the Cuwan cell: ${kinds.gap.toFixed(0)} px`)
    }
    const tall = v.gaps.filter((g) => g.gap > 2 * g.line + TOL)
    check(tall.length === 0, `${path} ${width} ${theme} no Cuwan cell has more than two empty lines under it${tall.length ? ': ' + tall.map((g) => `${g.row} ${g.gap.toFixed(0)} px`).join(', ') : ''}`)
    await picture(`table-${path.slice(1).replace('/', '-')}-${width}-${theme}`, '.vs-card')
  }
  if (process.env.LOOK_FULL) await picture(`page-${path.slice(1).replace('/', '-')}-${width}-${theme}`, 'html')
  if (path.endsWith('/compare') && width >= 1280) await picture(`hero-art-${path.slice(1).replace('/', '-')}-${width}-${theme}`, '.page-hero .stage')
  if (path.endsWith('/pricing')) await picture(`table-${path.slice(1).replace('/', '-')}-${width}-${theme}`, '.compare')
  if (path.endsWith('/download')) await picture(`download-${path.slice(1, 3)}-${width}-${theme}`, '.page-hero')
  if (path.endsWith('/download')) await picture(`scene-${path.slice(1).replace('/', '-')}-${width}-${theme}`, '.page-hero .art, .art')
}

// The automatic accessibility check: axe-core on every page, the legal pages too, in both themes at each width. It finds
// only part of the problems; the keyboard and screen reader walks still apply. A `serious` or `critical` violation is
// a miss; the rest is printed. axe runs through the DevTools protocol, so the site's policy stays as it is.
for (const width of WIDTHS) for (const theme of THEMES) for (const path of HEADER_PAGES) {
  await open(path, width, theme)
  const tag = `${path} ${width} ${theme} axe`
  const at = await evaluate(() => location.pathname)
  check(at === path, `${tag}: read ${at}`)
  const shown = await evaluate(() => document.documentElement.getAttribute('data-theme'))
  await send('Runtime.evaluate', { expression: `${AXE_SOURCE};0` })
  const result = await evaluate(runAxe, AXE_TAGS)
  const { failed, noted } = findings(result)
  check(shown === theme && result.passed > 0, `${tag}: ran in the ${shown} theme, ${result.passed} rules passed`)
  for (const text of failed) check(false, `${tag} ${text}`)
  for (const text of noted) lines.push(`info ${tag} ${text}`)
}

// No sideways scroll: on every page at 320, 390 and 430 px, with the menu closed and open, the page is no wider
// than the window.
for (const width of [320, 390, 430]) for (const path of HEADER_PAGES) {
  await open(path, width, 'light')
  for (const state of ['closed', 'open']) {
    if (state === 'open') { await evaluate(() => document.querySelector('.site-header .ef-site-header__menu').click()); await wait(150) }
    const s = await evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, open: document.querySelector('.site-header .ef-site-header__panel').hasAttribute('data-open') }))
    check(s.sw === s.cw && s.open === (state === 'open'), `${path} ${width} menu ${state}: scrollWidth ${s.sw} = clientWidth ${s.cw}`)
  }
}

// The theme switch in the first frame. The accessible name is Chrome's own (the accessibility tree), the icon the
// shown svg; both must be the pair of the theme the page opens in.
async function themeSwitch() {
  const { root } = await send('DOM.getDocument', { depth: 0 })
  const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector: '.site-header .ef-site-header__inner [data-slot="theme-toggle"]' })
  if (!nodeId) return { name: null, icon: [] }
  const { nodes } = await send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })
  const icon = []
  // the face for a light page shows the moon (it goes to dark), the face for a dark page the sun
  for (const [face, cls] of [['light', 'i-moon'], ['dark', 'i-sun']]) {
    const { nodeId: holder } = await send('DOM.querySelector', { nodeId, selector: `:scope > [data-theme-for="${face}"]` })
    const held = (await send('CSS.getComputedStyleForNode', { nodeId: holder })).computedStyle.find((p) => p.name === 'display')?.value
    if (held !== 'none') icon.push(cls)
  }
  return { name: nodes.find((n) => n.role?.value === 'button')?.name?.value ?? null, icon }
}
for (const theme of THEMES) for (const path of ['/en', '/id']) {
  const lang = path.slice(1), want = { name: WORDS[lang].theme[theme], icon: [theme === 'dark' ? 'i-sun' : 'i-moon'] }
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 2, mobile: false })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }, { name: 'prefers-reduced-motion', value: 'reduce' }] })
  // JavaScript off: only the markup and the stylesheet decide what shows
  await send('Emulation.setScriptExecutionDisabled', { value: true })
  let loaded = once('Page.loadEventFired')
  await send('Page.navigate', { url: site + path })
  await loaded
  const off = await themeSwitch()
  check(off.name === want.name && JSON.stringify(off.icon) === JSON.stringify(want.icon), `${path} ${theme} script off: theme switch ${off.icon} "${off.name}"`)
  if (theme === 'dark' && shots) {
    // the picture without a page script: the box from the DOM domain, not from Runtime.evaluate
    const { root } = await send('DOM.getDocument', { depth: 0 })
    const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector: '.site-header .ef-site-header__inner > .ef-header-tools' })
    const q = (await send('DOM.getBoxModel', { nodeId })).model.border
    const { data } = await send('Page.captureScreenshot', { format: 'png', clip: { x: q[0], y: q[1], width: q[2] - q[0], height: q[5] - q[1], scale: 1 } })
    const { writeFile, mkdir } = await import('node:fs/promises')
    await mkdir(shots, { recursive: true })
    await writeFile(`${shots}/theme-switch-${lang}-dark-script-off.png`, Buffer.from(data, 'base64'))
  }
  await send('Emulation.setScriptExecutionDisabled', { value: false })
  // JavaScript on: a script set before any of the page's records the switch at the first frame that holds it
  // (a requestAnimationFrame callback runs right before that frame paints)
  const { identifier } = await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { const look = () => { const b = document.querySelector('.site-header .ef-site-header__inner [data-slot="theme-toggle"]'); if (!b) return requestAnimationFrame(look); const p = [...b.children].find((c) => getComputedStyle(c).display !== 'none'); window.__firstFrame = { icon: p ? [p.dataset.themeFor === 'dark' ? 'i-sun' : 'i-moon'] : [], name: p ? p.querySelector('.ef-theme-toggle__tip').textContent : null, theme: document.documentElement.getAttribute('data-theme') } }; requestAnimationFrame(look) })()` })
  loaded = once('Page.loadEventFired')
  await send('Page.navigate', { url: site + path })
  await loaded
  await wait(200)
  const first = await evaluate(() => window.__firstFrame ?? null)
  await send('Page.removeScriptToEvaluateOnNewDocument', { identifier })
  check(!!first && first.name === want.name && JSON.stringify(first.icon) === JSON.stringify(want.icon) && first.theme === theme, `${path} ${theme} first painted frame: theme switch ${first?.icon} "${first?.name}", data-theme ${first?.theme}`)
  const on = await themeSwitch()
  check(on.name === want.name && JSON.stringify(on.icon) === JSON.stringify(want.icon), `${path} ${theme} script on, loaded: theme switch ${on.icon} "${on.name}"`)
  if (theme === 'dark') {
    await picture(`theme-switch-${lang}-dark-script-on`, '.site-header .ef-site-header__inner > .ef-header-tools')
  }
}

// rule 4: no row with a hover ground (the doc links) carries a tag; a tag added there must be measured hovered
await open('/en/docs', 1280, 'light')
const tagged = await evaluate(() => [...document.querySelectorAll('main .doc-links li')].filter((li) => li.querySelector('.badge')).length)
check(tagged === 0, `rule 4 doc rows with a tag: ${tagged} (no hovered measurement exists for them)`)

console.log(lines.join('\n'))
console.log(misses.length ? `\n${misses.length} miss(es)` : '\nall measurements within their rules')
closing = true; ws.close()
await stop(misses.length ? 1 : 0)
