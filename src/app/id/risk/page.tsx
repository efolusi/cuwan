import { LegalPage } from '@/components/LegalPage'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('id', 'risk')

export default function IndonesianRisk() {
  return <LegalPage t={copy.id} kind="risk" />
}
