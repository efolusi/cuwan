import { readFileSync } from 'node:fs'
import axe from 'axe-core'
import { describe, expect, it } from 'vitest'
// @ts-ignore -- a plain Node script; its types come from its JSDoc.
import { AXE_TAGS, findings } from '../scripts/axe-check.mjs'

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

  it('pass a page without a violation', () => {
    expect(findings({ passed: 30, violations: [], unsure: [] })).toEqual({ failed: [], noted: [] })
  })
})
