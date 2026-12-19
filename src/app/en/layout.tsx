import type { ReactNode } from 'react'
import { RootDocument } from '@/components/RootDocument'
import { siteMetadata, siteViewport } from '@/lib/metadata'

// Root layout of the English pages: /en, its legal and risk pages.
export const metadata = siteMetadata('en')
export const viewport = siteViewport

export default function EnglishLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <RootDocument lang="en">{children}</RootDocument>
}
