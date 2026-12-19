import type { ReactNode } from 'react'
import { RootDocument } from '@/components/RootDocument'
import { siteMetadata, siteViewport } from '@/lib/metadata'

// Root layout of the Indonesian pages: /id, its legal and risk pages.
export const metadata = siteMetadata('id')
export const viewport = siteViewport

export default function IndonesianLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <RootDocument lang="id">{children}</RootDocument>
}
