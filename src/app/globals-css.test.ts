import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PROJECTS } from '../lib/compare'

// The unit suite has no browser, so it cannot measure a button or a header. The fit was measured in
// headless Chromium at 320, 390 and 1440 px in both languages and both themes; these tests pin the rules
// that make it fit, so they are not dropped by accident.
const css = readFileSync('src/app/globals.css', 'utf8')

/** The declarations of the first rule whose selector is exactly `selector`. */
function rule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(?:^|\\n|\\}|\\{)\\s*${escaped}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? ''
}

/** Every block of `@media <query>`, joined. */
function allMedia(query: string): string {
  const out: string[] = []
  let from = 0
  for (;;) {
    const start = css.indexOf(`@media ${query}{`, from)
    if (start < 0) return out.join('\n')
    let depth = 0
    for (let i = css.indexOf('{', start); i < css.length; i++) {
      if (css[i] === '{') depth++
      if (css[i] === '}' && --depth === 0) {
        out.push(css.slice(start, i + 1))
        from = i + 1
        break
      }
    }
  }
}

/** The text between the braces of the first `@media <query> { ... }` block. */
function media(query: string): string {
  const start = css.indexOf(`@media ${query}{`) >= 0 ? css.indexOf(`@media ${query}{`) : css.indexOf(`@media ${query} {`)
  expect(start, `no @media ${query} block`).toBeGreaterThanOrEqual(0)
  let depth = 0
  for (let i = css.indexOf('{', start); i < css.length; i++) {
    if (css[i] === '{') depth++
    if (css[i] === '}' && --depth === 0) return css.slice(css.indexOf('{', start) + 1, i)
  }
  throw new Error('unbalanced braces')
}

/** The text of a stylesheet and of every stylesheet it imports, followed from its own folder. */
function withImports(file: string): string {
  const text = readFileSync(file, 'utf8')
  return text.replace(/@import\s+["']([^"']+)["'][^;]*;/g, (_, spec: string) => withImports(resolve(dirname(file), spec)))
}

/** The Meridian stylesheet the site imports, as written in its @import. */
function meridianImport(): string {
  const spec = /@import\s+'(@efolusi\/meridian\/[^']+)'/.exec(css)?.[1]
  expect(spec, 'no Meridian @import').toBeDefined()
  return spec as string
}

/** The custom properties a stylesheet defines, in any selector. */
function defined(text: string): Set<string> {
  return new Set([...text.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]))
}

describe('the Meridian stylesheets the site loads', () => {
  // Meridian 2.18 split its stylesheet: base.css is the tokens and the base layer, and each component has a
  // stylesheet of its own. styles.css still works but brings every component's CSS into every page (341 kB
  // against 45 kB on a legal page), and a component whose stylesheet no file imports draws unstyled.
  it('imports base.css, not the whole styles.css', () => {
    expect(meridianImport()).toBe('@efolusi/meridian/base.css')
  })

  /** Every .ts and .tsx file under src, as [path, text]. */
  function sources(dir = 'src'): [string, string][] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry): [string, string][] => {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) return sources(path)
      return /\.tsx?$/.test(entry.name) ? [[path, readFileSync(path, 'utf8')]] : []
    })
  }

  // A reset outside every layer beats every layered rule, so it would take the padding of each Meridian component.
  it('keeps the reset of margin and padding in a layer under Meridian', () => {
    const resets = [...css.matchAll(/^(.*)\*\{[^}]*\bpadding:0\b[^}]*\}/gm)].map((m) => m[1])
    expect(resets).toEqual(['@layer base{'])
  })

  it('lets the table of the plans show every row, without the height cap of the component', () => {
    expect(css).toMatch(/^\.compare \.ef-matrix__scroll\{max-height:none\}$/m)
  })

  it('keeps a button under its paragraph in the right column of a split section', () => {
    expect(css).toMatch(/^\.sec-head \.actions,\.split>\.r>p\+\.actions\{margin-top:var\(--space-6\)\}$/m)
  })

  it('ends the card of the paid plan at its content, not at the height of the free one', () => {
    expect(css).toMatch(/\.plans \.later\{grid-column:span 7;align-self:start\}/)
  })

  it('imports the stylesheet of every Meridian component a file imports, in that file', () => {
    // Icons have no stylesheet of their own (icons/Icon.js, icons/<name>.js).
    const deep = sources().flatMap(([path, text]) =>
      [...text.matchAll(/from '@efolusi\/meridian\/(?!icons\/)(\w+)\/([A-Z]\w*)\.js'/g)].map((m) => ({ path, text, css: `@efolusi/meridian/${m[1]}/${m[2]}.css` })),
    )
    // The pages draw their own controls (src/components), so the list may be empty; any import is still checked.
    expect(deep.filter(({ text, css }) => !text.includes(`import '${css}'`)).map(({ path, css }) => `${path}: ${css}`)).toEqual([])
  })
})

