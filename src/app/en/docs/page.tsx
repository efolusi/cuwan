import { DocsPage } from '@/components/InnerPages'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('en', 'docs')

export default function EnglishDocs() {
  return <DocsPage t={copy.en} />
}
