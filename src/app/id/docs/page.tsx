import { DocsPage } from '@/components/InnerPages'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('id', 'docs')

export default function IndonesianDocs() {
  return <DocsPage t={copy.id} />
}
