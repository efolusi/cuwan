import { LandingPage } from '@/components/LandingPage'
import { copy } from '@/lib/copy'
import { landingMetadata } from '@/lib/metadata'

export const metadata = landingMetadata('en')

export default function EnglishHome() {
  return <LandingPage t={copy.en} />
}
