import { chooseLanguage, guessRedirectHeaders, languageCookie } from '@efolusi/meridian/lang'
import { type NextRequest, NextResponse } from 'next/server'
import { PAGE_PATHS } from '@/lib/copy'

/** The pages without their language prefix: `/` and `/docs`, `/pricing` and the rest of PAGE_PATHS. */
const BARE_PAGES = new Set<string>(PAGE_PATHS.map((p) => p || '/'))

/**
 * The language of an address without one. A page has no address of its own without a language: `/` and `/docs`
 * are answered here, with a 307 to the same page under the language Meridian's one rule picks (the `lang` cookie,
 * then the browser's Accept-Language, then the Cloudflare country, then English). The 307 depends on the reader, so
 * it says `Cache-Control: private, no-store`. Reading a page under /en or /id stores that language in the cookie;
 * the language switch is a plain link to the same page in the other language.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const onLanguagePath = /^\/(en|id)(?=\/|$)/.exec(pathname)
  if (onLanguagePath) {
    const current = onLanguagePath[1]
    const response = NextResponse.next()
    if (request.cookies.get('lang')?.value !== current) response.headers.append('Set-Cookie', languageCookie(current))
    return response
  }

  if (!BARE_PAGES.has(pathname)) return NextResponse.next()

  const { lang } = chooseLanguage(request)
  const url = request.nextUrl.clone()
  url.pathname = `/${lang}${pathname === '/' ? '' : pathname}`
  const response = NextResponse.redirect(url, 307)
  for (const [name, value] of Object.entries(guessRedirectHeaders())) response.headers.set(name, value)
  return response
}

// Next reads the matcher as written, so it lists PAGE_PATHS by hand; middleware.test.ts keeps the two equal.
export const config = {
  matcher: ['/', '/download', '/docs', '/pricing', '/compare', '/risk', '/privacy', '/terms', '/en/:path*', '/id/:path*'],
}
