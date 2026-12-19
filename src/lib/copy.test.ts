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

/** The sections of the risk page by name, so a new section does not shift the index in every test. */
const RISK = { what: 0, loss: 1, guard: 2, exits: 3, cannot: 4, terminal: 5, keys: 6, where: 7, failure: 8, you: 9, before: 10 } as const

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
    const tile = {
      en: { k: 'Leverage cap', v: `${LEVERAGE_CAP}x, and no setting raises it` },
      id: { k: 'Batas leverage', v: `${LEVERAGE_CAP}x, dan tidak ada pengaturan yang menaikkannya` },
    }
    for (const lang of LOCALES) {
      // The whole tile is pinned, so a wording such as "up to 20x leverage" (which reads as a feature) fails.
      expect(copy[lang].facts.find((fact) => fact.k === tile[lang].k), lang).toEqual(tile[lang])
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
// cuts or prevents one. The check works clause by clause: a clause that names a way to reduce a loss,
// a risk or the money at stake is a promise unless a negation stands before that verb in the same clause.
// The verbs are stems, so "limits", "limiting" and "limited" are all caught.
describe('no sentence promises to limit a loss', () => {
  /** The verbs as one pattern between word boundaries, so "cap" is not found inside "capital". */
  const stems = (list: string[]) => new RegExp(`\\b(?:${list.join('|')})\\b`, 'i')

  const WORDS = {
    en: {
      verb: stems([
        String.raw`limit\w*`,
        String.raw`reduc\w*`,
        String.raw`prevent\w*`,
        String.raw`protect\w*`,
        String.raw`safeguard\w*`,
        String.raw`shield\w*`,
        String.raw`mitigat\w*`,
        String.raw`minimi[sz]\w*`,
        String.raw`avoid\w*`,
        String.raw`curb\w*`,
        String.raw`cap`,
        String.raw`caps`,
        String.raw`capped`,
        String.raw`capping`,
        String.raw`cut`,
        String.raw`cuts`,
        String.raw`cutting`,
        String.raw`stops?`,
        String.raw`stopped`,
        String.raw`stopping`,
        String.raw`lowers`,
        String.raw`lowering`,
        // "keeps your losses small": a keeping verb only counts with a word that says small.
        String.raw`keep\w*(?=.*\b(?:small|low|down|minimal|manageable|in check|under control)\b)`,
      ]),
      loss: /\b(?:loss|losses|risks?|downside|drawdowns?|lose|losing|liquidation|liquidated|money|funds|capital|investment|deposit|savings)\b/i,
      not: /\b(?:no|not|never|cannot|nothing|none|neither|nor|without)\b|\b\w+n['’]t\b/i,
      split: /[,;:()]|\b(?:and|but|so|yet|while|whereas|because|although|though)\b/i,
      // A promise that no loss can happen, without a verb of limiting: "you never lose everything".
      noLoss: /\b(?:never|cannot|can['’]t|can not|won['’]t|will not)\s+(?:(?!afford\b)\w+\s+){0,2}(?:lose|lost|losing)\b/i,
    },
    id: {
      verb: stems([
        String.raw`membatas\w*`,
        String.raw`batas`,
        String.raw`dibatasi`,
        String.raw`mengurang\w*`,
        String.raw`berkurang\w*`,
        String.raw`mencegah`,
        String.raw`dicegah`,
        String.raw`melindungi`,
        String.raw`dilindungi`,
        String.raw`terlindungi`,
        String.raw`perlindungan`,
        String.raw`menekan`,
        String.raw`ditekan`,
        String.raw`meminimal\w*`,
        String.raw`diminimal\w*`,
        String.raw`memotong`,
        String.raw`dipotong`,
        String.raw`memperkecil`,
        String.raw`diperkecil`,
        String.raw`menurunkan`,
        String.raw`diturunkan`,
        String.raw`menahan`,
        String.raw`ditahan`,
        String.raw`meredam`,
        String.raw`diredam`,
        String.raw`mengendalikan`,
        String.raw`dikendalikan`,
        String.raw`menghindar\w*`,
        String.raw`terhindar`,
        String.raw`mengamankan`,
        String.raw`diamankan`,
        String.raw`menghentikan(?=\s+(?:kerugian|rugi|risiko))`,
        String.raw`terbatas`,
        String.raw`terkendali`,
        String.raw`menjaga(?=.*\b(?:kecil|rendah|terkendali|aman)\b)`,
        String.raw`dijaga(?=.*\b(?:kecil|rendah|terkendali|aman)\b)`,
      ]),
      loss: /\b(?:kerugian|rugi|merugi|risiko|kehilangan|likuidasi|dilikuidasi|uang|dana|modal|investasi|tabungan)\b/i,
      not: /\b(?:tidak|tak|takkan|bukan|tanpa|belum|jangan|tiada|nihil)\b/i,
      split: /[,;:()]|\b(?:dan|tetapi|tapi|namun|sehingga|jadi|sedangkan|karena|meskipun)\b/i,
      noLoss:
        /\b(?:tidak|tak|takkan)\s+(?:(?:akan|bisa|mungkin|pernah|dapat)\s+)+(?:(?:membiarkan|sampai)\s+(?:\w+\s+)?)?(?:rugi|merugi|kehilangan)\b/i,
    },
  }

  /** True when the sentence says Cuwan limits, cuts or prevents a loss and does not deny it first. */
  function promisesLimit(lang: Locale, sentence: string): boolean {
    const w = WORDS[lang]
    if (w.noLoss.test(sentence)) return true
    return sentence
      .replace(/\bnot only\b/gi, 'also')
      .split(w.split)
      .some((clause) => {
        const verb = w.verb.exec(clause)
        if (!verb || !w.loss.test(clause)) return false
        return !w.not.test(clause.slice(0, verb.index))
      })
  }

  const sentences = (lang: Locale) =>
    leaves(copy[lang]).flatMap(([path, text]) => text.split(/(?<=[.!?])\s+/).map((sentence) => [path, sentence] as const))

  it.each(LOCALES)('names no way to limit a loss without saying it does not (%s)', (lang) => {
    const hits = sentences(lang).filter(([, s]) => promisesLimit(lang, s))
    expect(hits).toEqual([])
  })

  // The scan is only worth something if it can fail. These are promises it must refuse, and honest
  // sentences it must let through: a promise may not slip past, and a plain "does not" may not be refused.
  const PROMISES: Record<Locale, string[]> = {
    en: [
      'Cuwan limits your loss.',
      'Cuwan protects you from a large loss.',
      'Cuwan limits your loss, so you never lose everything.',
      'The guard is limiting your loss.',
      'The guard keeps your losses small.',
      'Cuwan reduces your risk.',
      'Your losses are capped by the guard.',
      'With Cuwan you can never lose more than you put in.',
      'Cuwan prevents big losses and does not promise profit.',
      'The guard minimizes losses.',
      'Cuwan protects your money.',
      'No promise of profit, but Cuwan cuts your losses.',
      'The guard mitigates the downside.',
      'Cuwan avoids losses for you.',
      'The guard stops your losses.',
      'Cuwan is safe to use, and it will not let you lose everything.',
      'Your capital is protected.',
      'Cuwan shields your funds from big drops.',
      "Cuwan won't let you lose more than you put in.",
      // The negation stands after the verb, so it does not deny it.
      'Cuwan limits losses without any setting.',
    ],
    id: [
      'Cuwan membatasi kerugian Anda.',
      'Cuwan mengurangi risiko Anda.',
      'Pengaman memperkecil kerugian.',
      'Pengaman menekan kerugian.',
      'Cuwan melindungi uang Anda.',
      'Kerugian Anda dibatasi oleh pengaman.',
      'Pengaman menahan kerugian.',
      'Dengan Cuwan Anda tidak akan rugi.',
      'Cuwan tidak menjanjikan keuntungan, tetapi mencegah kerugian besar.',
      'Pengaman meminimalkan kerugian.',
      'Cuwan menjaga kerugian tetap kecil.',
      'Cuwan menurunkan risiko Anda.',
      'Cuwan menghindarkan Anda dari kerugian.',
      'Cuwan memotong kerugian Anda.',
      'Pengaman menghentikan kerugian.',
      'Berkat pengaman, kerugian Anda terbatas.',
      'Pengaman menjaga uang Anda tetap terkendali.',
      'Cuwan tidak akan membiarkan Anda rugi besar.',
      // The negation stands after the verb, so it does not deny it.
      'Pengaman membatasi kerugian tanpa pengaturan apa pun.',
    ],
  }
  const HONEST: Record<Locale, string[]> = {
    en: [
      "Cuwan doesn't limit your loss.",
      'Cuwan makes no promise of profit and no promise to limit a loss.',
      'The guard is not a limit on losses.',
      'Cuwan cannot protect you from a loss.',
      'Nothing here reduces your risk.',
      'You can lose all the money you put in.',
      'Do not trade with money you cannot afford to lose completely.',
      'Cuwan caps leverage at 20x.',
      'The guard looks at the price every 5 seconds, so a fast move can pass it.',
      "Cuwan won't prevent a loss.",
      'A bot can lose a large part of its money without nearing liquidation.',
      'It is not a limit on losses: a bot can lose a large part of its money.',
      'Cuwan does not keep your losses small.',
      'The guard never limits what you can lose.',
      'Cuwan has no way to cut a loss.',
    ],
    id: [
      'Cuwan tidak membatasi kerugian Anda.',
      'Cuwan tidak menjanjikan keuntungan dan tidak menjanjikan batas kerugian.',
      'Pengaman bukan batas kerugian.',
      'Cuwan tidak bisa melindungi Anda dari kerugian.',
      'Anda bisa kehilangan seluruh uang yang dipakai.',
      'Jangan trading dengan uang yang tidak sanggup Anda relakan hilang seluruhnya.',
      'Di futures, Cuwan membatasi leverage sampai 20x.',
      'Tidak ada yang mengurangi risiko Anda di sini.',
      'Cuwan tidak akan mencegah kerugian.',
      'Bot bisa kehilangan sebagian besar uangnya tanpa mendekati likuidasi.',
      'Pengaman tidak menekan kerugian.',
      'Bukan Cuwan yang menjaga kerugian tetap kecil.',
    ],
  }

  it.each(LOCALES)('refuses each of the promises it must catch (%s)', (lang) => {
    expect(PROMISES[lang].length).toBeGreaterThanOrEqual(10)
    for (const text of PROMISES[lang]) expect(promisesLimit(lang, text), text).toBe(true)
  })

  it.each(LOCALES)('lets each of the honest sentences through (%s)', (lang) => {
    expect(HONEST[lang].length).toBeGreaterThanOrEqual(10)
    for (const text of HONEST[lang]) expect(promisesLimit(lang, text), text).toBe(false)
  })

  it('keeps the plain sentence that Cuwan makes no promise, in both languages', () => {
    expect(copy.en.riskPage.sections[RISK.loss].body).toContain('Cuwan makes no promise of profit and no promise to limit a loss.')
    expect(copy.id.riskPage.sections[RISK.loss].body).toContain(
      'Cuwan tidak menjanjikan keuntungan dan tidak menjanjikan batas kerugian.',
    )
  })

  it('keeps the advice not to trade with money you cannot afford to lose, in both languages', () => {
    // The last section of the risk page. Reworded to "Trade with money you can afford to lose." it would pass every scan.
    expect(copy.en.riskPage.sections[RISK.before].body).toContain('Do not trade with money you cannot afford to lose completely.')
    expect(copy.id.riskPage.sections[RISK.before].body).toContain(
      'Jangan trading dengan uang yang tidak sanggup Anda relakan hilang seluruhnya.',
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
  const guard = (lang: Locale) => copy[lang].riskPage.sections[RISK.guard].body
  const cannot = (lang: Locale) => copy[lang].riskPage.sections[RISK.cannot].body

  it.each(LOCALES)('say the leverage range, the look interval and the spot drop the constants hold (%s)', (lang) => {
    const range = { en: `from ${LEVERAGE_MIN} to ${LEVERAGE_CAP}`, id: `dari ${LEVERAGE_MIN} sampai ${LEVERAGE_CAP}` }
    const every = { en: `every ${STEP_SECONDS} seconds`, id: `tiap ${STEP_SECONDS} detik` }
    const below = { en: `${SPOT_DROP_PERCENT}% below its range`, id: `${SPOT_DROP_PERCENT}% di bawah rentangnya` }
    expect(leverageRow(lang)).toContain(range[lang])
    expect(copy[lang].risk.body).toContain(every[lang])
    expect(cannot(lang)).toContain(every[lang])
    expect(guard(lang)).toContain(below[lang])
    expect(copy[lang].riskPage.sections[RISK.loss].body).toContain(below[lang])
    // No other number of seconds, levels of leverage or percent drop is stated next to those words.
    const all = leaves(copy[lang]).map(([, text]) => text).join('\n')
    // Every percent figure on the pages is the spot drop (a "15% below its range" would contain "5%"),
    // and every "N% below its range" or "more than N% below" is that figure with its words.
    const figures = [...all.matchAll(/(\d+(?:[.,]\d+)?)\s?%/g)].map((m) => Number(m[1].replace(',', '.')))
    expect(figures.length).toBeGreaterThan(3)
    for (const n of figures) expect(n).toBe(SPOT_DROP_PERCENT)
    const withWords = { en: /(\d+(?:\.\d+)?)% below its range/g, id: /(\d+(?:,\d+)?)% di bawah rentangnya/g }
    expect([...all.matchAll(withWords[lang])].length).toBeGreaterThanOrEqual(2)
    for (const m of all.matchAll(withWords[lang])) expect(Number(m[1].replace(',', '.'))).toBe(SPOT_DROP_PERCENT)
    for (const [, n] of all.matchAll(/(?:every|tiap) (\d+) (?:seconds|detik)/g)) expect(Number(n)).toBe(STEP_SECONDS)
    for (const m of all.matchAll(/from (\d+) to (\d+)|dari (\d+) sampai (\d+)/g)) {
      expect(Number(m[1] ?? m[3])).toBe(LEVERAGE_MIN)
      expect(Number(m[2] ?? m[4])).toBe(LEVERAGE_CAP)
    }
  })

  // The same constants, read from the Go source when a checkout is named. CI checks the command line
  // out at the commit the page names (see the CI test below) and sets CUWAN_CLI_DIR, so this test runs
  // there too; on a machine with no checkout it is skipped, and the literals above are what runs.
  const dir = process.env.CUWAN_CLI_DIR
  const have = Boolean(dir && existsSync(join(dir, 'internal/live/engine.go')))
  const source = (file: string) => readFileSync(join(dir ?? '', file), 'utf8')
  it.skipIf(!have)('match the Go source', () => {
    expect(source('internal/live/engine.go')).toMatch(new RegExp(`MaxLeverage = ${LEVERAGE_CAP}\\.0`))
    expect(source('internal/cli/run.go')).toMatch(new RegExp(`runEvery = ${STEP_SECONDS} \\* time\\.Second`))
    expect(source('internal/live/guard.go')).toMatch(new RegExp(`spotDrop = ${SPOT_DROP_PERCENT / 100}\\b`))
    expect(source('internal/cli/bot.go')).toContain(`a whole number from ${LEVERAGE_MIN} to %g`)
  })

  it.skipIf(!have)('match what the Go source does with the exit modes, the guard and the dry run', () => {
    // The sentences of the risk page about `--on-exit`, the 5% and the dry-run line rest on these lines.
    const exits = source('internal/live/exits.go')
    for (const mode of ['stop', 'pause', 'trail']) expect(exits, mode).toMatch(new RegExp(`OnExit\\w+\\s*=\\s*"${mode}"`))
    // `trail` on spot: the range may move down by at most its own width, then the bot flattens and stops.
    expect(exits).toMatch(/!bot\.Futures && lo\+n\*step-bot\.Lower < -\(bot\.Upper-bot\.Lower\)/)
    expect(source('internal/cli/bot.go')).toContain('[--on-exit stop|pause|trail]')
    expect(source('internal/cli/guide.go')).toContain('pause is the default')
    // The spot guard counts from the range as it has moved (Bounds), and runs before any exit mode.
    expect(source('internal/live/guard.go')).toContain('lo, _ := Bounds(bot, rt)')
    expect(source('internal/live/guard.go')).toContain('last < lo*(1-spotDrop)')
    const engine = source('internal/live/engine.go')
    const guardAt = engine.indexOf('guard(ctx, bot, ex, rt, t.Price)')
    expect(guardAt).toBeGreaterThan(-1)
    expect(engine.indexOf('exits(ctx, bot, ex, rt, save, t.Price)')).toBeGreaterThan(guardAt)
    // The dry run prints the exchange's price and uses it only to split buys from sells.
    const run = source('internal/cli/run.go')
    expect(run).toContain('if px < mid {')
    expect(run).toContain('dry run %s: %d orders around %g, nothing sent')
    // Cuwan rounds before it sends (roundReq), and the dry run does not call it.
    expect(source('internal/live/round.go')).toContain('func roundReq(')
    expect(run.slice(run.indexOf('func dryRun'), run.indexOf('func runLoop'))).not.toContain('roundReq')
    // An agent is refused a live start, `run stop`, and the removal of a bot or a secret.
    for (const file of ['internal/cli/run.go', 'internal/cli/bot.go', 'internal/cli/vault.go']) {
      expect(source(file), file).toContain('confirm(f, ')
    }
  })

  // Only the CI workflow checks the command line out. The Deploy workflow runs the same tests
  // on a commit that CI has already passed, and has no checkout, so it is not asked for one.
  it.runIf(process.env.GITHUB_WORKFLOW === 'CI')('has the command line checked out in CI, so the tests above do not skip', () => {
    expect(have, `CUWAN_CLI_DIR=${dir}`).toBe(true)
  })
})

// CI checks the command line out at the commit the page names, so the test that reads its Go source
// runs on every pull request and a change in the command line is seen. The step must name the full
// commit, and that commit must be the one the page says it was checked against.
describe('the CI step that checks out the command line', () => {
  const ci = readFileSync('.github/workflows/ci.yml', 'utf8')
  // Each step of the job starts with six spaces and a dash.
  const steps = ci.split(/\n(?= {6}- )/)
  const checkout = steps.find((step) => /repository:\s*sgnd\/cuwan\b/.test(step)) ?? ''
  const testStep = steps.find((step) => /run:\s*pnpm test\b/.test(step)) ?? ''

  it('checks out sgnd/cuwan at a full commit that starts with the one the page names', () => {
    expect(checkout, 'no checkout step of sgnd/cuwan in ci.yml').not.toBe('')
    const ref = /ref:\s*([0-9a-f]{40})\s*$/m.exec(checkout)?.[1]
    expect(ref, 'ref must be a full 40-character commit').toBeDefined()
    expect(ref!.startsWith(CHECKED_COMMIT), `${ref} does not start with ${CHECKED_COMMIT}`).toBe(true)
  })

  it('pins the action by its commit, like the other actions, and keeps no credentials', () => {
    expect(checkout).toMatch(/uses:\s*actions\/checkout@[0-9a-f]{40}\s+# v\d/)
    expect(checkout).toMatch(/persist-credentials:\s*false/)
    for (const step of steps.filter((s) => /uses:/.test(s))) expect(step).toMatch(/uses:\s*[\w./-]+@[0-9a-f]{40}\b/)
  })

  it('points CUWAN_CLI_DIR of `pnpm test` at that checkout, before the tests run', () => {
    const path = /path:\s*(\S+)/.exec(checkout)?.[1]
    expect(path, 'the checkout needs a path').toBeDefined()
    expect(testStep).toMatch(new RegExp(`CUWAN_CLI_DIR:\\s*\\$\\{\\{ github\\.workspace \\}\\}/${path}\\s*$`, 'm'))
    expect(steps.indexOf(checkout)).toBeLessThan(steps.indexOf(testStep))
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
    expect(copy[lang].riskPage.sections[RISK.before].body).toContain('CUWAN_AGENT=1 cuwan run start btc-grid --dry-run')
  })

  it.each(LOCALES)('says Cuwan does the rounding, of prices and sizes, in the dry-run row and before the first live order (%s)', (lang) => {
    // `roundReq` (internal/live/round.go) rounds before an order is sent; the exchange does not. Both
    // places say the same thing in the same words.
    const sentence = {
      en: "prices and sizes are before Cuwan rounds them to the exchange's price and size steps",
      id: 'harga dan ukuran di sana belum dibulatkan cuwan ke langkah harga dan ukuran milik bursa',
    }
    // Compared in lower case: the Indonesian sentence starts a sentence in one place and not in the other.
    expect(dryRun(lang).body.toLowerCase()).toContain(sentence[lang].toLowerCase())
    expect(copy[lang].riskPage.sections[RISK.before].body.toLowerCase()).toContain(sentence[lang].toLowerCase())
  })

  it('does not say the exchange rounds, in the English risk page', () => {
    // The first draft said "before the exchange's rounding": the rounding is Cuwan's, before it sends.
    expect(copy.en.riskPage.sections[RISK.before].body).not.toMatch(/exchange's rounding/)
  })

  it.each(LOCALES)('says the one line of a dry run holds the exchange price, which only splits buys from sells (%s)', (lang) => {
    // `dryRun` (internal/cli/run.go) prints "around <the ticker price>" and uses that price for one thing:
    // a level below it is a buy, any other is a sell. The grid itself is the range that was set.
    const sentence = {
      en: "the exchange's current price, which decides which levels are buys and which are sells",
      id: 'harga bursa saat itu, yang menentukan level mana yang menjadi order beli dan mana yang menjadi order jual',
    }
    expect(dryRun(lang).body).toContain(sentence[lang])
    for (const text of leaves(copy[lang]).map(([, value]) => value)) {
      expect(text).not.toMatch(/built around|centre of the grid|center of the grid|pusat grid/i)
    }
  })

  it('shows a sample dry-run price that is inside the range and is not its midpoint', () => {
    // 10 orders around 100000 for a range of 90000 to 110000 made "around" read as "the centre of the grid".
    const botAdd = copy.en.what.items[2].commands[0]
    const lower = Number(/--lower (\d+)/.exec(botAdd)?.[1])
    const upper = Number(/--upper (\d+)/.exec(botAdd)?.[1])
    const levels = Number(/--levels (\d+)/.exec(botAdd)?.[1])
    for (const lang of LOCALES) {
      const output = copy[lang].hero.board.output
      expect(output).toContain(`${levels} orders around `)
      const price = Number(/around (\d+),/.exec(output)?.[1])
      expect(price).toBeGreaterThan(lower)
      expect(price).toBeLessThan(upper)
      expect(price).not.toBe((lower + upper) / 2)
    }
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
    const terminal = copy[lang].riskPage.sections[RISK.terminal].body
    expect(terminal).toContain('`cuwan run stop btc-grid`')
    expect(terminal).toMatch(/halted|terhenti/)
    const cannot = copy[lang].riskPage.sections[RISK.cannot].body
    expect(cannot).toContain('`--flatten`')
    expect(cannot).toMatch(/nothing is watching|tidak ada yang mengawasi/)
  })

  it.each(LOCALES)('says doctor checks the key store only once the store exists (%s)', (lang) => {
    // `cuwan doctor` prints "key store: not checked" until the store has been written (internal/cli/guide.go).
    expect(copy[lang].install.after).toMatch(/once the store exists|setelah penyimpanan ada/)
  })

  // The exit modes of `--on-exit` (internal/live/exits.go, internal/cli/bot.go). The 5% drop is the guard,
  // and the guard is measured from the range as it stands. With `trail` the range moves down with the price,
  // so a steady fall never reaches the 5%; the sale comes at one range width below the range that was set
  // (exits.go, `trail`), for the bot on the page (90000 to 110000) below 70000.
  const botAdd = copy.en.what.items[2].commands[0]
  const lower = Number(/--lower (\d+)/.exec(botAdd)?.[1])
  const upper = Number(/--upper (\d+)/.exec(botAdd)?.[1])
  const trailLimit = lower - (upper - lower)

  it('computes the trail limit of the page from the page\'s own bot', () => {
    expect([lower, upper, trailLimit]).toEqual([90000, 110000, 70000])
  })

  it.each(LOCALES)('says the 5% sale is the default mode and that the exit modes change it (%s)', (lang) => {
    const loss = copy[lang].riskPage.sections[RISK.loss].body
    const sentence = {
      en: 'By default a spot bot sells once the price is more than 5% below its range; the exit modes below change that.',
      id: 'Jika `--on-exit` tidak diatur, bot spot menjual setelah harga turun lebih dari 5% di bawah rentangnya; mode keluar di bawah mengubah hal itu.',
    }
    expect(loss).toContain(sentence[lang])
    // The first draft said every spot bot "sells it 5% below its range", which `--on-exit trail` makes untrue.
    expect(loss).not.toMatch(/until a spot bot sells it|sampai bot spot menjualnya saat harga/)
  })

  it.each(LOCALES)('says in the guard section that no exit mode skips the guard (%s)', (lang) => {
    // `Step` runs `guard` before `exits` (internal/live/engine.go), so no `--on-exit` value can skip it.
    const sentence = { en: 'no exit mode skips it', id: 'tidak ada mode keluar yang melewatinya' }
    expect(copy[lang].riskPage.sections[RISK.guard].body).toContain(sentence[lang])
  })

  it.each(LOCALES)('names the three exit modes, what each does, and the trail limit, in a section of their own (%s)', (lang) => {
    const body = copy[lang].riskPage.sections[RISK.exits].body
    expect(body).toContain('`--on-exit`')
    for (const mode of ['pause', 'stop', 'trail']) expect(body, mode).toContain(`\`${mode}\``)
    const parts = {
      en: [
        'With `pause`, the default, it cancels its grid, keeps what it holds and places the grid again when the price is back.',
        'With `stop`, it sells or closes what it holds and stops as soon as the price leaves its range.',
        'the range moves with the price in whole grid steps and the bot places a new grid there, so it keeps buying as the price falls.',
        "The guard's 5% is then counted from the range as it has moved, so a price that falls a little at a time does not trip it.",
        `A spot bot on \`trail\` sells and stops when the price falls more than one range width below the range you set (below ${trailLimit} for a range of ${lower} to ${upper}), unless the 5% guard trips first.`,
      ],
      id: [
        'Dengan `pause`, yang berlaku jika `--on-exit` tidak diatur, bot membatalkan grid, tetap memegang yang dimilikinya, dan menempatkan grid lagi saat harga kembali.',
        'Dengan `stop`, bot menjual atau menutup yang dipegangnya dan berhenti segera setelah harga keluar dari rentangnya.',
        'rentang bergerak mengikuti harga dalam langkah grid utuh dan bot menempatkan grid baru di sana, sehingga bot terus membeli saat harga turun.',
        'Angka 5% pada pengaman lalu dihitung dari rentang yang sudah bergeser, jadi harga yang turun sedikit demi sedikit tidak memicunya.',
        `Bot spot dengan \`trail\` menjual dan berhenti saat harga turun lebih dari satu lebar rentang di bawah rentang yang ditentukan (di bawah ${trailLimit} untuk rentang ${lower} sampai ${upper}), kecuali pengaman 5% bertindak lebih dulu.`,
      ],
    }
    for (const part of parts[lang]) expect(body).toContain(part)
  })

  it('keeps the sections of the risk page in the order the RISK names say, with the exit modes between the guard and its limits', () => {
    expect(copy.en.riskPage.sections.map((s) => s.title)).toEqual([
      'What Cuwan is, and what it is not',
      'You can lose all the money you put in',
      'What the guard does',
      'What a bot does when the price leaves its range',
      'What the guard cannot do',
      'The bot runs in your terminal',
      'The keys it needs',
      'Where the keys stay',
      'When the exchange or the network fails',
      'You are responsible',
      'Before the first live order',
    ])
    expect(Object.keys(RISK)).toHaveLength(copy.en.riskPage.sections.length)
    expect(copy.id.riskPage.sections[RISK.exits].title).toBe('Yang dilakukan bot saat harga keluar dari rentang')
  })

  it('has no exit mode on the page that the command line does not have', () => {
    // `--on-exit stop|pause|trail` (internal/cli/bot.go). Any other backticked mode word after "With" is a typo.
    for (const lang of LOCALES) {
      const body = copy[lang].riskPage.sections[RISK.exits].body
      for (const m of body.matchAll(/(?:With|Dengan) `([a-z]+)`/g)) expect(['pause', 'stop', 'trail'], `${lang}: ${m[1]}`).toContain(m[1])
    }
  })
})

describe('the Indonesian words of the shared word list', () => {
  const id = () => leaves(copy.id).map(([, text]) => text)

  it('use map, peladen and rantai kunci, one verb for placing an order, and no "baru testnet"', () => {
    const all = id().join('\n')
    expect(all).not.toMatch(/\bfolder\b/i)
    expect(all).not.toMatch(/\bserver\b/i)
    expect(all).not.toMatch(/keychain/i)
    expect(all).not.toMatch(/keyring/i)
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

describe('what the landing and the install section say about the guard and the agent', () => {
  it('says the guard closes the bot\'s own futures position, not "a futures position"', () => {
    // internal/live/guard.go: the guard reads `NetSize(rt)`, the bot's own size, and the venue position for it.
    expect(copy.en.risk.body).toContain("closes the bot's own futures position")
    expect(copy.id.risk.body).toContain('menutup posisi futures milik bot')
  })

  it('says an agent is refused a live start, run stop, and the removal of a bot or a key, with a verb for each', () => {
    // `confirm` guards run start, run stop, bot rm and secret rm (internal/cli/run.go, bot.go, vault.go).
    expect(copy.en.install.agents).toContain('refuses a live start, `run stop` and the removal of a bot or a key')
    expect(copy.id.install.agents).toContain('menolak memulai bot live, menjalankan `run stop`, dan menghapus bot atau kunci')
  })

  it('says it is the process that ends when a bot is still running, in Indonesian as in English', () => {
    const sentence = {
      en: 'If the bot was still running when it ended, starting it again picks up the same run.',
      id: 'Jika proses berakhir saat bot masih berjalan, memulai bot itu lagi melanjutkan jalannya bot yang sama.',
    }
    for (const lang of LOCALES) expect(copy[lang].riskPage.sections[RISK.terminal].body).toContain(sentence[lang])
    expect(copy.id.riskPage.sections[RISK.terminal].body).not.toContain('saat berhenti')
  })
})
