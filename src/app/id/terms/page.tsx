import { LegalPage } from '@/components/LegalPage'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('id', 'terms')

export default function IndonesianTerms() {
  return <LegalPage t={copy.id} kind="terms" />
}
