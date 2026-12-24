import { DocsPage } from '@/components/InnerPages'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('id', 'docs')

export default function IndonesianDocs() {
  return (
    <>
      <JsonLd lang="id" page="docs" />
      <DocsPage t={copy.id} />
    </>
  )
}
