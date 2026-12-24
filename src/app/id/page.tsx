import { HomePage } from '@/components/HomePage'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { landingMetadata } from '@/lib/metadata'

export const metadata = landingMetadata('id')

export default function IndonesianHome() {
  return (
    <>
      <JsonLd lang="id" page="" />
      <HomePage t={copy.id} />
    </>
  )
}
