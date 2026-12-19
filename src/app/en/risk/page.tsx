import { LegalPage } from '@/components/LegalPage'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('en', 'risk')

export default function EnglishRisk() {
  return <LegalPage t={copy.en} kind="risk" />
}
