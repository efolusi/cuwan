import { PricingPage } from '@/components/InnerPages'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('en', 'pricing')

export default function EnglishPricing() {
  return <PricingPage t={copy.en} />
}