describe('the Meridian tokens the site reads', () => {
  // Meridian renames and removes tokens between versions without an alias. A token that is gone makes
  // var() fall back to nothing: a colour turns transparent or inherited and no build step complains.
  const meridian = defined(withImports(createRequire(import.meta.url).resolve(meridianImport())))
  const own = defined(css)
  const read = [...new Set([...css.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]))]

  it('reads at least one Meridian token, so the check below is not empty', () => {
    expect(read.filter((name) => !own.has(name)).length).toBeGreaterThan(0)
  })

  it('reads only tokens that the installed Meridian defines', () => {
    expect(read.filter((name) => !own.has(name) && !meridian.has(name))).toEqual([])
  })
})

describe('the header', () => {
  it('is one row at every width: it never wraps', () => {
    const bar = rule('.site-header .bar')
    expect(bar).toMatch(/display:flex/)
    expect(bar).not.toMatch(/flex-wrap:\s*wrap/)
  })

  it('gives every link and button of the header a target of 44 px', () => {
    expect(rule('.nav-links a')).toMatch(/height:44px/)
    expect(rule('.lang')).toMatch(/height:44px/)
    expect(rule('.lang')).toMatch(/min-width:44px/)
    expect(rule('.icon-btn')).toMatch(/width:44px;height:44px/)
    expect(rule('.logo')).toMatch(/height:44px/)
  })

  it('puts the menu at the left, 32 px after the wordmark, and the tools at the right', () => {
    // Owner, 2026-12-24: every menu stands beside the logo, never in the middle.
    const bar = rule('.site-header .bar')
    expect(bar).toMatch(/gap:var\(--space-8\)/)
    expect(bar).not.toMatch(/justify-content/)
    expect(rule('.head-actions')).toMatch(/margin-inline-start:auto/)
  })

  it('draws the tools of the header standard: one edge, one corner, 20 px icons, 76 px bar', () => {
    for (const sel of ['.head-actions .icon-btn,.mnav-tools .icon-btn', '.lang']) {
      expect(rule(sel)).toMatch(/border:1px solid var\(--border-control\)/)
      expect(rule(sel)).toMatch(/border-radius:var\(--radius-md\)/)
    }
    expect(rule('.lang')).toMatch(/padding:0 10px/)
    expect(rule('.site-header .dl')).toMatch(/height:44px;padding:0 var\(--space-4\)/)
    expect(rule('.head-actions')).toMatch(/gap:var\(--space-2\)/)
    expect(rule('.nav-links')).toMatch(/gap:4px/)
    expect(rule('.nav-links a')).toMatch(/padding:10px 14px/)
    expect(rule(':root')).toMatch(/--header-h:76px/)
  })

  it('draws the phone menu rows as plain links with a divider, the current one semibold only', () => {
    const row = rule('.mnav nav a')
    for (const want of [/min-height:52px/, /padding:14px 4px/, /17px/, /var\(--weight-regular\)/, /color:var\(--text-primary\)/, /background:none/, /border-bottom:1px solid var\(--border-default\)/]) expect(row).toMatch(want)
    expect(rule('.mnav nav a[aria-current]')).toBe('font-weight:var(--weight-semibold);color:var(--text-primary)')
  })

  it('folds the header into the phone menu below 860 px, the floor of the standard', () => {
    expect(css).toContain('@media (max-width:872.98px){\n  .nav-links,.site-header .bar>.head-actions{display:none}')
    expect(css).toContain('@media (min-width:873px){.mnav{display:none!important}}')
  })

  it('marks the current nav link with a light rounded ground only, no underline', () => {
    expect(rule('.nav-links a[aria-current]')).toBe('color:var(--text-primary);font-weight:var(--weight-semibold);background:var(--surface-sunken)')
    expect(rule('.nav-links a')).toMatch(/border-radius:var\(--radius-md\)/)
    expect(css).not.toContain('.nav-links a[aria-current]::after')
  })

  it('gives the menu button the tools\' edge, and an X while the menu is open', () => {
    expect(rule('.menu-btn')).toMatch(/border:1px solid var\(--border-control\);border-radius:var\(--radius-md\)/)
    expect(css).toContain('.menu-btn[aria-expanded="true"] .when-open{display:block}')
    expect(css).toContain('.menu-btn[aria-expanded="true"] .when-closed{display:none}')
  })

  it('draws and names the theme a press goes to from data-theme, or the device with no script: moon on light, sun on dark', () => {
    expect(rule('.theme-btn .to-light')).toBe('display:none')
    expect(css).toContain("[data-theme='dark'] .theme-btn .to-light{display:flex}[data-theme='dark'] .theme-btn .to-dark{display:none}")
    const device = allMedia('(prefers-color-scheme:dark)')
    expect(device).toContain(":root:not([data-theme='light']) .theme-btn .to-light{display:flex}")
    expect(device).toContain(":root:not([data-theme='light']) .theme-btn .to-dark{display:none}")
    expect(css).not.toContain('data-mode')
  })

  it('shows the theme switch\'s tooltip, the shown pair\'s name, on keyboard focus and on hover', () => {
    expect(rule('.theme-btn:focus-visible>span::after')).toBe('content:attr(data-name) / ""')
    expect(allMedia('(hover:hover)')).toContain('.theme-btn:hover>span::after{content:attr(data-name) / ""}')
  })

  it('stays on top of the page as it scrolls, and an anchor lands below it', () => {
    expect(rule('.site-header')).toMatch(/position:sticky/)
    expect(rule('.site-header')).toMatch(/background:var\(--surface-page\)/)
    expect(rule('.site-header')).not.toMatch(/backdrop-filter|color-mix/)
    expect(rule('html')).toMatch(/scroll-padding-top:calc\(var\(--header-h\) \+ 16px\)/)
  })
})

