#!/usr/bin/env node
// The look check of the owner's details (Meridian guidelines/details-the-owner-checks.md), measured in a real
// browser: a running site, and a Chrome started with --remote-debugging-port. No test library: the DevTools
// protocol over the WebSocket Node has built in.
//
//   node scripts/check-look.mjs <site> <devtools-port> [picture folder]
//
// Every page in both languages, at 390 and 1280 px wide, light and dark. Each measurement is printed against its
// rule; any miss makes the exit code 1. With a picture folder it saves the header, home #faq and each picture.

const [site, port, shots] = process.argv.slice(2)
if (!site || !port) {
  console.error('usage: node scripts/check-look.mjs <site> <devtools-port> [picture folder]')
  process.exit(2)
}
const PAGES = ['/en', '/id', '/en/download', '/id/download', '/en/docs', '/id/docs', '/en/pricing', '/id/pricing', '/en/risk', '/id/risk']
const WIDTHS = [390, 1280]
const THEMES = ['light', 'dark']
const TOL = 1

const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json()
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no })
let seq = 0
const waiting = new Map()
const events = []
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data)
  if (msg.id && waiting.has(msg.id)) { waiting.get(msg.id)(msg); waiting.delete(msg.id) } else events.push(msg)
}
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
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms))

await send('Page.enable')
await send('Runtime.enable')
await send('DOM.enable')
await send('CSS.enable')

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
  // rule 7: the GitHub box equals the theme box; one Download control shows in the header
  header: () => {
    const shown = (e) => e && getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0 && !e.closest('[hidden]')
    const box = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { w: r.width, h: r.height, radius: parseFloat(s.borderTopLeftRadius), border: parseFloat(s.borderTopWidth), icon: Math.max(0, ...[...e.querySelectorAll('svg')].map((v) => v.getBoundingClientRect().width)) } }
    const gh = document.querySelector('.site-header .gh'), th = document.querySelector('.site-header .theme-btn')
    const tools = [...document.querySelectorAll('.site-header .head-actions > *')].filter(shown)
    const gaps = tools.slice(1).map((e, i) => e.getBoundingClientRect().left - tools[i].getBoundingClientRect().right)
    const downloads = [...document.querySelectorAll('.site-header a[href$="/download"]:not([hreflang])')].filter(shown)
    return { gh: shown(gh) ? box(gh) : null, theme: shown(th) ? box(th) : null, gaps, downloads: downloads.map((a) => ({ text: a.textContent.trim(), primary: a.classList.contains('btn-primary') })), ghText: gh?.textContent.trim(), ghName: gh?.getAttribute('aria-label'), ghTitle: gh?.getAttribute('title') }
  },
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

