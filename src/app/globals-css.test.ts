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
  it('wrap inside their box instead of widening the page', () => {
    const rule = /\.cw-code\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(rule).toMatch(/white-space:\s*pre-wrap/)
    expect(rule).toMatch(/overflow-wrap:\s*anywhere/)
  })
})
