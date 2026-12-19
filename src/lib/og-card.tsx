import { ImageResponse } from 'next/og'
import { MARK_PATH } from '@/components/BrandMark'
import { copy, type Locale } from './copy'
import { OG_SIZE } from './metadata'

/**
 * The social card of one language: the mark, the name and the tagline of the
 * page (copy[lang].meta.card). The mark mirrors components/BrandMark.tsx.
 */
export function OgCard({ lang }: { lang: Locale }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 48,
        background: '#191512',
        color: '#FAF9F6',
      }}
    >
      <svg viewBox="0 0 24 24" width={220} height={220}>
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#FAF9F6" />
        <path d={MARK_PATH} fill="#191512" />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 132, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>Cuwan</div>
        <div style={{ fontSize: 40, opacity: 0.8, maxWidth: 760 }}>{copy[lang].meta.card}</div>
      </div>
    </div>
  )
}

export function ogCardResponse(lang: Locale) {
  return new ImageResponse(<OgCard lang={lang} />, { ...OG_SIZE })
}
