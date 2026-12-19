import { describe, expect, it } from 'vitest'
import { BUILD_COMMANDS, CHECKED_COMMIT, LEVERAGE_CAP, LOCALES, copy, isLocale, type Locale } from './copy'
import { leaves } from './test-support'

describe('copy', () => {
  it('has the same shape in English and Indonesian', () => {
    expect(leaves(copy.id).map(([path]) => path).sort()).toEqual(leaves(copy.en).map(([path]) => path).sort())
    expect(copy.id.what.items).toHaveLength(copy.en.what.items.length)
    expect(copy.id.facts).toHaveLength(copy.en.facts.length)
    expect(copy.id.riskPage.sections).toHaveLength(copy.en.riskPage.sections.length)
    expect(copy.id.privacy.sections).toHaveLength(copy.en.privacy.sections.length)
    expect(copy.id.terms.sections).toHaveLength(copy.en.terms.sections.length)
  })

  it('keeps the commands the same in both languages', () => {
    expect(copy.id.what.items.map((item) => item.commands)).toEqual(copy.en.what.items.map((item) => item.commands))
    expect(copy.id.hero.board.command).toBe(copy.en.hero.board.command)
    expect(copy.id.hero.board.output).toBe(copy.en.hero.board.output)
  })

  it('has no em dash or en dash', () => {
    const hits = LOCALES.flatMap((lang) => leaves(copy[lang]).filter(([, text]) => /[\u2013\u2014]/.test(text)))
    expect(hits).toEqual([])
  })

  it('names its own language and the other one', () => {
    for (const lang of LOCALES) {
      expect(copy[lang].lang).toBe(lang)
      expect(copy[lang].switchLang.lang).not.toBe(lang)
      expect(isLocale(copy[lang].switchLang.lang)).toBe(true)
    }
    expect(isLocale('fr')).toBe(false)
  })

  it('shows the leverage cap the command line has', () => {
    // `cuwan schema` prints "max_leverage": 20. The page says 20x, from this one constant.
    expect(LEVERAGE_CAP).toBe(20)
    for (const lang of LOCALES) {
      expect(copy[lang].facts.map((fact) => fact.k)).toContain('20x')
      expect(copy[lang].risk.body).toContain('20x')
    }
  })

  it('says which commit it was checked against, in the one constant', () => {
    expect(CHECKED_COMMIT).toMatch(/^[0-9a-f]{7}$/)
    for (const lang of LOCALES) {
      expect(copy[lang].hero.proof).toContain(CHECKED_COMMIT)
      expect(copy[lang].riskPage.lede).toContain(CHECKED_COMMIT)
    }
  })
})

// The commands of the command line (`cuwan` with no arguments, built from main at CHECKED_COMMIT,
// 2026-12-19) and every flag the usage lines of those commands name. A command or flag that
// is not here is a typo, or the page has drifted from the binary.
const COMMANDS = [
  'audit',
  'balance',
  'bot add',
  'bot edit',
  'bot list',
  'bot rm',
  'bot show',
  'doctor',
  'exchange add',
  'exchange list',
  'exchange test',
  'guide install',
  'guide',
  'orders',
  'positions',
  'run start',
  'run status',
  'run stop',
  'schema',
  'secret list',
  'secret rm',
  'secret set',
  'secret show',
  'version',
]
const FLAGS = [
  '--venue',
  '--market',
  '--secret',
  '--live',
  '--testnet',
  '--exchange',
  '--symbol',
  '--lower',
  '--upper',
  '--levels',
  '--order-size',
  '--quote-amount',
  '--leverage',
  '--on-exit',
  '--take-profit',
  '--stop-loss',
  '--dry-run',
  '--yes',
  '--flatten',
  '--limit',
  '--project',
]

