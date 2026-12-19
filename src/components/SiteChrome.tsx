import Link from 'next/link'
import { PATHS, REPO_URL, type Dictionary } from '@/lib/copy'
import { BrandMark } from './BrandMark'

export function SiteHeader({ t }: { t: Dictionary }) {
  const base = PATHS[t.lang]
  return (
    <header className="cw-site-header cw-wrap">
      <Link href={base} className="cw-brand" prefetch={false} aria-label={t.nav.home}>
        <BrandMark />
        <span>{t.brand}</span>
      </Link>
      <nav className="cw-nav" aria-label={t.nav.label}>
        <a href={`${base}#features`}>{t.nav.what}</a>
        <a href={`${base}#install`}>{t.nav.install}</a>
        {/* Every item of the header is a section of the landing page; the page of the full text is linked from that section and from the footer. */}
        <a href={`${base}#risk`}>{t.nav.risk}</a>
        {/* The two languages are two root layouts, so a plain anchor: the click is a full page load. */}
        <a href={PATHS[t.switchLang.lang]} hrefLang={t.switchLang.lang} lang={t.switchLang.lang}>
          {t.switchLang.label}
        </a>
        <a className="cw-btn cw-btn--primary cw-btn--header" href={REPO_URL}>
          {t.nav.github}
        </a>
      </nav>
    </header>
  )
}

export function SiteFooter({ t }: { t: Dictionary }) {
  const base = PATHS[t.lang]
  return (
    <footer className="cw-site-footer">
      <div className="cw-wrap">
        <div className="cw-footer-row">
          <span>{t.footer.product}</span>
          <nav className="cw-nav" aria-label={t.footer.legal}>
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
        </div>
        <p>{t.footer.note}</p>
      </div>
    </footer>
  )
}
