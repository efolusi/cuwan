import { ComparePage } from '@/components/ComparePage'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('en', 'compare')

export default function EnglishCompare() {
  return (
    <>
      <JsonLd lang="en" page="compare" />
      <ComparePage t={copy.en} />
    </>
  )
}
