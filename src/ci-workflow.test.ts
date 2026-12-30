import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Each step of a job starts with six spaces and a dash.
const stepsOf = (file: string) => readFileSync(file, 'utf8').split(/\n(?= {6}- )/)

describe.each(['.github/workflows/ci.yml', '.github/workflows/deploy.yml'])('%s', (file) => {
  const uses = stepsOf(file).filter((step) => /uses:/.test(step))

  it('keeps no token on disk after a checkout', () => {
    const checkouts = uses.filter((step) => /uses:\s*actions\/checkout@/.test(step))
    expect(checkouts.length).toBeGreaterThan(0)
    for (const step of checkouts) expect(step).toMatch(/^\s+persist-credentials:\s*false$/m)
  })

  it('pins every action by its full commit', () => {
    for (const step of uses) expect(step).toMatch(/uses:\s*[\w./-]+@[0-9a-f]{40}\s+# v\d/)
  })
})

describe('the Deploy workflow', () => {
  it('takes no package from a cache', () => {
    const node = stepsOf('.github/workflows/deploy.yml').find((step) => /uses:\s*actions\/setup-node@/.test(step)) ?? ''
    expect(node).toMatch(/^\s+package-manager-cache:\s*false$/m)
    expect(node).not.toMatch(/^\s+cache:/m)
  })
})

describe('the CI workflow', () => {
  const steps = stepsOf('.github/workflows/ci.yml')
  const at = (pattern: RegExp) => steps.findIndex((step) => pattern.test(step))

  it('fails, not skips, the tests against the command line when its checkout is missing', () => {
    expect(steps[at(/run:\s*pnpm test\b/)]).toMatch(/^\s+CUWAN_REQUIRE_CLI:\s*'1'$/m)
  })

  it('checks the build of Next and then the Worker build', () => {
    const next = at(/run:\s*pnpm run check:build\b(?![\s\S]*CUWAN_BUILD_DIR)/)
    const build = at(/run:\s*pnpm exec opennextjs-cloudflare build\b/)
    const worker = at(/run:\s*pnpm run check:build\n\s+env:\n\s+CUWAN_BUILD_DIR:\s*\.open-next\b/)
    expect(next).toBeGreaterThan(at(/run:\s*pnpm run build\b/))
    expect(build).toBeGreaterThan(next)
    expect(worker).toBeGreaterThan(build)
  })
})

describe('package.json', () => {
  it('names no version: the tag is the version of the site', () => {
    expect(JSON.parse(readFileSync('package.json', 'utf8'))).not.toHaveProperty('version')
  })
})
