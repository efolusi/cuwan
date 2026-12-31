import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'
import type { NextConfig } from 'next'
import { SECURITY_HEADERS } from './src/lib/security-headers'

/**
 * The release marker /healthz reports: the full commit GitHub Actions builds, or "dev" for any
 * other build. Inlined at build time (`env` below) because a Worker has no process environment of
 * its own to read.
 */
export function releaseOf(githubSha: string | undefined): string {
  return githubSha !== undefined && /^[0-9a-f]{40}$/.test(githubSha) ? githubSha : 'dev'
}

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: { RELEASE_SHA: releaseOf(process.env.GITHUB_SHA) },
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
    return [{ source: '/:path*', headers: SECURITY_HEADERS }]
  },
}

if (process.env.NODE_ENV === 'development') initOpenNextCloudflareForDev()

export default config
