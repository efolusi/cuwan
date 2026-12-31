import { readFileSync } from 'node:fs'
import axe from 'axe-core'
import { describe, expect, it } from 'vitest'
// @ts-ignore -- a plain Node script; its types come from its JSDoc.
import { AXE_TAGS, findings, KNOWN } from '../scripts/axe-check.mjs'

const violation = (id: string, impact: string) => ({ id, impact, help: 'help', nodes: ['main > p'], why: 'why' })

describe('the rules of the accessibility check', () => {
  it('are WCAG 2.0, 2.1 and 2.2, levels A and AA, by names axe-core knows', () => {
    expect(AXE_TAGS).toEqual(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    // A name axe-core does not know selects no rule, so a page would pass on nothing.
    for (const tag of AXE_TAGS) expect(axe.getRules([tag]).length, tag).toBeGreaterThan(0)
  })

  it('come from one exact version of axe-core', () => {
    expect(JSON.parse(readFileSync('package.json', 'utf8')).devDependencies['axe-core']).toBe('4.14.1')
  })

  it('fail on serious and critical, and only print the rest', () => {
    const { failed, noted } = findings({
      passed: 9,
      violations: [violation('a', 'critical'), violation('b', 'serious'), violation('c', 'moderate'), violation('d', 'minor')],
      unsure: ['color-contrast'],
    })
    expect(failed.map((line: string) => line.split(':')[0])).toEqual(['[critical] a', '[serious] b'])
    expect(failed[0]).toContain('main > p')
    expect(noted).toHaveLength(3)
    expect(noted[2]).toBe('could not decide: color-contrast')
  })

  it('let one known result of the language button through, only there and only with the Meridian that has it', () => {
    const language = '.ef-header-tools > .ef-header-tools__language[data-slot="header-language"]'
    const result = (id: string, nodes: string[]) => findings({ passed: 9, violations: [{ ...violation(id, 'serious'), nodes }], unsure: [] })
    expect(result('label-content-name-mismatch', [language])).toMatchObject({ failed: [], noted: [expect.stringContaining('label-content-name-mismatch')] })
    expect(result('label-content-name-mismatch', [language, 'main > a']).failed).toHaveLength(1)
    expect(result('label-content-name-mismatch', [`${language} > a`]).failed).toHaveLength(1)
    expect(result('color-contrast', [language]).failed).toHaveLength(1)
    expect(JSON.parse(readFileSync('package.json', 'utf8')).dependencies['@efolusi/meridian'], 'another Meridian: remove KNOWN').toBe(KNOWN.meridian)
  })

  it('run in the look check on every page, in both themes, at each width', () => {
    const look = readFileSync('scripts/check-look.mjs', 'utf8')
    const loop = /\nfor \(const width of WIDTHS\) for \(const theme of THEMES\) for \(const path of HEADER_PAGES\) \{\n([\s\S]*?)\n\}\n/.exec(look)?.[1] ?? ''
    expect(loop).toContain('evaluate(runAxe, AXE_TAGS)')
    expect(loop).toContain('check(at === path,')
    expect(loop).toContain('for (const text of failed) check(false,')
    expect(look).toContain("const THEMES = ['light', 'dark']")
    expect(look).toContain(': [390, 1280]')
    expect(look).toContain("[...PAGES, '/en/privacy', '/id/privacy', '/en/terms', '/id/terms']")
  })

  it('pass a page without a violation', () => {
    expect(findings({ passed: 30, violations: [], unsure: [] })).toEqual({ failed: [], noted: [] })
  })
})
