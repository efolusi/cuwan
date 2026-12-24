import { LegalPage } from '@/components/LegalPage'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('en', 'risk')

export default function EnglishRisk() {
  return (
    <>
      <JsonLd lang="en" page="risk" />
      <LegalPage t={copy.en} kind="risk" />
    </>
  )
}
