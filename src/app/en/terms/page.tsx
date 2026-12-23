import { LegalPage } from '@/components/LegalPage'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('en', 'terms')

export default function EnglishTerms() {
  return (
    <>
      <JsonLd lang="en" page="terms" />
      <LegalPage t={copy.en} kind="terms" />
    </>
  )
}
