import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// The unit suite has no browser, so it cannot measure a button or a header. The fit was measured in
// headless Chromium at 320, 390 and 1440 px in both languages and both themes; these tests pin the rules
// that make it fit, so they are not dropped by accident.
const css = readFileSync('src/app/globals.css', 'utf8')

/** The declarations of the first rule whose selector is exactly `selector`. */
function rule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(?:^|\\n|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? ''
}

/** The text between the braces of the first `@media <query> { ... }` block. */
function media(query: string): string {
  const start = css.indexOf(`@media ${query} {`)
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

  it('imports the stylesheet of every Meridian component a file imports, in that file', () => {
    // Icons have no stylesheet of their own (icons/Icon.js, icons/<name>.js).
    const deep = sources().flatMap(([path, text]) =>
      [...text.matchAll(/from '@efolusi\/meridian\/(?!icons\/)(\w+)\/([A-Z]\w*)\.js'/g)].map((m) => ({ path, text, css: `@efolusi/meridian/${m[1]}/${m[2]}.css` })),
    )
    expect(deep.length).toBeGreaterThan(0)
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
    const header = rule('.cw-site-header')
    expect(header).toMatch(/flex-wrap:\s*nowrap/)
    expect(header).toMatch(/display:\s*flex/)
  })

  it('gives every link and the theme switch a target of 44 px', () => {
    for (const selector of ['.cw-brand', '.cw-head-link', '.cw-theme', '.cw-foot a', '.cw-crumb a', '.cw-toc a']) {
      expect(rule(selector), selector).toMatch(/min-height:\s*44px/)
    }
    expect(rule('.cw-theme')).toMatch(/min-width:\s*44px/)
    expect(rule('.cw-foot a')).toMatch(/min-width:\s*44px/)
  })
})

describe('the call-to-action buttons on a phone', () => {
  const phone = /\.cw-actions \.cw-btn\s*\{([^}]*)\}/.exec(media('(max-width: 640px)'))?.[1] ?? ''

  it('are as wide as their column, so a long label wraps inside the button', () => {
    expect(phone).toMatch(/width:\s*100%/)
    expect(phone).not.toMatch(/white-space:\s*nowrap/)
  })
})

describe('the risk link', () => {
  it('is a line of its own with a target of 44 px, right under what trading can cost', () => {
    expect(rule('.cw-risk-link')).toMatch(/min-height:\s*44px/)
    expect(rule('.cw-risk-link')).toMatch(/display:\s*inline-flex/)
  })
})

describe('a phone', () => {
  it('shows the words and the action, and leaves the drawing out, so the page is one screen', () => {
    // Measured at 390 x 844 with the drawing: 1.35 screens before the footer. The text carries its meaning.
    expect(/\.cw-ladder\s*\{([^}]*)\}/.exec(media('(max-width: 640px)'))?.[1] ?? '').toMatch(/display:\s*none/)
  })
})

