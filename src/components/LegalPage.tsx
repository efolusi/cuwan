import Link from 'next/link'
import { CONTACT_EMAIL, PATHS, type Dictionary } from '@/lib/copy'
import { Inline } from './Inline'
import { SiteFooter, SiteHeader } from './SiteChrome'

/**
 * A text page. Privacy and terms were written for a hosted service that is not
 * available, so they open with a note that says so; the risk page is current.
 */
export function LegalPage({ t, kind }: { t: Dictionary; kind: 'privacy' | 'terms' | 'risk' }) {
  const doc = kind === 'risk' ? t.riskPage : t[kind]
  const [before, after] = t.legalNote.split(CONTACT_EMAIL)
  return (
    <>
      <SiteHeader t={t} />
      <main id="main" tabIndex={-1} className="cw-wrap cw-legal">
        <p className="cw-eyebrow">
          <Link href={PATHS[t.lang]} prefetch={false}>
            {t.brand}
          </Link>
        </p>
        <h1>{doc.title}</h1>
        {kind === 'risk' ? null : (
          <p className="cw-note" role="note">
            {before}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            {after}
          </p>
        )}
        <p className="cw-lede">{doc.lede}</p>
        {doc.sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            <p>
              <Inline text={section.body} />
            </p>
          </section>
        ))}
      </main>
      <SiteFooter t={t} />
    </>
  )
}
