import type { Metadata } from 'next'
import Link from 'next/link'
import { RootDocument } from '@/components/RootDocument'
import { SiteFooter, SiteHeader } from '@/components/SiteChrome'
import { PATHS, copy } from '@/lib/copy'
import { siteMetadata, siteViewport } from '@/lib/metadata'

const t = copy.en

export const metadata: Metadata = {
  ...siteMetadata('en'),
  title: { absolute: `${t.notFound.title} | Cuwan` },
  robots: { index: false },
}
export const viewport = siteViewport

/** A path that matches no route sits under no root layout, so this is a whole English document. */
export default function GlobalNotFound() {
  return (
    <RootDocument lang="en">
      {/* The 404 is English only, so the other language is its home page. */}
      <SiteHeader t={t} page="" />
      <main id="main" tabIndex={-1}>
        <section className="page-hero" aria-labelledby="h1">
          <div className="wrap">
            <p className="crumb">404</p>
            <h1 className="t-h1" id="h1">
              {t.notFound.title}
            </h1>
            <p className="t-lead">{t.notFound.body}</p>
            <div className="actions">
              <Link className="btn btn-primary" href={PATHS.en} prefetch={false}>
                {t.notFound.cta}
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter t={t} />
    </RootDocument>
  )
}
