import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// The unit suite has no browser, so it cannot measure a button. The fit was measured in headless
// Chromium at 320, 360, 390 and 1280 px in both languages (every button inside its column); this
// test pins the rule that makes it fit, so it is not dropped by accident.
const css = readFileSync('src/app/globals.css', 'utf8')

/** The text between the braces of `@media (max-width: <px>px) { ... }`. */
function phoneBlock(px: number): string {
  const start = css.indexOf(`@media (max-width: ${px}px) {`)
  expect(start, `no @media (max-width: ${px}px) block`).toBeGreaterThanOrEqual(0)
  let depth = 0
  for (let i = css.indexOf('{', start); i < css.length; i++) {
    if (css[i] === '{') depth++
    if (css[i] === '}' && --depth === 0) return css.slice(css.indexOf('{', start) + 1, i)
  }
  throw new Error('unbalanced braces')
}

/** The text of every `@media <query> { ... }` block, joined. */
function mediaBlocks(query: string): string {
  const found: string[] = []
  for (let at = css.indexOf(`@media ${query} {`); at >= 0; at = css.indexOf(`@media ${query} {`, at + 1)) {
    let depth = 0
    for (let i = css.indexOf('{', at); i < css.length; i++) {
      if (css[i] === '{') depth++
      if (css[i] === '}' && --depth === 0) {
        found.push(css.slice(css.indexOf('{', at) + 1, i))
        break
      }
    }
  }
  expect(found.length, `no @media ${query} block`).toBeGreaterThan(0)
  return found.join('\n')
}

describe('the call-to-action buttons on a phone', () => {
  const rule = /\.cw-actions \.cw-btn\s*\{([^}]*)\}/.exec(phoneBlock(640))?.[1] ?? ''

  it('are as wide as their column, so a long label wraps inside the button', () => {
    expect(rule).toMatch(/width:\s*100%/)
  })

  it('keep a padded box that grows with the label', () => {
    expect(rule).toMatch(/padding-block:/)
    expect(rule).not.toMatch(/white-space:\s*nowrap/)
    expect(rule).not.toMatch(/(?<!-)height:\s*\d/)
  })
})

describe('the header button', () => {
  it('keeps its own label colour inside .cw-nav, which paints every link muted', () => {
    // `.cw-nav a` (specificity 0,1,1) beats `.cw-btn--primary` (0,1,0): without this rule the label was
    // measured at 1.4:1 on the brand fill in light mode.
    const rule = /\.cw-nav a\.cw-btn--primary,\s*\.cw-nav a\.cw-btn--primary:hover\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(rule).toMatch(/color:\s*var\(--brand-50\)/)
  })
})

describe('commands', () => {
  const rule = /\.cw-code\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''

  it('wrap between words, and scroll inside their box when one word is too wide', () => {
    expect(rule).toMatch(/white-space:\s*pre-wrap/)
    expect(rule).toMatch(/overflow-x:\s*auto/)
  })

  it('never break inside a word, so a flag is not cut at its hyphen', () => {
    // `overflow-wrap: anywhere` was measured to cut `--dry-run` and `--venue` at 320 to 390 px.
    expect(rule).not.toMatch(/overflow-wrap:\s*anywhere/)
    expect(rule).not.toMatch(/word-break:\s*break-all/)
    const word = /\.cw-word\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(word).toMatch(/white-space:\s*nowrap/)
  })

  it('give each command line a block with a hanging indent, so a wrapped line does not look like a new command', () => {
    // Measured at 320 px: without it the second line of a long command started at the left edge, like the next one.
    // The prompt is "$ ", two characters wide in the mono face, so the wrapped line starts under the command.
    const line = /\.cw-line\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(line).toMatch(/display:\s*block/)
    expect(line).toMatch(/padding-left:\s*2ch/)
    expect(line).toMatch(/text-indent:\s*-2ch/)
  })

  it('keep the prompt out of a copied command', () => {
    expect(/\.cw-prompt\s*\{([^}]*)\}/.exec(css)?.[1] ?? '').toMatch(/user-select:\s*none/)
  })

  it('sit in grid tracks that may shrink, so a wide word scrolls in its box and not the page', () => {
    // A bare `1fr` track has an automatic minimum of its content: the page would widen.
    expect(/\.cw-cmd\s*\{([^}]*)\}/.exec(css)?.[1] ?? '').toMatch(/min-width:\s*0/)
    for (const name of ['cw-hero', 'cw-do', 'cw-install']) {
      const base = new RegExp(`\\.${name}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? ''
      expect(base, name).toMatch(/grid-template-columns:\s*minmax\(0,\s*1fr\)/)
    }
    // The two-column rules of a wide screen keep the same minimum.
    expect(mediaBlocks('(min-width: 900px)')).toMatch(/\.cw-do\s*\{[^}]*minmax\(0,\s*1fr\)\s+minmax\(0,\s*1\.1fr\)/)
    expect(mediaBlocks('(min-width: 900px)')).toMatch(/\.cw-install\s*\{[^}]*minmax\(0,\s*1fr\)\s+minmax\(0,\s*1\.1fr\)/)
    expect(mediaBlocks('(min-width: 900px)')).toMatch(/\.cw-hero\s*\{[^}]*minmax\(0,\s*1\.1fr\)\s+minmax\(0,\s*0\.9fr\)/)
  })
})

describe('the colour scheme', () => {
  it('is light only, as the page is: no dark scrollbars or form controls above a light page', () => {
    expect(/html\s*\{([^}]*)\}/.exec(css)?.[1] ?? '').toMatch(/color-scheme:\s*light\s*;/)
  })
})
