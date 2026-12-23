import { HomePage } from '@/components/HomePage'
import { copy } from '@/lib/copy'
import { landingMetadata } from '@/lib/metadata'

export const metadata = landingMetadata('id')

export default function IndonesianHome() {
  return <HomePage t={copy.id} />
}
