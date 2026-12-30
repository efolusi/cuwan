import { chooseLanguage, guessRedirectHeaders } from '@efolusi/meridian/lang'
import { type NextRequest, NextResponse } from 'next/server'
import { PAGE_PATHS } from '@/lib/copy'

/** The old English addresses without a language prefix: `/docs`, `/pricing` and the rest of PAGE_PATHS. */
const OLD_PAGES = new Set<string>(PAGE_PATHS.filter(Boolean))

/**
 * Addresses by scheme B. `/` is only the picker: a 307 to the language Meridian's one rule picks (the `lang`
 * cookie, then the browser's Accept-Language, then the Cloudflare country, then English), with
 * `Cache-Control: private, no-store` because it depends on the reader. An old address without a prefix, such as
 * `/pricing`, was an English page: it answers a permanent 308 to the same page under /en, the same for everyone.
 * Pages under /en and /id never redirect and never set a cookie, so this runs only for the addresses above: the
 * page's own script remembers its language (src/components/client/LanguageMemory.tsx).
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (OLD_PAGES.has(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = `/en${pathname}`
    return NextResponse.redirect(url, 308)
  }

  if (pathname !== '/') return NextResponse.next()

  const { lang } = chooseLanguage(request)
  const url = request.nextUrl.clone()
  url.pathname = `/${lang}`
  const response = NextResponse.redirect(url, 307)
  for (const [name, value] of Object.entries(guessRedirectHeaders())) response.headers.set(name, value)
  return response
}

// Next reads the matcher as written, so it lists PAGE_PATHS by hand; middleware.test.ts keeps the two equal.
export const config = {
  matcher: ['/', '/download', '/docs', '/pricing', '/compare', '/risk', '/privacy', '/terms'],
}
