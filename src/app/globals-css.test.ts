import { readFileSync } from 'node:fs'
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

  it('animates the drawing of the grid only when the reader has not asked for less motion', () => {
    const motion = media('(prefers-reduced-motion: no-preference)')
    expect(motion).toMatch(/animation:/)
    expect(css.replace(motion, '')).not.toMatch(/animation:/)
  })
})
