import type { MetadataRoute } from 'next'
import { copy } from '@/lib/copy'
import { ICON_VERSION } from '@/lib/metadata'

/**
 * /manifest.webmanifest: the icons of the favicon set (public/, copied from efolusi/efolusi
 * brand/logos/favicons/cuwan) for an install or a home screen. The colours are the light page colour of the
 * site (siteViewport). Next links it from every page.
 */
export default function manifest(): MetadataRoute.Manifest {
  const icon = (name: string) => `/${name}?v=${ICON_VERSION}`
  return {
    name: 'Cuwan',
    short_name: 'Cuwan',
    description: copy.en.meta.description,
    start_url: '/',
    display: 'browser',
    background_color: '#FCFBF9',
    theme_color: '#FCFBF9',
    icons: [
      { src: icon('icon-192.png'), sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: icon('icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: icon('icon-maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
