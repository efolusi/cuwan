/**
 * How long a cache between the visitor and the Worker may keep a page. OpenNext answers a prerendered page with
 * `s-maxage=31536000, stale-while-revalidate=2592000` (its cache interception, `computeCacheControl`): a shared
 * cache may then keep the old page for a year after a deploy. A page of this site is small and the Worker answers
 * it from its own static assets, so keeping it gains nothing: every cache asks again, and a deploy is seen at once.
 * Files under /_next/static do not pass through the Worker; their names change with their content.
 *
 * Cloudflare keeps no copy of a Worker's answer (no Cf-Cache-Status on a page). A page that is still the old one
 * in the first minutes after a deploy comes from the version before, which a location still runs until the new
 * deployment has reached it (version skew). The check after a deploy waits that out and fails when an old page is
 * still answered at its end (scripts/check-live-pages.mjs).
 */
export const PAGE_CACHE_CONTROL = 'public, max-age=0, must-revalidate'

/** Files that are no page but change with a release, so they leave with the same rule. */
const RELEASE_FILES = ['/llms.txt', '/sitemap.xml', '/robots.txt', '/manifest.webmanifest']

/**
 * A page (HTML, or the RSC payload a link prefetches) and the files of RELEASE_FILES leave with PAGE_CACHE_CONTROL;
 * anything else as it is.
 */
export function withPageCache(response: Response, path: string): Response {
  const type = response.headers.get('content-type') ?? ''
  const page = type.startsWith('text/html') || type.startsWith('text/x-component')
  if (!page && !RELEASE_FILES.includes(path)) return response
  const headers = new Headers(response.headers)
  headers.set('Cache-Control', PAGE_CACHE_CONTROL)
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}
