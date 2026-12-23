import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

/*
 * A deploy never goes backwards. The Deploy workflow runs scripts/check-deploy.sh before it deploys a tag, and the
 * script refuses a tag whose commit is older than the commit /healthz says is live. The script is a copy of
 * starter/tools/check-deploy.sh of the 2ndBrain kit (sgnd/2ndBrain at bed2e40), taken as it is: a change to it
 * comes from the kit, so its hash is pinned here.
 */
const workflow = readFileSync('.github/workflows/deploy.yml', 'utf8')
const steps = workflow.split(/\n(?= {6}- )/)
const SCRIPT = resolve('scripts/check-deploy.sh')

describe('the Deploy workflow', () => {
  const check = steps.findIndex((step) => /sh scripts\/check-deploy\.sh "\$GITHUB_REF_NAME" --live-file live\.txt \$\{ROLLBACK:\+"\$ROLLBACK"\}/.test(step))
  const deploy = steps.findIndex((step) => /opennextjs-cloudflare deploy/.test(step))

  it('checks out the whole history and every tag, without keeping the token', () => {
    const checkout = steps.find((step) => /uses:\s*actions\/checkout@/.test(step)) ?? ''
    expect(checkout).toMatch(/fetch-depth:\s*0/)
    expect(checkout).toMatch(/persist-credentials:\s*false/)
  })

  it('runs the check right before the deploy, after the build, and never after it', () => {
    expect(check).toBeGreaterThan(-1)
    expect(deploy).toBeGreaterThan(-1)
    expect(deploy - check).toBe(1)
    expect(steps.findIndex((step) => /opennextjs-cloudflare build/.test(step))).toBeLessThan(check)
  })

  it('reads the live commit from /healthz of the site, and lets only a run started by hand name it or roll back', () => {
    const step = steps[check]
    expect(step).toContain('curl -fsS --retry 3 https://cuwan.efolusi.com/healthz')
    expect(step).toMatch(/\[ "\$GITHUB_EVENT_NAME" = workflow_dispatch \]/)
    expect(step).toContain("ROLLBACK: ${{ inputs.rollback && '--rollback' || '' }}")
    // The deploy secret is not in the step that runs the check.
    expect(step).not.toMatch(/CLOUDFLARE_API_TOKEN/)
  })

  it('carries the kit script unchanged', () => {
    const hash = createHash('sha256').update(readFileSync(SCRIPT)).digest('hex')
    expect(hash).toBe('2f6a6d04bb06de25a01480d446a32ce733e346f091f4f3dc21ba8188b8ab555e')
  })
})

describe.skipIf(process.platform === 'win32')('scripts/check-deploy.sh', () => {
  // A small history: v1 then v2, each a commit on one line.
  const dir = mkdtempSync(join(tmpdir(), 'cuwan-deploy-'))
  const git = (...args: string[]) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim()
  git('init', '-q')
  git('-c', 'user.email=test@localhost', '-c', 'user.name=test', 'commit', '-q', '--allow-empty', '-m', 'one')
  git('tag', 'v1')
  git('-c', 'user.email=test@localhost', '-c', 'user.name=test', 'commit', '-q', '--allow-empty', '-m', 'two')
  git('tag', 'v2')
  const v1 = git('rev-parse', 'v1')
  const v2 = git('rev-parse', 'v2')
  afterAll(() => rmSync(dir, { recursive: true, force: true }))

  const run = (...args: string[]) => {
    try {
      return { code: 0, out: execFileSync('sh', [SCRIPT, ...args], { cwd: dir, encoding: 'utf8', stdio: 'pipe', env: { ...process.env, GITHUB_ACTIONS: '' } }) }
    } catch (e) {
      const err = e as { status: number; stderr: string }
      return { code: err.status, out: err.stderr }
    }
  }

  it('passes a tag newer than the live commit, and the live commit itself', () => {
    expect(run('v2', v1).out).toMatch(/^DEPLOY OK v2 /)
    expect(run('v2', v2).code).toBe(0)
  })

  it('refuses a tag older than the live commit', () => {
    const r = run('v1', v2)
    expect(r.code).toBe(1)
    expect(r.out).toMatch(/older than the commit live now/)
  })

  it('refuses an empty live file, as /healthz that does not answer leaves one, and never reads it as none', () => {
    writeFileSync(join(dir, 'live.txt'), '')
    expect(run('v2', '--live-file', 'live.txt').code).toBe(1)
    writeFileSync(join(dir, 'live.txt'), 'dev\n')
    expect(run('v2', '--live-file', 'live.txt').code).toBe(1)
    writeFileSync(join(dir, 'live.txt'), `${v1}\n`)
    expect(run('v2', '--live-file', 'live.txt').code).toBe(0)
  })
})
