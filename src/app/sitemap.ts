import type { MetadataRoute } from 'next'
import { LOCALES, PAGE_PATHS, PATHS, SITE_URL, TEXT_UPDATED, type PagePath } from '@/lib/copy'
import { LEGAL } from '@/lib/legal'

/** The day the text of a page last changed: the legal text names its own, the others are in the copy. */
function updated(page: PagePath, lang: (typeof LOCALES)[number]): string {
  if (page === '/privacy' || page === '/terms') return LEGAL[lang][page.slice(1) as 'privacy' | 'terms'].updated
  return TEXT_UPDATED[page]
}

/**
 * Every page in both languages, each with its other language and x-default as alternates (xhtml:link), and the
 * date its text last changed.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return LOCALES.flatMap((lang) =>
    PAGE_PATHS.map((page) => ({
      url: `${SITE_URL}${PATHS[lang]}${page}`,
      lastModified: updated(page, lang),
      alternates: {
        languages: {
          en: `${SITE_URL}${PATHS.en}${page}`,
          id: `${SITE_URL}${PATHS.id}${page}`,
          'x-default': `${SITE_URL}${PATHS.en}${page}`,
        },
      },
    })),
  )
}
