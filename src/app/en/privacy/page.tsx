import { LegalPage } from '@/components/LegalPage'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('en', 'privacy')

export default function EnglishPrivacy() {
  return (
    <>
      <JsonLd lang="en" page="privacy" />
      <LegalPage t={copy.en} kind="privacy" />
    </>
  )
}
