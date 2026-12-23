import { PricingPage } from '@/components/InnerPages'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('id', 'pricing')

export default function IndonesianPricing() {
  return (
    <>
      <JsonLd lang="id" page="pricing" />
      <PricingPage t={copy.id} />
    </>
  )
}
