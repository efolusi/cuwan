import { DocsPage } from '@/components/InnerPages'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('en', 'docs')

export default function EnglishDocs() {
  return (
    <>
      <JsonLd lang="en" page="docs" />
      <DocsPage t={copy.en} />
    </>
  )
}
