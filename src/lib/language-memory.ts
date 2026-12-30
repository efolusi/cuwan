import { languageCookie } from '@efolusi/meridian/lang'
import type { Locale } from './copy'

/**
 * Remembers the language of the page being read, on the reader's side: the page's answer carries no Set-Cookie,
 * so a shared cache may keep it, and the root picker reads this cookie first next time. Writes only when the
 * cookie holds another language.
 */
export function rememberLanguage(doc: { cookie: string }, lang: Locale): void {
  if (doc.cookie.split('; ').includes(`lang=${lang}`)) return
  doc.cookie = languageCookie(lang)
}
