import { HomePage } from '@/components/HomePage'
import { copy } from '@/lib/copy'
import { landingMetadata } from '@/lib/metadata'

export const metadata = landingMetadata('en')

export default function EnglishHome() {
  return <HomePage t={copy.en} />
}
