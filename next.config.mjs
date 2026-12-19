import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  poweredByHeader: false,
  // `globalNotFound`: the site has two root layouts (src/app/en, src/app/id), so a path that
  // matches no route has no layout above it. src/app/global-not-found.tsx is that 404, a whole document.
  experimental: { optimizePackageImports: ['@efolusi/meridian'], globalNotFound: true },
  async redirects() {
    // Old unprefixed legal addresses. `/` itself is answered by the middleware, which picks the language.
    return [
      { source: '/terms', destination: '/en/terms', permanent: false },
      { source: '/privacy', destination: '/en/privacy', permanent: false },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        ],
      },
    ]
  },
}

if (process.env.NODE_ENV === 'development') initOpenNextCloudflareForDev()

export default config
