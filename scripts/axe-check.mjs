// The rules of the automatic accessibility check that scripts/check-look.mjs runs in its Chrome on every page.
// The site's browser check drives Chrome over the DevTools protocol, not Playwright, so it takes axe-core itself (a
// pinned development dependency), loads its script into the page and runs it there.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

/** The script a page loads: the package's own minified build. */
export const AXE_SOURCE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
/** WCAG 2.0, 2.1 and 2.2, levels A and AA. */
export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const FAILING = ['serious', 'critical']
/**
 * One result that is printed and does not fail. axe-core leaves out text in parentheses when it compares a name with
 * the text on the control, so it does not see that "Bahasa Indonesia (ID)" holds the "ID" on the language button.
 * Meridian 2.22 names it "ID, Bahasa Indonesia": remove this with that upgrade (src/axe-check.test.ts asks for it).
 */
export const KNOWN = { rule: 'label-content-name-mismatch', part: '.ef-header-tools__language', meridian: '2.21.0' }

/**
 * @typedef {{ id: string, impact: string | null, help: string, nodes: string[], why: string }} Violation
 * @typedef {{ passed: number, violations: Violation[], unsure: string[] }} AxeResult
 */

/**
 * Runs inside the page, so it uses nothing from this file but its argument.
 * @param {string[]} tags
 * @returns {Promise<AxeResult>}
 */
export const runAxe = async (tags) => {
  const r = await window['axe'].run(document, { runOnly: { type: 'tag', values: tags } })
  return {
    passed: r.passes.length,
    violations: r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => n.target.join(' ')), why: (v.nodes[0]?.failureSummary ?? '').split('\n').slice(1).join(' ').trim() })),
    unsure: r.incomplete.map((v) => v.id),
  }
}

/**
 * What fails the check and what is only printed, one line per rule.
 * @param {AxeResult} result
 */
export function findings({ violations, unsure }) {
  const line = (v) => `[${v.impact}] ${v.id}: ${v.help}; ${v.nodes.length} element(s): ${v.nodes.slice(0, 5).join(', ')}; ${v.why}`
  const known = (v) => v.id === KNOWN.rule && v.nodes.every((node) => node.split(' > ').at(-1).startsWith(KNOWN.part))
  const fails = (v) => FAILING.includes(v.impact) && !known(v)
  return {
    failed: violations.filter(fails).map(line),
    noted: [...violations.filter((v) => !fails(v)).map(line), ...(unsure.length ? [`could not decide: ${unsure.join(', ')}`] : [])],
  }
}
