'use client'

import { useEffect } from 'react'
import type { Locale } from '@/lib/copy'
import { rememberLanguage } from '@/lib/language-memory'

/** Stores the language of this page in the `lang` cookie once the page has loaded (src/lib/language-memory.ts). */
export function LanguageMemory({ lang }: { lang: Locale }) {
  useEffect(() => rememberLanguage(document, lang), [lang])
  return null
}
