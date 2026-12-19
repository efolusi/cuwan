import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { GET as cardEn } from '@/app/og/en.png/route'
import { GET as cardId } from '@/app/og/id.png/route'
import { LOCALES, copy } from '@/lib/copy'
import { landingMetadata, siteMetadata } from '@/lib/metadata'
import { OgCard } from '@/lib/og-card'

// The address of each card is written out here on purpose: a crawler reads it from the page,
// so a rename must be a decision and not a side effect.
const CARD = { en: '/og/en.png', id: '/og/id.png' } as const

describe('the social card of a page', () => {
  it.each(LOCALES)('is set for Open Graph and for Twitter on the landing page (%s)', (lang) => {
    const meta = landingMetadata(lang)
    const open = [meta.openGraph?.images].flat()
    const twitter = [meta.twitter?.images].flat()
    expect(open).toHaveLength(1)
    expect(twitter).toHaveLength(1)
    expect(open[0]).toMatchObject({ url: CARD[lang], width: 1200, height: 630 })
    expect(String(twitter[0])).toBe(CARD[lang])
  })

  it.each(LOCALES)('is the card of its own language on every other page of the layout (%s)', (lang) => {
    const meta = siteMetadata(lang)
    expect([meta.openGraph?.images].flat()[0]).toMatchObject({ url: CARD[lang] })
    expect(String([meta.twitter?.images].flat()[0])).toBe(CARD[lang])
  })

  it.each(LOCALES)('says the tagline of its own language (%s)', (lang) => {
    const html = renderToStaticMarkup(createElement(OgCard, { lang }))
    expect(html).toContain(copy[lang].meta.card)
    expect(html).toContain('Cuwan')
  })

  it('is not the same text in both languages', () => {
    expect(copy.id.meta.card).not.toBe(copy.en.meta.card)
  })

  it('serves a different picture for each language', async () => {
    const [en, id] = await Promise.all([cardEn(), cardId()])
    expect(en.status).toBe(200)
    expect(id.status).toBe(200)
    expect(en.headers.get('content-type')).toBe('image/png')
    expect(id.headers.get('content-type')).toBe('image/png')
    const [enBytes, idBytes] = [Buffer.from(await en.arrayBuffer()), Buffer.from(await id.arrayBuffer())]
    expect(enBytes.byteLength).toBeGreaterThan(1000)
    expect(idBytes.byteLength).toBeGreaterThan(1000)
    // A route that serves the other language's card would give the same bytes.
    expect(enBytes.equals(idBytes)).toBe(false)
  })
})
