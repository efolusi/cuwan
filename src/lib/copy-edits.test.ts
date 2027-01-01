import { describe, expect, it } from 'vitest'
import { CHECKED_COMMIT, DEMO_BOT, LOCALES, copy, type Locale } from './copy'
import { leaves } from './test-support'

// Edits of the copy that would be false and that no other test sees, because the pages are compared with the copy
// itself. The expected words are written out here. The repository's address is pinned in llms.test.ts and json-ld.test.ts.

describe('what the pages promise, word for word', () => {
  it('says in full what trading can cost, next to the first action', () => {
    expect(copy.en.home.risk.body).toBe(
      'Trading can lose all the money you put in. Cuwan places real orders with your keys, only after a person approves the start, and it is software, not investment advice.',
    )
    expect(copy.id.home.risk.body).toBe(
      'Trading bisa menghabiskan seluruh uang yang dipakai. Cuwan menempatkan order sungguhan dengan kunci Anda, hanya setelah orang menyetujui saat bot dimulai, dan Cuwan adalah perangkat lunak, bukan nasihat investasi.',
    )
  })

  it('says the site asks for no email, on the home page and the download page', () => {
    const sentence = { en: 'This site asks for no email.', id: 'Situs ini tidak meminta email.' }
    for (const lang of LOCALES) {
      expect(copy[lang].home.release.watch, lang).toContain(sentence[lang])
      expect(copy[lang].download.watch, lang).toContain(sentence[lang])
    }
  })

  it('names a sell a sell and a buy a buy in the drawing of the grid', () => {
    const words = (lang: Locale) => {
      const { sell, buy, filled, newSell } = copy[lang].home.ladder
      return { sell, buy, filled, newSell }
    }
    expect(words('en')).toEqual({ sell: 'Sell', buy: 'Buy', filled: 'Buy filled', newSell: 'New sell' })
    expect(words('id')).toEqual({ sell: 'Jual', buy: 'Beli', filled: 'Beli terisi', newSell: 'Jual baru' })
  })

  it.each(LOCALES)('names no price for the paid plan or a part that is not built (%s)', (lang) => {
    const t = copy[lang]
    const paid = t.home.faq.items.filter((item) => /paid plan|paket berbayar/i.test(item.title))
    expect(paid).toHaveLength(1)
    const texts = leaves({ soon: t.soon, paid: t.pricing.paid, later: t.home.later, faq: paid })
    expect(texts.length).toBeGreaterThan(8)
    for (const [path, text] of texts) expect(text, path).not.toMatch(/\d|\bRp|[$€]|\b(?:USD|IDR|rupiah|dollars?|dolar)\b|\bper (?:month|year|bulan|tahun)\b/i)
  })

  it('has one Indonesian word for "hosted"', () => {
    const texts = leaves(copy.id).map(([, text]) => text)
    expect(texts.some((text) => /\bterhosting\b/i.test(text))).toBe(true)
    expect(texts.filter((text) => /\b(?:di-?hosting|di-?host|hosted|hosting)\b/i.test(text))).toEqual([])
  })
})

// One rule for numbers in running text. A price of the example bot is written as the command line takes and prints it
// (90000), so a reader finds the same digits in the command. Every other number of four digits or more is grouped, and
// each language keeps its own marks: 5,300 and 97.5 in English, 5.300 and 97,5 in Indonesian.
describe('the numbers in the text', () => {
  const AS_TYPED = [DEMO_BOT.lower, DEMO_BOT.upper, DEMO_BOT.lower - (DEMO_BOT.upper - DEMO_BOT.lower)].map(String)
  const FORM = {
    en: /^(?:0|[1-9]\d{0,2}(?:,\d{3})*)(?:\.\d+)?$/,
    id: /^(?:0|[1-9]\d{0,2}(?:\.\d{3})*)(?:,\d+)?$/,
  }
  /** The numbers of a text, without code, releases (v1.1.0), the checked commit, the licence's own number and years. */
  const numbers = (text: string) =>
    [...text.replaceAll(CHECKED_COMMIT, ' ').replace(/`[^`]*`|\bv?\d+\.\d+\.\d+\b|\bAGPL-3\.0\b|\b20\d\d\b/g, ' ').matchAll(/\d(?:[\d.,]*\d)?/g)].map((m) => m[0])
  const wrong = (lang: Locale, text: string) => numbers(text).filter((n) => !AS_TYPED.includes(n) && !FORM[lang].test(n))

  it.each(LOCALES)('are written in the form of the language (%s)', (lang) => {
    expect(leaves(copy[lang]).flatMap(([path, text]) => wrong(lang, text).map((n) => `${path}: ${n}`))).toEqual([])
  })

  it('are told apart from the form of the other language', () => {
    expect(wrong('id', 'Sekitar 5,300.5 baris, 104.75, 0.05 dan 70001.')).toEqual(['5,300.5', '104.75', '0.05', '70001'])
    expect(wrong('id', 'Sekitar 5.300 baris, 104,75 dan 90000.')).toEqual([])
    expect(wrong('en', 'About 5.300,5 lines, 104,75 and 70001.')).toEqual(['5.300,5', '104,75', '70001'])
    expect(wrong('en', 'About 5,300 lines, 104.75 and 90000.')).toEqual([])
  })
})
