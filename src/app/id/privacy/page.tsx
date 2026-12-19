import { LegalPage } from '@/components/LegalPage'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('id', 'privacy')

export default function IndonesianPrivacy() {
  return <LegalPage t={copy.id} kind="privacy" />
}
