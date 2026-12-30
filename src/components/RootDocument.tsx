import type { ReactNode } from 'react'
import '@/app/globals.css'
import type { Locale } from '@/lib/copy'
import { LanguageMemory } from './client/LanguageMemory'

/**
 * The <html> of every page. A root layout is a file, not a request: src/app/en and
 * src/app/id each pass their own language, so the language is part of the
 * prerendered page and nothing has to look at the request to write it.
 *
 * public/theme.js sets `data-theme` on <html> before the body paints, so the server HTML (no
 * data-theme) and the document differ on that one attribute: hence suppressHydrationWarning. It is a
 * file of the site, not an inline script, because the policy allows inline scripts for Next's page data only.
 *
 * The skip link is the first thing of the header (Meridian's SiteHeader), so it is not here.
 *
 * LanguageMemory stores the page's language in the `lang` cookie from the page's own script file, so no page
 * answer carries a Set-Cookie and the root picker finds the reader's choice.
 *
 * `data-page-transition="off"`: Meridian fades every same-origin change of page; a link here opens its page at once.
 */
export function RootDocument({ lang, children }: { lang: Locale; children: ReactNode }) {
  return (
    <html lang={lang} data-page-transition="off" suppressHydrationWarning>
      <head>
        <script src="/theme.js"></script>
      </head>
      <body suppressHydrationWarning>
        {children}
        <LanguageMemory lang={lang} />
      </body>
    </html>
  )
}
