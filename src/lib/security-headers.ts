/**
 * The Content-Security-Policy of the site, one value for every response.
 *
 * Every page is prerendered, so there is no request to mint a nonce for. Next writes its page data
 * into the page as inline scripts (`self.__next_f.push(...)`), and those need `'unsafe-inline'` in
 * `script-src`. What that costs is bounded: the site has no sign-in, no input that is written back
 * into a page, no request to an API and no cookie but the language choice, so an injected script
 * would have nothing to read and nowhere to send it. `script-src-attr 'none'` still refuses inline
 * event handlers, and nothing else is open: no framing, no other origin for scripts, styles,
 * fonts, images or requests, no plugin, no changed base address, no form sent elsewhere.
 *
 * What a page loads, and which directive lets it:
 * - scripts: the chunks under /_next/static (`'self'`) and Next's inline data scripts (`'unsafe-inline'`);
 * - styles: three stylesheets under /_next/static, linked, none inline (`style-src 'self'`);
 * - fonts: five woff2 files under /_next/static/media (`font-src 'self'`);
 * - images: the favicon, /icon.svg (`img-src 'self'`); the social cards are only named in <meta>;
 * - requests: none from the page itself; Next fetches page data from the same origin (`connect-src 'self'`).
 *
 * static.cloudflareinsights.com and cloudflareinsights.com belong to Cloudflare Web Analytics, which
 * is on: Cloudflare adds its beacon to the HTML, so both hosts must be allowed. The privacy notice names it
 * (src/lib/legal.test.ts).
 *
 * Tests pin every directive (src/next-config.test.ts) and fail when a page would need more than
 * this allows (src/csp.test.ts). `pnpm run check:build` reads the same policy from a build.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "script-src-attr 'none'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ')

/**
 * Sent with every response of the site, in three places, because no one of them sees every response:
 * - next.config.ts gives them to what the Next routing layer answers: pages, the 404, /healthz;
 * - worker.ts adds them (withSecurityHeaders) to what leaves before that layer: the redirects of `/` and old addresses;
 * - public/_headers gives them to the static files, which never reach the Worker (src/lib/security-headers.test.ts
 *   holds that file to this list).
 */
export const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CONTENT_SECURITY_POLICY },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Older browsers ignore frame-ancestors; this one they read.
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
]

/** The answer with every header of SECURITY_HEADERS it does not carry yet; one that carries them all is left as it is. */
export function withSecurityHeaders(response: Response): Response {
  const missing = SECURITY_HEADERS.filter(({ key }) => !response.headers.has(key))
  if (missing.length === 0) return response
  const headers = new Headers(response.headers)
  for (const { key, value } of missing) headers.set(key, value)
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}