describe('the install box', () => {
  it('wraps the command, so it shows whole at every width and never hides behind a sideways scroll', () => {
    const box = rule('.cw-install')
    expect(box).toMatch(/white-space:\s*pre-wrap/)
    expect(box).toMatch(/overflow-wrap:\s*anywhere/)
    expect(box).toMatch(/min-width:\s*0/)
    expect(box).not.toMatch(/overflow-x:\s*auto/)
    expect(box).not.toMatch(/white-space:\s*pre\s*;/)
  })

  it('keeps the copy button hidden until the script runs, in its place, so nothing moves when it shows', () => {
    // Without JavaScript the button could not copy; .ef-btn sets display, which beats the browser's [hidden].
    // visibility (not display: none) keeps its box, so the text under it does not shift on load.
    const hidden = rule('.cw-copy[hidden]')
    expect(hidden).toMatch(/visibility:\s*hidden/)
    expect(hidden).not.toMatch(/display:\s*none/)
  })

  it("keeps Meridian's hover and pressed fills over the site's own fill of the copy button", () => {
    // .cw-copy.ef-btn is outside Meridian's layer, so its background beats Meridian's :hover and :active.
    expect(rule('.cw-copy.ef-btn:hover')).toMatch(/background:\s*var\(--surface-sunken\)/)
    // Only where a pointer hovers: on touch a :hover stays after a tap.
    expect(css).toMatch(/@media \(hover: hover\) \{\s*\.cw-copy\.ef-btn:hover \{/)
    expect(rule('.cw-copy.ef-btn:active')).toMatch(/background:\s*var\(--state-pressed\)/)
    // Both come after the fill they override.
    expect(css.indexOf('.cw-copy.ef-btn:hover')).toBeGreaterThan(css.indexOf('.cw-copy.ef-btn {'))
    expect(css.indexOf('.cw-copy.ef-btn:active')).toBeGreaterThan(css.indexOf('.cw-copy.ef-btn {'))
  })


  it('gives the copy button a target of 44 px', () => {
    expect(rule('.cw-copy.ef-btn')).toMatch(/min-height:\s*44px/)
    expect(rule('.cw-copy.ef-btn')).toMatch(/min-width:\s*44px/)
  })
})

describe('the focus ring', () => {
  // Meridian 2.17 draws one brand ring on every focusable element. A ring of the site's own beside it would
  // draw a second one, and a box-shadow: none would take Meridian's ring off a Meridian control.
  it("is Meridian's: the site sets no outline or box shadow on focus", () => {
    const focusRules = [...css.matchAll(/([^{}]*:focus-visible[^{}]*)\{([^}]*)\}/g)]
    expect(focusRules.map((m) => m[1].trim())).toEqual([])
  })

  it("comes from the Meridian stylesheet the site imports, so it is not lost with the site's own rule", () => {
    const meridian = withImports(createRequire(import.meta.url).resolve(meridianImport()))
    expect(meridian).toMatch(/:where\(a,[^{]*button[^{]*\):focus-visible\{outline:2px solid var\(--focus-ring-color/)
  })

  it('is drawn in the accent of the site in both themes, the colour of the ring before Meridian 2.17', () => {
    const device = /:root:not\(\[data-theme='light'\]\)\s*\{([^}]*)\}/.exec(media('(prefers-color-scheme: dark)'))?.[1] ?? ''
    for (const dark of [rule("[data-theme='dark']"), device]) {
      expect(dark).toMatch(/--focus-ring-color:\s*var\(--brand-300\)/)
      expect(dark).toMatch(/--cw-accent:\s*var\(--brand-300\)/)
    }
    // Light: Meridian's ring colour is --brand-700, the site's accent. The first --focus-ring-color in
    // Meridian's colours is the light theme's.
    const colors = readFileSync(join(dirname(createRequire(import.meta.url).resolve(meridianImport())), 'tokens/colors.css'), 'utf8')
    expect(/--focus-ring-color:\s*([^;]+);/.exec(colors)?.[1]).toBe('var(--brand-700)')
    expect(rule(':root')).toMatch(/--cw-accent:\s*var\(--brand-700\)/)
  })
})

describe('the footer links', () => {
  it('are spaced by the same token padding on both sides of each word, not by a gap after a 44 px box', () => {
    // A gap after a box with a minimum width leaves a short word (Risk) with more space after it than a
    // long one. Padding on both sides, and no gap, makes every space between two words the same.
    const link = rule('.cw-foot a')
    expect(link).toMatch(/padding-inline:\s*var\(--space-\d+\)/)
    expect(link).toMatch(/justify-content:\s*center/)
    expect(rule('.cw-foot')).toMatch(/column-gap:\s*0\s*;/)
    // The row starts at the text edge of the column: the first word's padding is taken back.
    const pad = /padding-inline:\s*var\((--space-\d+)\)/.exec(link)?.[1]
    expect(rule('.cw-foot')).toContain(`margin-inline: calc(-1 * var(${pad}))`)
  })
})

describe('inline code', () => {
  it('never breaks inside a word, so a flag is not cut at its hyphen', () => {
    expect(rule('.cw-word')).toMatch(/white-space:\s*nowrap/)
  })
})

describe('the colour scheme', () => {
  it('follows the theme the page shows, so scrollbars and form controls match it', () => {
    expect(rule('html')).toMatch(/color-scheme:\s*light\s*;/)
    expect(rule("[data-theme='dark']")).toMatch(/color-scheme:\s*dark\s*;/)
  })

  it('is dark on a dark device when no script set the theme, as Meridian is', () => {
    // Meridian 2.x reads the device's theme when <html> has no data-theme (no JavaScript). The site's own
    // colours follow the same rule, or a light accent and fill would sit on Meridian's dark page.
    const device = /:root:not\(\[data-theme='light'\]\)\s*\{([^}]*)\}/.exec(media('(prefers-color-scheme: dark)'))?.[1] ?? ''
    expect(device).toMatch(/color-scheme:\s*dark\s*;/)
    const names = (block: string) => [...block.matchAll(/(--cw-[\w-]+)\s*:/g)].map((m) => m[1]).sort()
    expect(names(device)).toEqual(names(rule("[data-theme='dark']")))
    expect(names(device).length).toBeGreaterThan(0)
  })

  it('animates the drawing of the grid only when the reader has not asked for less motion', () => {
    const motion = media('(prefers-reduced-motion: no-preference)')
    expect(motion).toMatch(/animation:/)
    expect(css.replace(motion, '')).not.toMatch(/animation:/)
  })
})
