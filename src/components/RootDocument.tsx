import type { ReactNode } from 'react'
import '@/app/globals.css'
import { copy, type Locale } from '@/lib/copy'

/**
 * The <html> of every page. A root layout is a file, not a request: src/app/en and
 * src/app/id each pass their own language, so the language is part of the
 * prerendered page and nothing has to look at the request to write it.
 */
export function RootDocument({ lang, children }: { lang: Locale; children: ReactNode }) {
  return (
    <html lang={lang} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <a className="cw-skip" href="#main">
          {copy[lang].skip}
        </a>
        {children}
      </body>
    </html>
  )
}