/** Every `cuwan ...` command the copy of one language shows, as typed. */
function commandsIn(lang: Locale): string[] {
  const text = leaves(copy[lang]).map(([, value]) => value)
  const rows = copy[lang].what.items.flatMap((item) => item.commands)
  const inline = text.flatMap((value) => [...value.matchAll(/`((?:CUWAN_AGENT=1 )?cuwan [^`]+)`/g)].map((m) => m[1]))
  return [...rows, copy[lang].hero.board.command, ...inline]
}

describe('the commands on the page', () => {
  it.each(LOCALES)('exist in the command line and use only its flags (%s)', (lang) => {
    const lines = commandsIn(lang)
    expect(lines.length).toBeGreaterThan(8)
    for (const line of lines) {
      const after = line.slice(line.lastIndexOf('cuwan ') + 'cuwan '.length)
      expect(
        COMMANDS.some((name) => after === name || after.startsWith(`${name} `)),
        `${lang}: ${line}`,
      ).toBe(true)
      for (const flag of line.match(/(?<=\s)--[a-z][a-z-]*/g) ?? []) {
        expect(FLAGS, `${lang}: ${line}`).toContain(flag)
      }
    }
  })

  it('gives each example the flags its usage line requires', () => {
    // From `cuwan bot add` and `cuwan exchange add` usage: a bot needs an exchange, a symbol, a
    // range, levels and a size; a futures bot needs leverage; an exchange needs --live or --testnet.
    const all = copy.en.what.items.flatMap((item) => item.commands)
    const botAdd = all.find((line) => line.startsWith('cuwan bot add '))
    expect(botAdd).toBeDefined()
    for (const flag of ['--exchange', '--symbol', '--lower', '--upper', '--levels', '--order-size']) {
      expect(botAdd, flag).toContain(flag)
    }
    const exchangeAdd = all.find((line) => line.startsWith('cuwan exchange add '))
    expect(exchangeAdd).toBeDefined()
    for (const flag of ['--venue', '--market', '--secret']) expect(exchangeAdd, flag).toContain(flag)
    expect(Number(/ --live( |$)/.test(exchangeAdd!)) + Number(/ --testnet( |$)/.test(exchangeAdd!))).toBe(1)
    // The exchange is a futures market, so the bot sets leverage, a whole number from 1 to 20.
    expect(exchangeAdd).toContain('--market usdm')
    const leverage = /--leverage (\d+)/.exec(botAdd!)
    expect(Number(leverage?.[1])).toBeGreaterThanOrEqual(1)
    expect(Number(leverage?.[1])).toBeLessThanOrEqual(LEVERAGE_CAP)
  })

  it('build the command line the way its README does today', () => {
    expect(BUILD_COMMANDS).toEqual([
      'git clone https://github.com/sgnd/cuwan.git',
      'cd cuwan && make build',
      './bin/cuwan version',
    ])
  })
})

// The landing page may promise only what runs. These words are the promises the old page made,
// or words about gain and safety of funds. The risk page and the legal pages say "no profit" and
// "not advice" in so many words, so they are not scanned.
describe('the landing copy', () => {
  const MONEY = {
    en: /\b(profits?|earn\w*|income|returns?|gains?|yield|guarantee\w*|risk[- ]free|passive|safe\w*|protect\w*|secure your)\b/i,
    id: /\b(untung|keuntungan|penghasilan|pendapatan|imbal|jaminan|bebas risiko|pasif|aman|melindungi)\b/i,
  }
  const NOT_BUILT = {
    en: /sign[ -]?in|log[ -]?in|account|\bAI[- ]draft|draft\w* (a |the )?(range|grid)|phone|mobile|web app|dashboard|cloud/i,
    id: /\bmasuk\b|akun|draf AI|ponsel|aplikasi web|dasbor|cloud/i,
  }

  const landing = (lang: Locale) => {
    const { hero, facts, what, install, risk, closing, footer, meta } = copy[lang]
    return leaves({ hero, facts, what, install, risk, closing, footer, meta })
  }

  it.each(LOCALES)('names no gain, return or safety of funds (%s)', (lang) => {
    const hits = landing(lang).filter(([, text]) => MONEY[lang].test(text))
    expect(hits).toEqual([])
  })

  it.each(LOCALES)('describes nothing that is not built (%s)', (lang) => {
    // "an AI agent" is built (it drives the command line); an AI-drafted range, an account, a
    // phone view and a web app are not.
    const hits = landing(lang).filter(([, text]) => NOT_BUILT[lang].test(text))
    expect(hits).toEqual([])
  })
})
