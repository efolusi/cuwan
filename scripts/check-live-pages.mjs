#!/usr/bin/env node
// The check after a deploy (.github/workflows/deploy.yml): the plain addresses of the site answer with the build
// that was just deployed, and keep doing so.
//
//   node scripts/check-live-pages.mjs <site> <commit>
//
// Every page carries the commit this build ran on in its head, as `<meta name="release" content="<commit>">`
// (siteMetadata in src/lib/metadata.ts), the same commit /healthz reports. So a page tells which build answered it, and one
// check reads it off the page and off /healthz. A new deployment takes a while to reach every Cloudflare
// location, and until then a request may still be answered by the version before, also at 100% of traffic
// (developers.cloudflare.com/workers/versions-and-deployments/version-skew/). Seen on a sister site: one
// /healthz named the new commit while plain reads of a page still came from the build before.
// So the check reads /healthz, every page and every release file ROUNDS times, INTERVAL_MS apart (about 3 minutes), without a query
// string, and logs every wrong answer. An old page, an error or a failed request in the first rounds is the
// deployment still on its way. Any wrong answer in the last SETTLED rounds fails the check: the old build is still
// served at the end. A page a Cloudflare cache answered fails at once, and every page must carry the cache rule of
// src/lib/page-cache.ts.
import { pathToFileURL } from "node:url"

/** The files that change with a release: RELEASE_FILES of src/lib/page-cache.ts, held to it by the same test. */
export const RELEASE_FILES = ["/llms.txt", "/sitemap.xml", "/robots.txt", "/manifest.webmanifest"]
/** Every page of the site in both languages; src/live-pages-check.test.ts holds it to the site's own list. */
export const PAGES = [
  "/en", "/id", "/en/download", "/id/download", "/en/docs", "/id/docs", "/en/pricing", "/id/pricing",
  "/en/risk", "/id/risk", "/en/privacy", "/id/privacy", "/en/terms", "/id/terms",
]
export const PAGE_CACHE_RULE = /^public, max-age=0, must-revalidate$/i
/** Cf-Cache-Status values that mean a Cloudflare cache answered instead of the Worker. */
export const CACHED = ["HIT", "STALE", "UPDATING", "REVALIDATED"]
/** 20 rounds, 9 s apart: about 3 minutes. */
export const ROUNDS = 20
export const INTERVAL_MS = 9000
/** The last rounds, in which every answer must be of the deployed build. */
export const SETTLED = 5
const REQUEST_TIMEOUT_MS = 20000

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** The release marker a page carries in its head, as this site writes it: `<meta name="release" content="<sha>">`. */
export const releaseMeta = (sha) => `<meta name="release" content="${sha}"/>`

/**
 * The commit a page says it is of, read from its `<meta name="release" content="...">`, tolerant of attribute
 * order and of single or double quotes; null when the page carries no such marker.
 */
export function releaseOf(body) {
  const tag = /<meta\b[^>]*\bname=["']release["'][^>]*>/i.exec(body)?.[0]
  if (!tag) return null
  return /\bcontent=["']([0-9a-f]{40}|dev)["']/i.exec(tag)?.[1] ?? null
}

class CachedError extends Error {}

/** What is wrong with one answer, as a phrase that follows the path; '' when nothing is. */
async function judge(fetchFn, site, path, sha) {
  let response
  let body
  try {
    response = await fetchFn(`${site}${path}`, { redirect: "manual", signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
    body = await response.text()
  } catch (error) {
    const cause = error?.cause?.code ?? error?.cause?.message
    return `failed: ${error?.message ?? error}${cause ? ` (${cause})` : ""}`
  }
  if (path === "/healthz") {
    if (!response.ok) return `answered ${response.status}`
    return body.includes(`"release":"${sha}"`) ? "" : `answered ${body.slice(0, 120)}`
  }
  const cached = (response.headers.get("cf-cache-status") ?? "").toUpperCase()
  if (CACHED.includes(cached)) throw new CachedError(`${path} was answered by a Cloudflare cache: cf-cache-status: ${cached}`)
  if (response.status !== 200) return `answered ${response.status}`
  // A release file is no page and carries no marker: only its answer and its cache rule are read.
  if (!RELEASE_FILES.includes(path)) {
    const release = releaseOf(body)
    if (release !== sha) return release ? `is the page of build ${release}` : "carries no release marker"
  }
  const rule = response.headers.get("cache-control") ?? ""
  return PAGE_CACHE_RULE.test(rule) ? "" : `lacks the page cache rule: cache-control: ${rule}`
}

/**
 * Checks that `site` serves the build of commit `sha`. Throws an Error that names every wrong answer of the last
 * SETTLED rounds, or the first page a Cloudflare cache answered.
 * @param {{ site: string, sha: string, rounds?: number, settled?: number, intervalMs?: number,
 *   fetchFn?: typeof fetch, sleep?: (ms: number) => Promise<unknown>, log?: (line: string) => void }} options
 */
export async function checkLivePages({
  site,
  sha,
  rounds = ROUNDS,
  settled = SETTLED,
  intervalMs = INTERVAL_MS,
  fetchFn = fetch,
  sleep = wait,
  log = console.log,
}) {
  const late = []
  let early = 0
  for (let round = 1; round <= rounds; round++) {
    for (const path of ["/healthz", ...PAGES, ...RELEASE_FILES]) {
      const problem = await judge(fetchFn, site, path, sha)
      if (!problem) continue
      log(`round ${round} of ${rounds}: ${path} ${problem}`)
      if (round > rounds - settled) late.push(`round ${round}: ${path} ${problem}`)
      else early++
    }
    if (round < rounds) await sleep(intervalMs)
  }
  if (late.length > 0) {
    throw new Error(`wrong answers in the last ${settled} of ${rounds} rounds:\n${late.join("\n")}`)
  }
  log(`every page is of commit ${sha} in the last ${settled} of ${rounds} rounds; ${early} wrong answers before`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [site, sha] = process.argv.slice(2)
  if (!/^https:\/\/[^/]+$/.test(site ?? "") || !/^[0-9a-f]{40}$/.test(sha ?? "")) {
    console.error("usage: node scripts/check-live-pages.mjs <https://host> <40-character commit>")
    process.exit(2)
  }
  checkLivePages({ site, sha }).catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
