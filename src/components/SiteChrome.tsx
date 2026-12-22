import Link from 'next/link'
import { PATHS, REPO_URL, type Dictionary } from '@/lib/copy'
import { BrandMark } from './BrandMark'

/** The pages each language has, as the part of the path after the language. The home page is ''. */
export type PagePath = '' | '/risk' | '/privacy' | '/terms'

/**
 * One row at every width: the brand, the other language, the theme switch. The language switch keeps
 * the page: /en/risk goes to /id/risk.
 */
export function SiteHeader({ t, page }: { t: Dictionary; page: PagePath }) {
  const other = `${PATHS[t.switchLang.lang]}${page}`
  return (
    <header className="cw-site-header cw-wrap">
      <Link href={PATHS[t.lang]} className="cw-brand" prefetch={false} aria-label={t.nav.home}>
        <BrandMark />
        <span>{t.brand}</span>
      </Link>
      <nav className="cw-head-end" aria-label={t.nav.label}>
        {/* The two languages are two root layouts, so a plain anchor: the click is a full page load. */}
        <a href={other} hrefLang={t.switchLang.lang} lang={t.switchLang.lang} className="cw-head-link">
          {t.switchLang.label}
        </a>
        {/* public/theme.js shows this switch and runs it; without that script it stays hidden, never a dead control. */}
        <button type="button" className="cw-theme" data-theme-toggle aria-label={t.nav.theme} aria-pressed="false" hidden>
          <svg className="cw-theme-moon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
          </svg>
          <svg className="cw-theme-sun" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.75" />
            <path
              d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </nav>
    </header>
  )
}

export function SiteFooter({ t }: { t: Dictionary }) {
  const base = PATHS[t.lang]
  return (
    <footer className="cw-site-footer">
      <div className="cw-wrap cw-foot-row">
        <nav className="cw-foot" aria-label={t.footer.legal}>
          <Link href={`${base}/risk`} prefetch={false}>
            {t.nav.risk}
          </Link>
          <Link href={`${base}/privacy`} prefetch={false}>
            {t.nav.privacy}
          </Link>
          <Link href={`${base}/terms`} prefetch={false}>
            {t.nav.terms}
          </Link>
          <a href={REPO_URL}>{t.nav.github}</a>
        </nav>
        <p>
          {t.footer.note} {t.footer.product}.
        </p>
      </div>
    </footer>
  )
}
