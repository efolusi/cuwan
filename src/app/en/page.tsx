import { HomePage } from '@/components/HomePage'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { landingMetadata } from '@/lib/metadata'

export const metadata = landingMetadata('en')

export default function EnglishHome() {
  return (
    <>
      <JsonLd lang="en" page="" />
      <HomePage t={copy.en} />
    </>
  )
}
