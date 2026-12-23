import { PricingPage } from '@/components/InnerPages'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('id', 'pricing')

export default function IndonesianPricing() {
  return <PricingPage t={copy.id} />
}
