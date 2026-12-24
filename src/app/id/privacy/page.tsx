import { LegalPage } from '@/components/LegalPage'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('id', 'privacy')

export default function IndonesianPrivacy() {
  return (
    <>
      <JsonLd lang="id" page="privacy" />
      <LegalPage t={copy.id} kind="privacy" />
    </>
  )
}
