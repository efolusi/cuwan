import { PricingPage } from '@/components/InnerPages'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('en', 'pricing')

export default function EnglishPricing() {
  return (
    <>
      <JsonLd lang="en" page="pricing" />
      <PricingPage t={copy.en} />
    </>
  )
}
