import type { Locale } from '@/lib/copy'
import { pageJsonLd, serialiseJsonLd, type Page } from '@/lib/json-ld'

/**
 * The structured data of one page, in the served HTML: a reader that runs no script still sees it. A JSON
 * block is data the browser never runs, so the Content-Security-Policy's script rules do not apply to it.
 */
export function JsonLd({ lang, page }: { lang: Locale; page: Page }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseJsonLd(pageJsonLd(lang, page)) }} />
}
