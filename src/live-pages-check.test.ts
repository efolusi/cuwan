import { spawnSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { PAGE_CACHE_CONTROL, RELEASE_FILES as WORKER_FILES, STATIC_CACHE_CONTROL } from "@/lib/page-cache"
import { SECURITY_HEADERS } from "@/lib/security-headers"
import { PATHS } from "@/lib/copy"
import { PAGE_KINDS, pagePath, siteMetadata } from "@/lib/metadata"
// @ts-ignore -- a plain Node script; its types come from its JSDoc.
import { checkLivePages, releaseMeta, PAGE_CACHE_RULE, PAGES, REDIRECTS, RELEASE_FILES, ROUNDS, SECURITY_HEADER_NAMES, SETTLED, INTERVAL_MS, STATIC_CACHE_RULE } from "../scripts/check-live-pages.mjs"

/**
 * The check after a deploy, against a stand-in site: the test says which build (by its release commit) answers each
 * read, the way the version before answers some reads while a new deployment spreads.
 */
const SITE = "https://site.invalid"
const SHA = "0123456789abcdef0123456789abcdef01234567"
const OLD = "f".repeat(40)
const STATIC = "/_next/static/chunks/main-app-6bc450cd98e72890.js"
const WORKFLOW = readFileSync(join(process.cwd(), ".github/workflows/deploy.yml"), "utf8")

type Answer = { release?: string; status?: number; cacheControl?: string; cfCache?: string; fail?: boolean; noMeta?: boolean; noScript?: boolean; setCookie?: string; without?: string }

/** The security headers of an answer, less the one a test leaves out. */
const secured = (a: Answer) => Object.fromEntries(SECURITY_HEADERS.filter(({ key }) => key !== a.without).map(({ key, value }) => [key, value]))

const page = (a: Answer) =>
  new Response(`<!DOCTYPE html><html lang="en"><head>${a.noMeta ? "" : releaseMeta(a.release ?? SHA)}</head><body>${a.noScript ? "" : `<script src="${STATIC}" async=""></script>`}</body></html>`, {
    status: a.status ?? 200,
    headers: {
      ...secured(a),
      "content-type": "text/html; charset=utf-8",
      "cache-control": a.cacheControl ?? PAGE_CACHE_CONTROL,
      ...(a.cfCache ? { "cf-cache-status": a.cfCache } : {}),
      ...(a.setCookie ? { "set-cookie": a.setCookie } : {}),
    },
  })

/** Runs the check; `answer(round, path)` says what the site answers. The round is counted from the reads of /healthz. */
async function run(answer: (round: number, path: string) => Answer, rounds = 6, settled = 2) {
  const lines: string[] = []
  const sleeps: number[] = []
  const urls: string[] = []
  let round = 0
  const fetchFn = async (input: string | URL | Request) => {
    const url = String(input)
    urls.push(url)
    const path = url.slice(SITE.length)
    if (path === "/healthz") round++
    const a = answer(round, path)
    if (a.fail) throw new TypeError("fetch failed", { cause: { code: "ECONNRESET" } })
    if (path === "/healthz") return Response.json({ ok: true, release: a.release ?? SHA })
    if (path === STATIC) {
      return new Response("x", { status: a.status ?? 200, headers: { ...secured(a), "cache-control": a.cacheControl ?? STATIC_CACHE_CONTROL, ...(a.cfCache ? { "cf-cache-status": a.cfCache } : {}) } })
    }
    if (REDIRECTS.includes(path)) return new Response(null, { status: a.status ?? 307, headers: { ...secured(a), location: "/en" } })
    return page(a)
  }
  const result = checkLivePages({
    site: SITE,
    sha: SHA,
    rounds,
    settled,
    intervalMs: 7,
    fetchFn,
    sleep: async (ms: number) => void sleeps.push(ms),
    log: (line: string) => void lines.push(line),
  })
  return { result, lines, sleeps, urls }
}

describe("the check after a deploy", () => {
  it("passes when every read is of the new build, and reads /healthz, every page, every release file, the redirects and a static file each round", async () => {
    const { result, lines, sleeps, urls } = await run(() => ({}))
    await expect(result).resolves.toBeUndefined()
    expect(urls).toHaveLength(6 * (2 + PAGES.length + RELEASE_FILES.length + REDIRECTS.length))
    expect(urls.filter((u) => u === `${SITE}${STATIC}`)).toHaveLength(6)
    expect(urls.every((u) => !u.includes("?"))).toBe(true)
    expect(sleeps).toEqual([7, 7, 7, 7, 7])
    expect(lines.at(-1)).toContain("0 wrong answers before")
  })

  it("passes when the build before answers only in the first rounds, and logs each of those answers", async () => {
    const { result, lines } = await run((round, path) => (round <= 3 && path === "/en" ? { release: OLD } : {}))
    await expect(result).resolves.toBeUndefined()
    expect(lines.filter((l) => l.includes(`/en is the page of build ${OLD}`))).toHaveLength(3)
  })

  it("fails when the build before still answers a plain read at the end", async () => {
    const { result } = await run((round, path) => (round === 5 && path === "/id/risk" ? { release: OLD } : {}))
    await expect(result).rejects.toThrow(`round 5: /id/risk is the page of build ${OLD}`)
  })

  it("fails when /healthz names an older commit at the end", async () => {
    const { result } = await run((round, path) => (round === 6 && path === "/healthz" ? { release: OLD } : {}))
    await expect(result).rejects.toThrow("round 6: /healthz answered")
  })

  it("fails when a page at the end carries no release marker", async () => {
    const { result } = await run((round, path) => (round === 6 && path === "/en/pricing" ? { noMeta: true } : {}))
    await expect(result).rejects.toThrow("round 6: /en/pricing carries no release marker")
  })

  it("takes a failed request or an error answer in the first rounds, and fails on one at the end", async () => {
    const early = await run((round, path) => (round === 1 ? (path === "/en" ? { fail: true } : { status: 404 }) : {}))
    await expect(early.result).resolves.toBeUndefined()
    expect(early.lines.some((l) => l.includes("/en failed: fetch failed (ECONNRESET)"))).toBe(true)
    const late = await run((round, path) => (round === 6 && path === "/id" ? { status: 503 } : {}))
    await expect(late.result).rejects.toThrow("round 6: /id answered 503")
  })

  it("fails when a release file at the end leaves with a shared-cache lifetime, or is not there", async () => {
    const kept = await run((round, path) => (round === 6 && path === "/llms.txt" ? { cacheControl: "s-maxage=31536000" } : {}))
    await expect(kept.result).rejects.toThrow("round 6: /llms.txt lacks the page cache rule: cache-control: s-maxage=31536000")
    const gone = await run((round, path) => (round === 6 && path === "/sitemap.xml" ? { status: 404 } : {}))
    await expect(gone.result).rejects.toThrow("round 6: /sitemap.xml answered 404")
  })

  it("fails at once on a page a Cloudflare cache answered", async () => {
    const { result, urls } = await run((round, path) => (round === 1 && path === "/id" ? { cfCache: "HIT" } : {}))
    await expect(result).rejects.toThrow("/id was answered by a Cloudflare cache: cf-cache-status: HIT")
    expect(urls).toHaveLength(3)
  })

  it("fails when a page at the end sets a cookie: the page's own script remembers the language", async () => {
    const { result } = await run((_round, path) => (path === "/id/docs" ? { setCookie: "lang=id; Path=/" } : {}))
    await expect(result).rejects.toThrow("/id/docs sets a cookie: lang=id; Path=/")
  })

  it("fails when a page at the end leaves with a shared-cache lifetime, as OpenNext sets it", async () => {
    const { result } = await run(() => ({ cacheControl: "s-maxage=31536000, stale-while-revalidate=2592000" }))
    await expect(result).rejects.toThrow("lacks the page cache rule: cache-control: s-maxage=31536000")
  })

  it("fails when the /_next/static file of /en at the end leaves with max-age=0, the assets default", async () => {
    const { result } = await run((round, path) => (round === 6 && path === STATIC ? { cacheControl: PAGE_CACHE_CONTROL } : {}))
    await expect(result).rejects.toThrow(`round 6: ${STATIC} lacks the static cache rule: cache-control: ${PAGE_CACHE_CONTROL}`)
  })

  it("fails when that static file is not there at the end", async () => {
    const { result } = await run((round, path) => (round === 6 && path === STATIC ? { status: 404 } : {}))
    await expect(result).rejects.toThrow(`round 6: ${STATIC} answered 404`)
  })

  it("takes a static file a Cloudflare cache answered: its name is its content", async () => {
    const { result } = await run((_round, path) => (path === STATIC ? { cfCache: "HIT" } : {}))
    await expect(result).resolves.toBeUndefined()
  })

  it("fails when a page, a release file, a redirect or the static file at the end lacks a security header", async () => {
    for (const path of ["/id/risk", "/llms.txt", "/", "/docs", STATIC]) {
      const { result } = await run((round, at) => (round === 6 && at === path ? { without: "X-Frame-Options" } : {}))
      await expect(result, path).rejects.toThrow(`round 6: ${path} lacks security headers: X-Frame-Options`)
    }
  })

  it("fails when an address that redirects answers something else at the end", async () => {
    const { result } = await run((round, path) => (round === 6 && path === "/docs" ? { status: 200 } : {}))
    await expect(result).rejects.toThrow("round 6: /docs answered 200, not a redirect")
  })

  it("fails when /en at the end names no /_next/static file to read", async () => {
    const { result } = await run((round, path) => (round === 6 && path === "/en" ? { noScript: true } : {}))
    await expect(result).rejects.toThrow("round 6: /en names no /_next/static file")
  })

  it("reads for about three minutes and judges the last rounds, and wants the rule the Worker sets", () => {
    expect(ROUNDS * INTERVAL_MS).toBeGreaterThanOrEqual(170_000)
    expect(ROUNDS * INTERVAL_MS).toBeLessThanOrEqual(200_000)
    expect(SETTLED).toBeGreaterThanOrEqual(3)
    expect(SETTLED).toBeLessThan(ROUNDS / 2)
    expect(PAGE_CACHE_RULE.test(PAGE_CACHE_CONTROL)).toBe(true)
    expect(STATIC_CACHE_RULE.test(STATIC_CACHE_CONTROL)).toBe(true)
  })

  it("reads the release marker whatever the attribute order or quotes", async () => {
    // @ts-ignore -- plain Node script.
    const { releaseOf } = await import("../scripts/check-live-pages.mjs")
    expect(releaseOf(`<meta name="release" content="${SHA}"/>`)).toBe(SHA)
    expect(releaseOf(`<meta content='${SHA}' name='release'>`)).toBe(SHA)
    expect(releaseOf('<meta name="release" content="dev">')).toBe("dev")
    expect(releaseOf("<head><title>x</title></head>")).toBeNull()
  })

  it("refuses arguments it cannot use", () => {
    const script = join(process.cwd(), "scripts/check-live-pages.mjs")
    for (const args of [[], ["http://site.invalid", SHA], [SITE, "abc"]]) {
      expect(spawnSync(process.execPath, [script, ...args]).status, args.join(" ")).toBe(2)
    }
  })

  it("runs in the Deploy workflow after the deploy, on the live site, with this commit", () => {
    expect(WORKFLOW).toContain('run: node scripts/check-live-pages.mjs https://cuwan.efolusi.com "$GITHUB_SHA"')
    expect(WORKFLOW.indexOf("check-live-pages.mjs https")).toBeGreaterThan(WORKFLOW.indexOf("opennextjs-cloudflare deploy"))
  })

  it("has a time limit in the workflow: room for every round, but no hour-long wait on reads that hang", () => {
    const limit = /- name: Check that the pages are of this build\n\s+timeout-minutes: (\d+)\n/.exec(WORKFLOW)?.[1]
    expect(limit, "timeout-minutes on the check step").toBeDefined()
    const minutes = Number(limit)
    expect(minutes).toBeGreaterThanOrEqual(3 * Math.ceil(((ROUNDS - 1) * INTERVAL_MS) / 60000))
    expect(minutes).toBeLessThanOrEqual(10)
  })
})

describe("what the check reads", () => {
  it("is every page of the site, in both languages", () => {
    const site = (["en", "id"] as const).flatMap((lang) => [PATHS[lang], ...PAGE_KINDS.map((kind) => pagePath(lang, kind))])
    expect([...PAGES].sort()).toEqual(site.sort())
  })

  it("is every file the Worker gives the page cache rule", () => {
    expect(RELEASE_FILES).toEqual(WORKER_FILES)
  })

  it("is every security header the site sends", () => {
    expect(SECURITY_HEADER_NAMES).toEqual(SECURITY_HEADERS.map(({ key }) => key))
  })

  it("is the release marker the pages of both languages carry", () => {
    for (const lang of ["en", "id"] as const) expect(siteMetadata(lang).other).toEqual({ release: process.env.RELEASE_SHA || "dev" })
  })
})
