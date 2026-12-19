import type { Metadata } from 'next'
import { LegalPage } from '@/components/LegalPage'
import { copy } from '@/lib/copy'

export const metadata: Metadata = {
  title: copy.en.riskPage.title,
  description: copy.en.riskPage.lede,
}

export default function EnglishRisk() {
  return <LegalPage t={copy.en} kind="risk" />
}
