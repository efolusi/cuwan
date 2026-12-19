import { type NextRequest, NextResponse } from 'next/server'

const COOKIE = 'lang'
const YEAR = 60 * 60 * 24 * 365

/**
 * Sends a first-time Indonesian visitor from `/` to the Indonesian landing page.
 * A stored language cookie wins over the Cloudflare country guess. `/` has no page
 * of its own, so this is the only thing that answers it. The language of every other
 * page is fixed by its folder (src/app/en, src/app/id), so nothing here sets it.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const onLanguagePath = /^\/(en|id)(?=\/|$)/.exec(pathname)
  if (onLanguagePath) {
    const current = onLanguagePath[1]
    const response = NextResponse.next()
    if (request.cookies.get(COOKIE)?.value !== current) {
      response.cookies.set(COOKIE, current, { maxAge: YEAR, path: '/', sameSite: 'lax' })
    }
    return response
  }

  if (pathname !== '/') return NextResponse.next()

  const stored = request.cookies.get(COOKIE)?.value
  const locale =
    stored === 'en' || stored === 'id'
      ? stored
      : request.headers.get('cf-ipcountry') === 'ID'
        ? 'id'
        : 'en'

  const url = request.nextUrl.clone()
  url.pathname = `/${locale}`
  return NextResponse.redirect(url, 307)
}

export const config = {
  matcher: ['/', '/en/:path*', '/id/:path*'],
}