describe('the logo chips of the agents', () => {
  it('put the tile on a wrapper, so the dark theme inverts a black mark and never its tile', () => {
    // .ink-mark inverts its own image; a background on that image would be inverted with it, to near white.
    expect(rule('.agent-logo')).toMatch(/background:var\(--surface-subtle\)/)
    expect(rule('.agent-logo img')).not.toMatch(/background/)
    expect(css).not.toMatch(/\.agent img\{[^}]*background/)
    expect(css).not.toMatch(/\.ink-mark\{[^}]*background/)
  })
})

describe('a touch screen', () => {
  it('gives every list link a target of 44 px', () => {
    expect(css).toMatch(/@media \(pointer:coarse\)\{\.foot-col a,\.toc a,\.doc-links a,\.doc-links \.soon\{min-height:44px\}\}/)
  })
})

describe('the call-to-action buttons on a phone', () => {
  it('are as wide as their column', () => {
    expect(media('(max-width:600px)')).toMatch(/\.actions \.btn\{width:100%\}/)
  })
})

describe('the side list of a long page', () => {
  it('has the same padding on both sides of each row and rounds every corner of a row on hover and when pressed', () => {
    const row = rule('.toc a')
    // the whole declaration, so another value on either side fails
    expect(row).toMatch(/(?:^|;)padding:var\(--space-1\) var\(--space-3\)(?:;|$)/)
    expect(row).not.toMatch(/padding-(?:inline|left|right|block)/)
    expect(row).toMatch(/border-radius:var\(--radius-sm-minus\)/)
    expect(row).not.toMatch(/border-inline-start|border-start-start-radius|border-end-start-radius/)
    expect(rule('.toc a:active')).toMatch(/background:var\(--surface-sunken\)/)
  })
})

