/**
 * The terms of service and the privacy notice of the site: the base text of PT Efolusi Dunia Teknologi
 * (legal-base-*.js, copied from efolusi/efolusi) with Cuwan's own part placed in it (legal-en.ts,
 * legal-id.ts). How a part is written is in docs/legal-base.md of efolusi/efolusi.
 */

import type { Locale } from './copy'
import * as en from './legal-en'
import * as id from './legal-id'

/** A paragraph, or a list. Inside the text: [label](href), **strong**, and `code` as on the risk page. */
export type LegalBlock = string | { ul: string[] }
export type LegalSection = { id: string; head: string; blocks: LegalBlock[] }

/** Cuwan's own part of one document, in one language. */
export type LegalPart = {
  /** Where this site serves the two documents; `{lang}` becomes the language of the page. */
  links: { terms: string; privacy: string }
  /** The day this part last changed, YYYY-MM-DD. */
  updated: string
  /** The page's title (the layout adds "| Cuwan") and description, for the browser and for a shared link. */
  meta: { title: string; description: string }
  title: string
  /** Added to the end of the base section "scope". */
  scope: LegalBlock[]
  /** Placed between the base sections `before` and `after`. */
  sections: LegalSection[]
}

/** One page, as composeLegal builds it from the base and a part. */
export type LegalDocument = {
  /** The later of the base text's day and the part's, YYYY-MM-DD. */
  updated: string
  metaLine: string
  contentsHead: string
  intro: LegalBlock[]
  meta: LegalPart['meta']
  title: string
  sections: LegalSection[]
}

export type LegalKind = 'terms' | 'privacy'

export const PARTS: Record<Locale, Record<LegalKind, LegalPart>> = {
  en: { terms: en.termsPart, privacy: en.privacyPart },
  id: { terms: id.termsPart, privacy: id.privacyPart },
}

export const LEGAL: Record<Locale, Record<LegalKind, LegalDocument>> = {
  en: { terms: en.terms, privacy: en.privacy },
  id: { terms: id.terms, privacy: id.privacy },
}
