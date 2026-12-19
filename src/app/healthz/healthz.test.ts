import { afterEach, describe, expect, it, vi } from 'vitest'
import { releaseOf } from '../../../next.config'
import { GET, dynamic } from './route'

afterEach(() => vi.unstubAllEnvs())

describe('GET /healthz', () => {
  it('says the site is up and which release it is', async () => {
    vi.stubEnv('RELEASE_SHA', '0123456789abcdef0123456789abcdef01234567')
    const res = GET()
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toMatch(/^application\/json/)
    expect(await res.json()).toEqual({ ok: true, release: '0123456789abcdef0123456789abcdef01234567' })
  })

  it('says dev for a build that did not come from CI', async () => {
    vi.stubEnv('RELEASE_SHA', '')
    expect(await GET().json()).toEqual({ ok: true, release: 'dev' })
  })

  it('is never cached and never indexed, and is rendered on each request', () => {
    // A cached answer would show the old release after a deploy that did not land. Without
    // force-dynamic Next would prerender the route at build time and serve that file for ever.
    expect(dynamic).toBe('force-dynamic')
    const res = GET()
    expect(res.headers.get('cache-control')).toBe('no-store')
    expect(res.headers.get('x-robots-tag')).toBe('noindex')
  })
})

describe('the release marker the build inlines', () => {
  it('is the full commit of a GitHub Actions build', () => {
    const sha = '3f6cfb1a2b3c4d5e6f708192a3b4c5d6e7f80910'
    expect(releaseOf(sha)).toBe(sha)
  })

  it.each([
    ['unset', undefined],
    ['empty', ''],
    ['a short commit', '3f6cfb1'],
    ['upper case', '3F6CFB1A2B3C4D5E6F708192A3B4C5D6E7F80910'],
    ['41 characters', '3f6cfb1a2b3c4d5e6f708192a3b4c5d6e7f809100'],
    ['a branch name', 'refs/heads/main'],
    ['a commit with a newline after it', '3f6cfb1a2b3c4d5e6f708192a3b4c5d6e7f80910\n'],
  ])('is dev when GITHUB_SHA is %s', (_name, value) => {
    expect(releaseOf(value)).toBe('dev')
  })
})
