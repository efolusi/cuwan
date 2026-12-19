import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  BUILD_COMMANDS,
  CHECKED_COMMIT,
  LEVERAGE_CAP,
  LEVERAGE_MIN,
  LOCALES,
  SPOT_DROP_PERCENT,
  STEP_SECONDS,
  copy,
  isLocale,
  type Locale,
} from './copy'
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

  it('shows the leverage cap the command line has, behind its name', () => {
    // `cuwan schema` prints "max_leverage": 20. The page says 20x, from this one constant. The tile
    // leads with the name of the limit, so the number does not read as a feature.
    expect(LEVERAGE_CAP).toBe(20)
    const name = { en: 'Leverage cap', id: 'Batas leverage' }
    for (const lang of LOCALES) {
      const tile = copy[lang].facts.find((fact) => fact.k === name[lang])
      expect(tile?.v, lang).toContain(`${LEVERAGE_CAP}x`)
      expect(copy[lang].facts.map((fact) => fact.k)).not.toContain('20x')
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

// A sentence may say that Cuwan makes no promise to limit a loss. It may not say that Cuwan limits,
// cuts or prevents one. A sentence that names a way to reduce loss or risk needs a negation in it.
describe('no sentence promises to limit a loss', () => {
  const WORDS = {
    en: {
      verb: /\b(limit|limits|limited|reduce|reduces|prevent|prevents|protect|protects|cap|caps|minimi[sz]e|minimi[sz]es|cut|cuts)\b/i,
      loss: /\b(loss|losses|risk)\b/i,
      not: /\b(no|not|cannot|never|nor|n't)\b/i,
    },
    id: {
      verb: /\b(membatasi|batas|mengurangi|mencegah|melindungi|menekan|meminimalkan|memotong)\b/i,
      loss: /\b(kerugian|rugi|risiko)\b/i,
      not: /\b(tidak|bukan|tanpa|belum|jangan)\b/i,
    },
  }
  const sentences = (lang: Locale) =>
    leaves(copy[lang]).flatMap(([path, text]) => text.split(/(?<=[.!?])\s+/).map((sentence) => [path, sentence] as const))

  it.each(LOCALES)('names no way to limit a loss without saying it does not (%s)', (lang) => {
    const w = WORDS[lang]
    const hits = sentences(lang).filter(([, s]) => w.verb.test(s) && w.loss.test(s) && !w.not.test(s))
    expect(hits).toEqual([])
  })

  it('catches a sentence that does promise it, in both languages', () => {
    // The scan is only worth something if it can fail: these are the shapes it must refuse.
    for (const [lang, text] of [
      ['en', 'Cuwan limits your loss.'],
      ['en', 'Cuwan protects you from a large loss.'],
      ['id', 'Cuwan membatasi kerugian Anda.'],
      ['id', 'Cuwan mengurangi risiko Anda.'],
    ] as const) {
      const w = WORDS[lang]
      expect(w.verb.test(text) && w.loss.test(text) && !w.not.test(text), text).toBe(true)
    }
  })

  it('keeps the plain sentence that Cuwan makes no promise, in both languages', () => {
    expect(copy.en.riskPage.sections[1].body).toContain('Cuwan makes no promise of profit and no promise to limit a loss.')
    expect(copy.id.riskPage.sections[1].body).toContain(
      'Cuwan tidak menjanjikan keuntungan dan tidak menjanjikan batas kerugian.',
    )
  })
})

// Every number the page states, from its constant, and each constant pinned to the line of the Go
// source it is read from (command line at CHECKED_COMMIT). The page may not say a number the code
// does not have.
describe('the numbers on the page', () => {
  it('are the constants of the command line', () => {
    expect(LEVERAGE_CAP).toBe(20) // internal/live/engine.go: MaxLeverage = 20.0
    expect(LEVERAGE_MIN).toBe(1) // internal/cli/bot.go: "a whole number from 1 to %g"
    expect(STEP_SECONDS).toBe(5) // internal/cli/run.go: runEvery = 5 * time.Second
    expect(SPOT_DROP_PERCENT).toBe(5) // internal/live/guard.go: spotDrop = 0.05
  })

  const leverageRow = (lang: Locale) => copy[lang].what.items[2].body
  const guard = (lang: Locale) => copy[lang].riskPage.sections[2].body
  const cannot = (lang: Locale) => copy[lang].riskPage.sections[3].body

  it.each(LOCALES)('say the leverage range, the look interval and the spot drop the constants hold (%s)', (lang) => {
    const range = { en: `from ${LEVERAGE_MIN} to ${LEVERAGE_CAP}`, id: `dari ${LEVERAGE_MIN} sampai ${LEVERAGE_CAP}` }
    const every = { en: `every ${STEP_SECONDS} seconds`, id: `tiap ${STEP_SECONDS} detik` }
    const below = { en: `${SPOT_DROP_PERCENT}% below its range`, id: `${SPOT_DROP_PERCENT}% di bawah rentangnya` }
    expect(leverageRow(lang)).toContain(range[lang])
    expect(copy[lang].risk.body).toContain(every[lang])
    expect(cannot(lang)).toContain(every[lang])
    expect(guard(lang)).toContain(below[lang])
    expect(copy[lang].riskPage.sections[1].body).toContain(`${SPOT_DROP_PERCENT}%`)
    // No other number of seconds, levels of leverage or percent drop is stated next to those words.
    const all = leaves(copy[lang]).map(([, text]) => text).join('\n')
    for (const [, n] of all.matchAll(/(?:every|tiap) (\d+) (?:seconds|detik)/g)) expect(Number(n)).toBe(STEP_SECONDS)
    for (const m of all.matchAll(/from (\d+) to (\d+)|dari (\d+) sampai (\d+)/g)) {
      expect(Number(m[1] ?? m[3])).toBe(LEVERAGE_MIN)
      expect(Number(m[2] ?? m[4])).toBe(LEVERAGE_CAP)
    }
  })

  // The same constants, read from the Go source when a checkout is named. CI does not have the
  // checkout, so this one runs only where CUWAN_CLI_DIR is set (for example on the machine that
  // wrote the page); the literals above are what CI checks.
  const dir = process.env.CUWAN_CLI_DIR
  const source = (file: string) => readFileSync(join(dir ?? '', file), 'utf8')
  it.skipIf(!dir || !existsSync(join(dir, 'internal/live/engine.go')))('match the Go source', () => {
    expect(source('internal/live/engine.go')).toMatch(new RegExp(`MaxLeverage = ${LEVERAGE_CAP}\\.0`))
    expect(source('internal/cli/run.go')).toMatch(new RegExp(`runEvery = ${STEP_SECONDS} \\* time\\.Second`))
    expect(source('internal/live/guard.go')).toMatch(new RegExp(`spotDrop = ${SPOT_DROP_PERCENT / 100}\\b`))
    expect(source('internal/cli/bot.go')).toContain(`a whole number from ${LEVERAGE_MIN} to %g`)
  })
})

// Claims about what a command prints and what it asks. Each is what the code does at CHECKED_COMMIT:
// a dry run prints one line at a terminal and the list of orders as JSON (internal/cli/run.go
// dryRun, internal/out/out.go Print); a live start asks the person at the terminal, `--yes` skips
// the question, and an agent is told only by CUWAN_AGENT=1 or output that is not a terminal
// (internal/cli/cli.go confirm, internal/out/out.go Agent).
describe('what a dry run and a live start do', () => {
  const dryRun = (lang: Locale) => copy[lang].what.items[3]
  const liveStart = (lang: Locale) => copy[lang].what.items[4]

  it.each(LOCALES)('names the way to get the list of orders, and shows it (%s)', (lang) => {
    expect(dryRun(lang).body).toContain('`CUWAN_AGENT=1`')
    expect(dryRun(lang).commands).toContain('CUWAN_AGENT=1 cuwan run start btc-grid --dry-run')
    expect(copy[lang].riskPage.sections[9].body).toContain('CUWAN_AGENT=1 cuwan run start btc-grid --dry-run')
  })

  it.each(LOCALES)('says the prices of a dry run are before rounding (%s)', (lang) => {
    const word = { en: 'before Cuwan rounds', id: 'belum dibulatkan' }
    expect(dryRun(lang).body).toContain(word[lang])
  })

  it.each(LOCALES)('says what the live question is, that --yes skips it, and how an agent is told (%s)', (lang) => {
    const body = liveStart(lang).body
    expect(body).toContain('`--yes`')
    expect(body).toContain('`y` ')
    expect(body).toContain('`CUWAN_AGENT=1`')
    expect(body).toMatch(/not a terminal|bukan terminal/)
  })

  it('does not say what the code does not do', () => {
    // The first draft said a dry run "lists every order" and that an agent "cannot answer for you".
    const all = LOCALES.flatMap((lang) => leaves(copy[lang]).map(([, text]) => text)).join('\n')
    expect(all).not.toMatch(/lists every order|read every order|every order the grid would place/i)
    expect(all).not.toMatch(/mencantumkan setiap order|baca setiap order|membaca setiap order/i)
    expect(all).not.toMatch(/agent cannot answer|agen AI tidak bisa menjawab|type yes/i)
  })

  it.each(LOCALES)('says a halted bot needs run stop, and that a stop without --flatten leaves a position (%s)', (lang) => {
    const terminal = copy[lang].riskPage.sections[4].body
    expect(terminal).toContain('`cuwan run stop btc-grid`')
    expect(terminal).toMatch(/halted|terhenti/)
    const cannot = copy[lang].riskPage.sections[3].body
    expect(cannot).toContain('`--flatten`')
    expect(cannot).toMatch(/nothing is watching|tidak ada yang mengawasi/)
  })

  it.each(LOCALES)('says doctor checks the key store only once the store exists (%s)', (lang) => {
    // `cuwan doctor` prints "key store: not checked" until the store has been written (internal/cli/guide.go).
    expect(copy[lang].install.after).toMatch(/once the store exists|setelah penyimpanan ada/)
  })

  it.each(LOCALES)('says what a spot bot does at the drop, not only that you hold what you bought (%s)', (lang) => {
    const body = copy[lang].riskPage.sections[1].body
    expect(body).toMatch(/until a spot bot sells|sampai bot spot menjualnya/)
  })
})

describe('the Indonesian words of the shared word list', () => {
  const id = () => leaves(copy.id).map(([, text]) => text)

  it('use map, peladen and rantai kunci, one verb for placing an order, and no "baru testnet"', () => {
    const all = id().join('\n')
    expect(all).not.toMatch(/\bfolder\b/i)
    expect(all).not.toMatch(/\bserver\b/i)
    expect(all).not.toMatch(/keychain/i)
    expect(all).not.toMatch(/baru testnet/i)
    expect(all).not.toMatch(/(?:memasang|dipasang|pasang) order|order (?:yang )?(?:akan )?dipasang/i)
    expect(all).toContain('rantai kunci macOS')
    expect(all).toContain('Peladen')
    expect(all).toContain('Hanya testnet untuk saat ini')
  })

  it('do not tell the reader to put money at risk', () => {
    expect(id().join('\n')).not.toMatch(/Pakai hanya uang/i)
    expect(leaves(copy.en).map(([, text]) => text).join('\n')).not.toMatch(/Use only money/i)
  })
})