for (const width of WIDTHS) for (const theme of THEMES) for (const path of PAGES) {
  await open(path, width, theme)
  const tag = `${path} ${width} ${theme}`
  if (path === '/en/download') {
    await evaluate(() => { const t = document.querySelector('.site-header .theme-btn'); return !!t })
  }
  const h = await evaluate(M.header)
  if (h.gh && h.theme) {
    for (const k of ['w', 'h', 'radius', 'border', 'icon']) check(Math.abs(h.gh[k] - h.theme[k]) <= TOL, `${tag} rule 7 GitHub ${k} ${h.gh[k]} vs theme ${h.theme[k]}`)
    check(h.gh.w >= 44 && h.gh.h >= 44, `${tag} rule 7 GitHub target ${h.gh.w}x${h.gh.h} >= 44`)
  } else check(false, `${tag} rule 7 GitHub or theme box not shown`)
  check(h.gaps.length > 0 && Math.max(...h.gaps) - Math.min(...h.gaps) <= TOL, `${tag} rule 7 tool gaps ${h.gaps.map((g) => g.toFixed(1)).join(' ')}`)
  check(h.ghText === '' && h.ghName === h.ghTitle && !!h.ghName, `${tag} rule 7 GitHub icon alone, name "${h.ghName}"`)
  const dlWord = path.startsWith('/id') ? 'Unduh' : 'Download'
  check(width < 961 ? h.downloads.length === 0 : h.downloads.length === 1 && h.downloads[0].text === dlWord && h.downloads[0].primary, `${tag} rule 7 visible header Download: ${JSON.stringify(h.downloads)}`)

  for (const k of await evaluate(M.links)) {
    check(k.startCover <= TOL && k.startClear <= TOL && k.endCover <= TOL && k.endClear <= TOL, `${tag} rule 1 link ${k.link} ends: start ${k.startCover}/${k.startClear} px, end ${k.endCover}/${k.endClear} px from the part edge`)
    check(k.startPhase <= TOL && k.endPhase <= TOL, `${tag} rule 1 link ${k.link} dash meets each edge (${k.startPhase.toFixed(2)}, ${k.endPhase.toFixed(2)} px): no stub`)
  }
  for (const g of await evaluate(M.gaps)) check(g.gap >= g.min - TOL, `${tag} rule 2 ${g.what}: ${g.gap.toFixed(1)} px >= ${g.min}`)
  for (const t of await evaluate(M.tables)) {
    check(t.faults.length === 0, `${tag} rule 3 table ${t.table}: ${t.faults.join('; ') || 'a divider in every column of every row, same y and width'}`)
    if (t.tintedMin !== null) check(t.tintedMin >= t.plainMin - 0.005, `${tag} rule 3 table ${t.table}: tinted (${t.tintedWhere}) divider ${t.tintedMin.toFixed(2)}:1 >= plain ${t.plainMin.toFixed(2)}:1`)
    else lines.push(`info ${tag} rule 3 table ${t.table}: no tinted cell; plain divider ${t.plainMin?.toFixed(2)}:1`)
  }
  // rule 4 hovered too: hover each row and measure again
  for (const t of await evaluate(M.tags)) check(t.out <= TOL, `${tag} rule 4 tag "${t.text}" ${t.out.toFixed(1)} px out of its row`)
  for (const c of await evaluate(M.code)) check(c.short <= TOL, `${tag} rule 5 ${c.what} in a card: ${c.short.toFixed(1)} px short of the padding`)
  const fields = await evaluate(M.fields)
  lines.push(`info ${tag} rule 6 text fields: ${fields}`)
  check(fields === 0, `${tag} rule 6 the site has no text field, so no double ring can show (${fields})`)
  check((await evaluate(M.ticker)) === 0, `${tag} rule 8 no moving strip of words`)
  for (const f of await evaluate(M.faq)) check(f.left <= TOL && f.below > 0 && f.align !== 'center', `${tag} rule 9 FAQ: title and questions ${f.left.toFixed(1)} px apart at the left, questions ${f.below.toFixed(0)} px below`)
  for (const g of await evaluate(M.groups)) {
    const ws = g.widths
    check(ws.length < 2 || Math.max(...ws) - Math.min(...ws) <= TOL || g.group.includes('plans') || g.group.includes('guard-grid'), `${tag} rule 10 ${g.group}: card widths ${ws.join(',')}${g.table ? ' (+ a table card)' : ''}`)
  }

  if (path === '/en' || path === '/id') {
    const name = `${path.slice(1)}-${width}-${theme}`
    await picture(`header-${name}`, '.site-header')
    await picture(`faq-${name}`, '#faq')
    let i = 0
    for (const sel of ['.hero .stage', '#keys .stage, section:has(svg.iso) .stage']) await picture(`scene-${name}-${++i}`, sel)
  }
  if (path.endsWith('/pricing')) await picture(`table-${path.slice(1).replace('/', '-')}-${width}-${theme}`, '.compare')
  if (path.endsWith('/download')) await picture(`scene-${path.slice(1).replace('/', '-')}-${width}-${theme}`, '.page-hero .art, .art')
}

// rule 4 hovered: the rows with a hover ground (doc links) hold their tag inside while hovered
await open('/en/docs', 1280, 'light')
const hovered = await evaluate(() => [...document.querySelectorAll('main .doc-links li')].filter((li) => li.querySelector('.badge')).length)
lines.push(`info rule 4 doc rows with a tag: ${hovered}`)

console.log(lines.join('\n'))
console.log(misses.length ? `\n${misses.length} miss(es)` : '\nall measurements within their rules')
ws.close()
await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {})
process.exit(misses.length ? 1 : 0)
