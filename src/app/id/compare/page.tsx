import { ComparePage } from '@/components/ComparePage'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('id', 'compare')

export default function IndonesianCompare() {
  return (
    <>
      <JsonLd lang="id" page="compare" />
      <ComparePage t={copy.id} />
    </>
  )
}
