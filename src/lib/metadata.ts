import type { Metadata, Viewport } from 'next'
import { PATHS, SITE_URL, copy, type Locale } from './copy'
import { LEGAL } from './legal'

/** The release of the logo files in efolusi/efolusi (brand/logos/favicons/cuwan): the `?v=` of the manifest icons, so a
 *  browser fetches a new set when it changes. */
export const ICON_VERSION = '2026-12-24'

/** Size of the social card, the one every network accepts as a large image. */
export const OG_SIZE = { width: 1200, height: 630 } as const

/** Where each language's card is served (src/app/og/<lang>.png). */
export const OG_PATHS: Record<Locale, string> = { en: '/og/en.png', id: '/og/id.png' }

/**
 * The card a link shows in a chat or on a social network. The address is given
 * here, not found by a file convention, so every page names the card of its own
 * language and a test can read it.
 */
function card(lang: Locale) {
  return { url: OG_PATHS[lang], ...OG_SIZE, alt: copy[lang].meta.card }
}

/**
 * What every page of one root layout starts from: title template, description, social card.
 * It names no address, title or description of its own in Open Graph: a page that does not give
 * them would then show the landing page's, so each page gives its own (landingMetadata, pageMetadata).
 */
export function siteMetadata(lang: Locale): Metadata {
  const { meta, ogLocale } = copy[lang]
  return {
    metadataBase: new URL(SITE_URL),
    // The commit of this build, the one /healthz reports: scripts/check-live-pages.mjs reads it off each live page.
    other: { release: process.env.RELEASE_SHA || 'dev' },
    title: { default: 'Cuwan', template: '%s | Cuwan' },
    description: meta.description,
    openGraph: {
      type: 'website',
      locale: ogLocale,
      siteName: 'Cuwan',
      images: [card(lang)],
    },
    twitter: {
      card: 'summary_large_image',
      images: [OG_PATHS[lang]],
    },
  }
}

/** The browser bar takes the page colour of the device's theme (Meridian --surface-page in light and in dark). */
export const siteViewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FCFBF9' },
    { media: '(prefers-color-scheme: dark)', color: '#1C1814' },
  ],
}

/** The pages below the landing page of each language. */
export const PAGE_KINDS = ['download', 'docs', 'pricing', 'compare', 'risk', 'privacy', 'terms'] as const
export type PageKind = (typeof PAGE_KINDS)[number]

/** Where a page of one language lives. */
export function pagePath(lang: Locale, kind: PageKind): string {
  return `${PATHS[lang]}/${kind}`
}

/** The title and description of a page below the landing page. */
function docOf(lang: Locale, kind: PageKind): { title: string; description: string } {
  const t = copy[lang]
  if (kind === 'privacy' || kind === 'terms') return LEGAL[lang][kind].meta
  return t.pageMeta[kind]
}

/**
 * Metadata of the pages below the landing page: their own title, description, address and card,
 * and a canonical address and the other language as an alternate, like the landing page.
 */
export function pageMetadata(lang: Locale, kind: PageKind): Metadata {
  const t = copy[lang]
  // The risk page's title and lede are in the copy; the terms and the privacy notice name their own (src/lib/legal.ts).
  const doc = docOf(lang, kind)
  const url = pagePath(lang, kind)
  return {
    title: doc.title,
    description: doc.description,
    alternates: {
      canonical: url,
      languages: { en: pagePath('en', kind), id: pagePath('id', kind), 'x-default': pagePath('en', kind) },
    },
    openGraph: {
      type: 'website',
      locale: t.ogLocale,
      url,
      siteName: 'Cuwan',
      title: `${doc.title} | Cuwan`,
      description: doc.description,
      images: [card(lang)],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${doc.title} | Cuwan`,
      description: doc.description,
      images: [OG_PATHS[lang]],
    },
  }
}

/** Metadata of one landing page. Both languages list each other as alternates. */
export function landingMetadata(lang: Locale): Metadata {
  const { meta, ogLocale } = copy[lang]
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: {
      canonical: PATHS[lang],
      languages: { en: PATHS.en, id: PATHS.id, 'x-default': PATHS.en },
    },
    // An openGraph or twitter object replaces the one of the layout, it does not
    // merge with it: the card is named again here.
    openGraph: {
      type: 'website',
      locale: ogLocale,
      url: PATHS[lang],
      siteName: 'Cuwan',
      title: meta.title,
      description: meta.description,
      images: [card(lang)],
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.title,
      description: meta.description,
      images: [OG_PATHS[lang]],
    },
  }
}
