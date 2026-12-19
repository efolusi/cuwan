import type { Metadata } from 'next'
import { LegalPage } from '@/components/LegalPage'
import { copy } from '@/lib/copy'

export const metadata: Metadata = {
  title: copy.id.riskPage.title,
  description: copy.id.riskPage.lede,
}

export default function IndonesianRisk() {
  return <LegalPage t={copy.id} kind="risk" />
}