describe('a command box', () => {
  it('wraps a long command inside the box, which grows, and never scrolls it or the page', () => {
    const code = rule('.quiet code')
    expect(code).toMatch(/min-width:0/)
    expect(code).not.toMatch(/overflow|text-overflow/)
    // set, not left out: `li code` would give a box inside a list item its nowrap
    expect(code).toMatch(/white-space:normal/)
    expect(rule('.quiet')).toMatch(/flex-wrap:wrap/)
    expect(rule('.quiet')).not.toMatch(/(?:^|;)height:/)
    expect(rule('.split>*')).toMatch(/min-width:0/)
  })

  it('keeps the copy button hidden until the script runs, in its place, so nothing moves when it shows', () => {
    expect(rule('.cpy[hidden]')).toMatch(/visibility:hidden/)
    expect(rule('.cpy[hidden]')).toMatch(/display:inline-flex!important/)
  })

  it('gives the copy button a target of 40 px inside the box and the box 56 px', () => {
    expect(rule('.cpy')).toMatch(/height:40px/)
    expect(rule('.quiet')).toMatch(/min-height:56px/)
  })
})

describe('the focus ring', () => {
  // Meridian draws one brand ring on every focusable element. A ring of the site's own beside it would draw a second one.
  it("is Meridian's: the site sets no outline or box shadow on focus", () => {
    const focusRules = [...css.matchAll(/([^{}]*:focus-visible[^{}]*)\{([^}]*)\}/g)]
    // The rules on focus are the name of an icon-only control ([data-tip], and the theme switch's shown pair), shown beside it: no ring.
    expect(focusRules.map((m) => m[1].trim())).toEqual(['[data-tip]:focus-visible::after', '.theme-btn:focus-visible>span::after'])
    for (const [, sel, body] of focusRules) expect(body, sel).not.toMatch(/outline|box-shadow/)
  })

  it("comes from the Meridian stylesheet the site imports, so it is not lost with the site's own rule", () => {
    const meridian = withImports(createRequire(import.meta.url).resolve(meridianImport()))
    expect(meridian).toMatch(/:where\(a,[^{]*button[^{]*\):focus-visible\{outline:2px solid var\(--focus-ring-color/)
  })

  it("is drawn in Cuwan's green, which follows the theme, and in a light green on the dark band and on code", () => {
    expect(rule(':root')).toMatch(/--focus-ring-color:var\(--success-600\)/)
    expect(rule('.band')).toMatch(/--focus-ring-color:var\(--band-accent\)/)
    expect(rule('.quiet,.term')).toMatch(/--focus-ring-color:var\(--code-green\)/)
  })
})

describe('inline code', () => {
  it('never breaks inside a word, so a flag is not cut at its hyphen', () => {
    expect(rule('.cw-word')).toMatch(/white-space:\s*nowrap/)
  })
})

describe('the colour scheme', () => {
  it('follows the theme the page shows, so scrollbars and form controls match it', () => {
    expect(rule(':root')).toMatch(/color-scheme:light;/)
    expect(rule("[data-theme='dark']")).toMatch(/color-scheme:dark;/)
  })

  it('is dark on a dark device when no script set the theme, as Meridian is', () => {
    const device = /:root:not\(\[data-theme='light'\]\)\{([^}]*)\}/.exec(media('(prefers-color-scheme: dark)'))?.[1] ?? ''
    expect(device).toMatch(/color-scheme:dark;/)
    const names = (block: string) => [...block.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]).sort()
    expect(names(device)).toEqual(names(rule("[data-theme='dark']")))
    expect(names(device).length).toBeGreaterThan(5)
  })

  it('animates only when the reader has not asked for less motion', () => {
    const motion = allMedia('(prefers-reduced-motion:no-preference)')
    expect(motion).toMatch(/animation:/)
    let rest = css
    for (const block of motion.split('\n@media')) rest = rest.replace(block.startsWith('@media') ? block : '@media' + block, '')
    expect(rest).not.toMatch(/animation:/)
  })

  it('runs no motion forever: every animation is one run of 5 s at most', () => {
    // Owner, 2026-12-24: no button starts or pauses motion; motion comes to rest within 5 s on its finished frame.
    expect(css).not.toMatch(/infinite/)
    const runs = [...css.matchAll(/animation:\s*[\w-]+\s+([\d.]+)(ms|s)\b/g)].map((m) => Number(m[1]) * (m[2] === 's' ? 1000 : 1))
    expect(runs.length).toBeGreaterThan(5)
    for (const ms of runs) expect(ms).toBeLessThanOrEqual(5000)
    expect(css).not.toMatch(/animation-iteration-count/)
  })

  it('ends the grid on its finished frame, which reduced motion and a page without script show from the start', () => {
    // The finished frame is plain CSS, outside every motion block: the filled buy, the new sell, the price below them.
    let rest = css
    for (const block of allMedia('(prefers-reduced-motion:no-preference)').split('\n@media')) rest = rest.replace(block.startsWith('@media') ? block : '@media' + block, '')
    expect(rest).toContain('.ladder .row.f .st-filled{opacity:1}')
    expect(rest).toContain('.ladder .row.n .st-new{opacity:1}')
    expect(rest).toContain('.ladder .price-line{top:calc(var(--rest) * 40px - 2px)}')
    // and the one run ends there: the last frame of each keyframe is that state
    // it moves by transform, from one level above to the finished frame
    expect(css).toMatch(/@keyframes price\{0%,12%\{transform:translateY\(calc\(\(var\(--start\) - var\(--rest\)\) \* 40px\)\)\}50%,100%\{transform:none\}\}/)
    const frames = [...css.matchAll(/@keyframes [\w-]+\{(?:[^{}]*\{[^}]*\})*\}/g)].map((m) => m[0])
    expect(frames.length).toBeGreaterThan(5)
    expect(frames.filter((f) => /[{;]top:/.test(f))).toEqual([])
    expect(css).toMatch(/@keyframes l-filled\{[^}]*\}45%,100%\{opacity:1\}\}/)
    expect(css).toMatch(/@keyframes l-n-new\{[^}]*\}60%,100%\{opacity:1\}\}/)
    // every run holds its last frame
    for (const m of css.matchAll(/\.js \[data-(?:ladder|motion)\][^{]*\{animation:([^;}]+)/g)) expect(m[1]).toMatch(/\bboth$/)
  })

  it('keeps the heading of a page still from the first frame: the entrance moves the parts around it', () => {
    expect(css).toMatch(/\.m-enter \[data-enter\]>\*:not\(h1\)\{animation:rise/)
  })
})

