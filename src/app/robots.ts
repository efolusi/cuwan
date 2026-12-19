import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/copy'

export default function robots(): MetadataRoute.Robots {
  return {
    // /_global-error is the framework's own error page: it answers 404 today and is never a page to index.
    rules: { userAgent: '*', allow: '/', disallow: '/_global-error' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
