import { LegalPage } from '@/components/LegalPage'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('id', 'terms')

export default function IndonesianTerms() {
  return (
    <>
      <JsonLd lang="id" page="terms" />
      <LegalPage t={copy.id} kind="terms" />
    </>
  )
}