describe('the compare table', () => {
  const rule = (sel: string) => new RegExp(`(^|\\})${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\{([^}]*)\\}`, 'm').exec(css)?.[2] ?? ''
  it('divides every row with the bottom border of each cell in a separate-border table, so a divider spans the full row', () => {
    expect(rule('.vs-table')).toMatch(/border-collapse:separate/)
    expect(rule('.vs-table')).toMatch(/border-spacing:0/)
    expect(rule('.vs-table th,.vs-table td')).toMatch(/border-bottom:1px solid var\(--border-default\)/)
    expect(rule('.vs-table th,.vs-table td')).not.toMatch(/border-top/)
  })
  it('has fixed column widths, so the next column shows at rest on a phone, and keeps the row headings fixed at the left', () => {
    expect(rule('.vs-table')).toMatch(/table-layout:fixed/)
    expect(rule('.vs-table th,.vs-table td')).toMatch(/width:200px/)
    // .vs-table .vs-corner: a plain .vs-corner lost to the 200 px of .vs-table td, and the row headings took 200 px (pictures, 2026-12-27)
    const sticky = rule('.vs-table th[scope="row"],.vs-table .vs-corner')
    expect(sticky).toMatch(/position:sticky/)
    expect(sticky).toMatch(/inset-inline-start:0/)
    expect(sticky).toMatch(/width:128px/)
    expect(sticky).toMatch(/background:var\(--surface-card\)/)
    // 128 + 200 = 328 px inside a 390 px page (356 px of box): 28 px of the next column show
    expect(128 + 200).toBeLessThan(390 - 32 - 2 - 16)
  })
  it('gives the tinted heading row the strong divider (owner\'s detail 3)', () => {
    expect(rule('.vs-table thead>tr>*')).toMatch(/border-bottom-color:var\(--border-strong\)/)
  })
  it('fits the row headings and the whole Cuwan column on a 320 px phone and shows at least 24 px of the next', () => {
    const phone = media('(max-width:600px)')
    const w = (sel: string) => Number(new RegExp(`${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\{width:(\\d+)px\\}`).exec(phone)?.[1])
    const head = w('.vs-table th[scope="row"],.vs-table .vs-corner'), cuwan = w('.vs-table tr>:nth-child(2)'), other = w('.vs-table th,.vs-table td'), humming = w('.vs-table tr>:nth-child(4),.vs-table tr>:nth-child(6)')
    expect([head, cuwan, other, humming]).toEqual([112, 146, 180, 240])
    for (const page of [320, 390]) expect(page - 32 - 2 - head - cuwan).toBeGreaterThanOrEqual(24)
    expect(phone).toMatch(new RegExp(`\\.vs-table\\{min-width:${head + cuwan + 3 * other + humming + other}px\\}`))
  })
  it('scrolls only the table box sideways; its keyboard focus is Meridian\'s ring', () => {
    expect(rule('.vs-scroll')).toMatch(/overflow-x:auto/)
  })
  it('sets no minimum cell width of its own, which made the rows of a phone tall with empty space (Jenis bot, 2026-12-27)', () => {
    expect(css).not.toMatch(/\.vs-table[^{]*\{[^}]*min-width:1[0-9]{2}px/)
  })
})

describe('long code and the wide table at the widths of the newcomer walk', () => {
  it('fits all six columns of the compare table from its breakpoint, and shows the scroll sign below that', () => {
    const at = Number(/@media \(min-width:(\d+)px\)\{\.vs-table th,\.vs-table td\{width:auto\}/.exec(css)?.[1])
    const wide = media(`(min-width:${at}px)`)
    expect(wide).toMatch(/\.vs-table th,\.vs-table td\{width:auto\}/)
    expect(wide).toMatch(/\.vs-hint\{display:none\}/)
    // The box inside the page gutter (32), its own borders and a classic page scrollbar (17) must hold the table's min-width.
    const min = Number(/\.vs-table\{[^}]*min-width:(\d+)px/.exec(css)?.[1])
    const border = Number(/border:(\d+)px/.exec(rule('.vs-scroll'))?.[1])
    expect(border).toBe(1)
    expect(at - 32 - 2 * border - 17).toBeGreaterThanOrEqual(min)
    expect(rule('.vs-hint')).toMatch(/display:flex/)
  })
  it('breaks inline code between its words, so a command in a sentence stays inside the page at 500 px', () => {
    expect(rule('code.cw-code-inline')).toMatch(/white-space:normal/)
    // after the nowrap rule for code in small text, which has the same weight
    expect(css.indexOf('code.cw-code-inline{')).toBeGreaterThan(css.indexOf('.t-small code{'))
    expect(rule('.cw-word')).toMatch(/white-space:nowrap/)
  })
  it('wraps a command block on a phone, so no comment is cut at the right edge', () => {
    expect(media('(max-width:600px)')).toMatch(/\.term pre\{white-space:pre-wrap;overflow-wrap:anywhere\}/)
  })
})

describe('names of other projects', () => {
  // Only the compare table (src/lib/compare.ts) and the compare page's meta text (copy.ts, pageMeta.compare) name them.
  const NAMES = new RegExp(PROJECTS.filter((p) => p !== 'Cuwan').join('|'), 'i')
  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`]))
  it('appear nowhere else in the source', () => {
    const hits = files('src')
      .filter((f) => /\.(ts|tsx|js|css)$/.test(f) && !/\.test\.ts$/.test(f) && f !== 'src/lib/compare.ts')
      .flatMap((f) =>
        readFileSync(f, 'utf8')
          .split('\n')
          .map((line, i) => [f, i + 1, line] as const)
          .filter(([, , line]) => NAMES.test(line)),
      )
      .filter(([f, , line]) => !(f === 'src/lib/copy.ts' && /description: '(Cuwan beside|Cuwan disandingkan)/.test(line)))
    expect(hits).toEqual([])
  })
})
