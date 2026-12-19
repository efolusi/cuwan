import type { Metadata, Viewport } from 'next'
import { PATHS, SITE_URL, copy, type Locale } from './copy'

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

/** What every page of one root layout starts from: title template, description, social card. */
export function siteMetadata(lang: Locale): Metadata {
  const { meta, ogLocale } = copy[lang]
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: 'Cuwan', template: '%s | Cuwan' },
    description: meta.description,
    openGraph: {
      type: 'website',
      locale: ogLocale,
      url: PATHS[lang],
      siteName: 'Cuwan',
      title: 'Cuwan',
      description: meta.description,
      images: [card(lang)],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Cuwan',
      description: meta.description,
      images: [OG_PATHS[lang]],
    },
  }
}

export const siteViewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF9F6' },
    { media: '(prefers-color-scheme: dark)', color: '#191512' },
  ],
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
