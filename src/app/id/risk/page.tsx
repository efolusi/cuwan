import { LegalPage } from '@/components/LegalPage'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('id', 'risk')

export default function IndonesianRisk() {
  return (
    <>
      <JsonLd lang="id" page="risk" />
      <LegalPage t={copy.id} kind="risk" />
    </>
  )
}
