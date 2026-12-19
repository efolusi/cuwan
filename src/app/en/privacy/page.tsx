import { LegalPage } from '@/components/LegalPage'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('en', 'privacy')

export default function EnglishPrivacy() {
  return <LegalPage t={copy.en} kind="privacy" />
}
