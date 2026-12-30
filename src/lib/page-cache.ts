/**
 * How long a cache between the visitor and the Worker may keep a page. OpenNext answers a prerendered page with
 * `s-maxage=31536000, stale-while-revalidate=2592000` (its cache interception, `computeCacheControl`): a shared
 * cache may then keep the old page for a year after a deploy. A page of this site is small and the Worker answers
 * it from its own static assets, so keeping it gains nothing: every cache asks again, and a deploy is seen at once.
 *
 * Files under /_next/static do not pass through the Worker: the static assets answer them, with the rule of
 * public/_headers (STATIC_CACHE_CONTROL). Their names change with each build that changes them, so a browser keeps
 * them a year and does not ask again. The files of public/ keep their names and the assets' default, `max-age=0`.
 *
 * Cloudflare keeps no copy of a Worker's answer (no Cf-Cache-Status on a page). A page that is still the old one
 * in the first minutes after a deploy comes from the version before, which a location still runs until the new
 * deployment has reached it (version skew). The check after a deploy waits that out and fails when an old page is
 * still answered at its end (scripts/check-live-pages.mjs).
 */
export const PAGE_CACHE_CONTROL = 'public, max-age=0, must-revalidate'

/** The rule of public/_headers for the files under /_next/static. */
export const STATIC_CACHE_CONTROL = 'public, max-age=31536000, immutable'

/** Files that are no page but change with a release, so they leave with the same rule. */
export const RELEASE_FILES = ['/llms.txt', '/llms-full.txt', '/.well-known/agent-skills/index.json', '/.well-known/agent-skills/cuwan/SKILL.md', '/sitemap.xml', '/robots.txt', '/manifest.webmanifest']

/**
 * The addresses whose every answer takes the page rule: the pages (a path without a file extension, but not the
 * health route, which says `no-store` itself), the files of RELEASE_FILES and the share pictures under /og/, whose
 * names stay the same when the picture changes. The path decides, not the content type: a 304 Not Modified names
 * none and OpenNext sends it with `s-maxage=31536000`, and a cache that revalidates takes the rule of the 304.
 */
const takesPageRule = (path: string) =>
  RELEASE_FILES.includes(path) || path.startsWith('/og/') || (path !== '/healthz' && !/\.[^/]*$/.test(path))

/**
 * An answer for an address of takesPageRule, and a page or RSC payload at any other (the 404 of a path with a dot),
 * leaves with PAGE_CACHE_CONTROL; anything else as it is. An answer that already says `private` keeps its rule: the
 * middleware's 307 from an address without a language depends on the reader (`private, no-store`).
 */
export function withPageCache(response: Response, path: string): Response {
  if (/\bprivate\b/.test(response.headers.get('cache-control') ?? '')) return response
  const type = response.headers.get('content-type') ?? ''
  const page = type.startsWith('text/html') || type.startsWith('text/x-component')
  if (!page && !takesPageRule(path)) return response
  const headers = new Headers(response.headers)
  headers.set('Cache-Control', PAGE_CACHE_CONTROL)
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}
