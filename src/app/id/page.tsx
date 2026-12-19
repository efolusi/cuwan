import { LandingPage } from '@/components/LandingPage'
import { copy } from '@/lib/copy'
import { landingMetadata } from '@/lib/metadata'

export const metadata = landingMetadata('id')

export default function IndonesianHome() {
  return <LandingPage t={copy.id} />
}
