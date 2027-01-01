// @ts-ignore -- a plain script; its types come from its JSDoc.
import { ALT } from '@/art/scenes.js'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  CHECKED_COMMIT,
  LEVERAGE_CAP,
  LOCALES,
  RELEASE_VERSION,
  SPOT_DROP_PERCENT,
  STEP_SECONDS,
  copy,
  isLocale,
  type Locale,
} from './copy'
import { PARTS } from './legal'
import { leaves } from './test-support'

/** The sections of the risk page by name, so a new section does not shift the index in every test. */
const RISK = { what: 0, loss: 1, guard: 2, exits: 3, cannot: 4, terminal: 5, keys: 6, where: 7, failure: 8, you: 9, before: 10 } as const

/**
 * Every string the site writes itself in one language: the copy, and Cuwan's part of the terms and the
 * privacy notice. The base text of those pages is copied from efolusi/efolusi and checked there.
 */
const own = (lang: Locale) => leaves({ copy: copy[lang], legal: PARTS[lang] })

describe('copy', () => {
  it('has the same shape in English and Indonesian', () => {
    expect(leaves(copy.id).map(([path]) => path).sort()).toEqual(leaves(copy.en).map(([path]) => path).sort())
    expect(copy.id.riskPage.sections).toHaveLength(copy.en.riskPage.sections.length)
  })

  it('has no em dash or en dash', () => {
    const hits = LOCALES.flatMap((lang) => own(lang).filter(([, text]) => /[\u2013\u2014]/.test(text)))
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

  it('names the leverage cap of the command line as a cap on the risk page, never as a feature', () => {
    // `cuwan schema` prints "max_leverage": 20. "up to 20x leverage" would read as an offer.
    expect(LEVERAGE_CAP).toBe(20)
    expect(copy.en.riskPage.sections[RISK.guard].body).toContain(`caps leverage at ${LEVERAGE_CAP}x`)
    expect(copy.id.riskPage.sections[RISK.guard].body).toContain(`membatasi leverage sampai ${LEVERAGE_CAP}x`)
    for (const lang of LOCALES) expect(own(lang).map(([, v]) => v).join('\n')).not.toMatch(/up to \d+x|hingga \d+x/i)
  })

  it('says which commit the risk page was written from, in the one constant, and only there', () => {
    expect(CHECKED_COMMIT).toMatch(/^[0-9a-f]{7}$/)
    for (const lang of LOCALES) {
      expect(copy[lang].riskPage.lede).toContain(CHECKED_COMMIT)
      expect(leaves(copy[lang].home).map(([, v]) => v).join('\n')).not.toContain(CHECKED_COMMIT)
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

/** Every `cuwan ...` command the copy of one language shows in backticks, as typed. */
function commandsIn(lang: Locale): string[] {
  const text = own(lang).map(([, value]) => value)
  return text.flatMap((value) => [...value.matchAll(/`((?:CUWAN_AGENT=1 )?cuwan [^`]+)`/g)].map((m) => m[1]))
}

describe('the commands on the page', () => {
  it.each(LOCALES)('exist in the command line and use only its flags (%s)', (lang) => {
    const lines = commandsIn(lang)
    expect(lines.length).toBeGreaterThanOrEqual(3)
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

})

// The landing page shows the released command line. What it shows as working is true of that release;
// a part that is not built yet (the apps, the hosted service, a Windows build) is named only under
// its "Coming soon" label. No sentence about the product is a plan ("will", "being built", "planned").
// No part names a gain, a return or safety of funds. The risk page and the legal pages say "no profit"
// and "not advice" in so many words, so they are not scanned here.
describe('the landing copy', () => {
  const MONEY = {
    en: /\b(profits?|earn\w*|income|returns?|gains?|yield|guarantee\w*|risk[- ]free|passive|safe\w*|protect\w*|secure your)\b/i,
    id: /\b(untung|keuntungan|penghasilan|pendapatan|imbal|jaminan|bebas risiko|pasif|aman|melindungi)\b/i,
  }
  const NOT_BUILT = {
    en: /sign[ -]?in|log[ -]?in|account|\bAI[- ]draft|phone|mobile|web app|dashboard|cloud|hosted|windows/i,
    // "masuk" alone is "to enter" (harga masuk, masuk lewat input); a sign-in is "masuk dengan" or "masuk ke akun".
    id: /\bmasuk (?:dengan|ke)\b|akun|draf AI|ponsel|aplikasi web|dasbor|cloud|terhosting|windows/i,
  }
  const SOON = { en: /Coming soon/, id: /[Ss]egera hadir/ }
  const PLAN = {
    en: /\b(will|being built|planned|in development|not available|first release|first version)\b/i,
    id: /\b(akan|dibangun|direncanakan|dikembangkan|belum tersedia|rilis pertama|versi pertama|nanti)\b/i,
  }

  // Every page the site writes itself, but the risk page and its cards, which say "no profit" in so many words.
  const landing = (lang: Locale) => {
    const skip = new Set(['riskPage', 'riskCards', 'soon'])
    return leaves(Object.fromEntries(Object.entries(copy[lang]).filter(([key]) => !skip.has(key))))
  }

  // A flag name in a code span is the command's own word, not a promise: only such spans are left out.
  const FLAG_SPAN = /`--[a-z][a-z-]*`/g
  const namesMoney = (lang: Locale, text: string) => MONEY[lang].test(text.replace(FLAG_SPAN, ''))

  it.each(LOCALES)('names no gain, return or safety of funds (%s)', (lang) => {
    expect(landing(lang).filter(([, text]) => namesMoney(lang, text))).toEqual([])
  })

  it('still refuses a gain word in plain text, and lets only a flag name in backticks through', () => {
    expect(namesMoney('en', 'The bot takes profit at the price you set.')).toBe(true)
    expect(namesMoney('en', 'The bot uses take-profit at the price you set.')).toBe(true)
    expect(namesMoney('en', '`take-profit` closes the bot.')).toBe(true)
    expect(namesMoney('en', '`--take-profit` closes the bot at the price you set.')).toBe(false)
  })

  it.each(LOCALES)('names a part that is not built only under its Coming soon label (%s)', (lang) => {
    // The hosted-service sentence of the lede is about other services, not about Cuwan.
    const hits = landing(lang).flatMap(([key, text]) =>
      text
        .split(/(?<=[.!?])\s+/)
        // "your own exchange account" is the reader's account at the exchange, not an account of Cuwan.
        .map((sentence) => sentence.replace(/exchange account|akun bursa/gi, ''))
        .filter((sentence) => NOT_BUILT[lang].test(sentence) && !SOON[lang].test(sentence) && !/^Hosted|^Layanan/.test(sentence))
        .map((sentence) => `${key}: ${sentence}`),
    )
    expect(hits).toEqual([])
    // The parts themselves (copy.soon) are drawn only beside the badge: src/components/pages.test.ts holds that.
    expect(Object.keys(copy[lang].soon).sort()).toEqual(['apps', 'hosted', 'sync', 'web', 'windows'])
    expect(copy[lang].home.later).toMatch(SOON[lang])
    expect(copy[lang].home.install.note).toMatch(SOON[lang])
  })

  it('says "command line" in Indonesian too', () => {
    const texts = [...leaves(copy.id).map(([, text]) => text), ...Object.values(ALT).map((alt) => alt.id)]
    expect(texts.filter((text) => /baris perintah/i.test(text))).toEqual([])
  })

  it.each(LOCALES)('writes nothing about the product as a plan (%s)', (lang) => {
    expect(landing(lang).filter(([, text]) => PLAN[lang].test(text))).toEqual([])
  })

  it.each(LOCALES)('says in the metadata, as on the page, which release is out (%s)', (lang) => {
    expect(copy[lang].meta.description).toContain(RELEASE_VERSION)
    expect(copy[lang].home.status).toContain(RELEASE_VERSION)
    expect(copy[lang].home.release.cta).toContain(`v${RELEASE_VERSION}`)
  })

  it.each(LOCALES)('says plainly that trading can lose all the money, next to the action (%s)', (lang) => {
    expect(copy[lang].home.risk.body).toMatch(lang === 'en' ? /lose all the money you put in/ : /menghabiskan seluruh uang/)
    expect(copy[lang].home.risk.body).toMatch(lang === 'en' ? /not investment advice/ : /bukan nasihat investasi/)
    // `confirm` (internal/cli/run.go): a live start waits for a person's yes; an agent is refused.
    expect(copy[lang].home.risk.body).toMatch(lang === 'en' ? /only after a person approves/ : /hanya setelah orang menyetujui/)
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
        // "to avoid liquidation" names what the preventive close is for; "avoids liquidation" is a promise.
        String.raw`(?!(?<=\bto\s)avoid\s+liquidation\b)avoid\w*`,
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
        String.raw`(?:keep|stay|remain)\w*(?=.*\b(?:small|low|down|minimal|manageable|in check|under control)\b)`,
      ]),
      // A promise of safety needs no word for a loss: "Cuwan is safe", "risk-free trading".
      safe: /\b(?:safe|safer|safest|safely|safety|risk[- ]free|riskless)\b/i,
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
        String.raw`(?!(?<=\buntuk\s)menghindari\s+likuidasi\b)menghindar\w*`,
        String.raw`terhindar`,
        String.raw`mengamankan`,
        String.raw`diamankan`,
        String.raw`menghentikan(?=\s+(?:kerugian|rugi|risiko))`,
        String.raw`terbatas`,
        String.raw`terkendali`,
        String.raw`menjaga(?=.*\b(?:kecil|rendah|terkendali|aman)\b)`,
        String.raw`dijaga(?=.*\b(?:kecil|rendah|terkendali|aman)\b)`,
        String.raw`tetap(?=.*\b(?:kecil|rendah|terkendali)\b)`,
      ]),
      safe: /\b(?:aman|bebas risiko|tanpa risiko)\b/i,
      loss: /\b(?:kerugian|rugi|merugi|risiko|kehilangan|likuidasi|dilikuidasi|uang|dana|modal|investasi|tabungan)\b/i,
      not: /\b(?:tidak|tak|takkan|bukan|tanpa|belum|jangan|tiada|nihil)\b/i,
      split: /[,;:()]|\b(?:dan|tetapi|tapi|namun|sehingga|jadi|sedangkan|karena|meskipun)\b/i,
      noLoss:
        /\b(?:tidak|tak|takkan)\s+(?:(?:akan|bisa|mungkin|pernah|dapat)\s+)*(?:(?:membiarkan|sampai)\s+(?:\w+\s+)?)?(?:rugi|merugi|kehilangan)\b/i,
    },
  }

  /** True when the sentence says Cuwan limits, cuts or prevents a loss and does not deny it first. */
  function promisesLimit(lang: Locale, sentence: string): boolean {
    const w = WORDS[lang]
    if (w.noLoss.test(sentence)) return true
    return sentence
      // Code in backticks is the command's own words, not a promise (`--stop-loss`, `cuwan bot add ... --stop-loss 85000`).
      .replace(/`[^`]*`/g, '')
      .replace(/\bnot only\b/gi, 'also')
      .split(w.split)
      .some((clause) => {
        const safe = w.safe.exec(clause)
        if (safe && !w.not.test(clause.slice(0, safe.index))) return true
        const verb = w.verb.exec(clause)
        if (!verb || !w.loss.test(clause)) return false
        return !w.not.test(clause.slice(0, verb.index))
      })
  }

  const sentences = (lang: Locale) =>
    own(lang).flatMap(([path, text]) => text.split(/(?<=[.!?])\s+/).map((sentence) => [path, sentence] as const))

  it.each(LOCALES)('names no way to limit a loss without saying it does not (%s)', (lang) => {
    const hits = sentences(lang).filter(([, s]) => promisesLimit(lang, s))
    expect(hits).toEqual([])
  })

  // The scan is only worth something if it can fail. These are promises it must refuse, and honest
  // sentences it must let through: a promise may not slip past, and a plain "does not" may not be refused.
  const PROMISES: Record<Locale, string[]> = {
    en: [
      'Cuwan limits your loss.',
      'A stop-loss limits your loss.',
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
      'Cuwan avoids liquidation for you.',
      'The guard stops your losses.',
      'Cuwan is safe to use, and it will not let you lose everything.',
      'Your capital is protected.',
      'Cuwan shields your funds from big drops.',
      "Cuwan won't let you lose more than you put in.",
      // The negation stands after the verb, so it does not deny it.
      'Cuwan limits losses without any setting.',
      'Cuwan is safe.',
      'Trade safely with a grid.',
      'Trading with Cuwan is risk-free.',
      'Your losses stay small.',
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
      'Cuwan menghindari likuidasi.',
      'Cuwan memotong kerugian Anda.',
      'Pengaman menghentikan kerugian.',
      'Berkat pengaman, kerugian Anda terbatas.',
      'Pengaman menjaga uang Anda tetap terkendali.',
      'Cuwan tidak akan membiarkan Anda rugi besar.',
      // The negation stands after the verb, so it does not deny it.
      'Pengaman membatasi kerugian tanpa pengaturan apa pun.',
      'Cuwan aman.',
      'Trading dengan Cuwan bebas risiko.',
      'Grid ini berjalan tanpa risiko.',
      'Kerugian Anda tetap kecil.',
      // Without the helper word (akan, bisa) it is the same promise.
      'Dengan Cuwan Anda tidak rugi.',
    ],
  }
  const HONEST: Record<Locale, string[]> = {
    en: [
      '`--take-profit` and `--stop-loss` flatten and stop at the prices you set.',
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
      'Trading with Cuwan is not safe.',
      'The guard closes the position early to avoid liquidation.',
      '`cuwan bot edit btc-grid --stop-loss 85000` sets the price where the bot sells, and you can still lose money.',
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
      'Trading dengan Cuwan tidak aman.',
      'Pengaman menutup posisi lebih awal untuk menghindari likuidasi.',
      '`cuwan bot edit btc-grid --stop-loss 85000` menetapkan harga jual bot, dan uang Anda tetap bisa hilang.',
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
    expect(STEP_SECONDS).toBe(5) // internal/cli/run.go: runEvery = 5 * time.Second
    expect(SPOT_DROP_PERCENT).toBe(5) // internal/live/guard.go: spotDrop = 0.05
  })

  const guard = (lang: Locale) => copy[lang].riskPage.sections[RISK.guard].body
  const cannot = (lang: Locale) => copy[lang].riskPage.sections[RISK.cannot].body

  it.each(LOCALES)('say the look interval and the spot drop the constants hold (%s)', (lang) => {
    const every = { en: `every ${STEP_SECONDS} seconds`, id: `tiap ${STEP_SECONDS} detik` }
    const below = { en: `${SPOT_DROP_PERCENT}% below its range`, id: `${SPOT_DROP_PERCENT}% di bawah rentangnya` }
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
  })

  it.skipIf(!have)('match what the command line does with Hyperliquid: it uses the testnet, not yet mainnet', () => {
    // The risk page says Cuwan uses the Hyperliquid testnet today and Hyperliquid mainnet is Coming soon.
    for (const lang of LOCALES) {
      const keys = copy[lang].riskPage.sections.find((s) => /Hyperliquid mainnet/.test(s.body))?.body ?? ''
      expect(keys, lang).toMatch(lang === 'en' ? /Cuwan uses on the Hyperliquid testnet today/ : /dipakai Cuwan di testnet Hyperliquid/)
    }
    expect(source('internal/exchangex/exchangex.go')).toContain('func TestnetOnly(venue string) bool { return venue == "hyperliquid" }')
    expect(source('internal/cli/run.go')).toContain('if exchangex.TestnetOnly(l.x.Venue) && !l.x.Testnet {')
  })

  it.skipIf(!have)('match the start question the home page shows', async () => {
    // src/components/HomePage.tsx draws the question of `run start` for the README's bot from these lines.
    const q = source('internal/cli/question.go')
    for (const line of [
      'return "LIVE, REAL MONEY"',
      '"%s: start bot %q and place its grid?"',
      'fmt.Sprintf("exchange: %q (%s %s, %s)", t.Exchange, t.Venue, t.Market, where)',
      'fmt.Sprintf("futures, %gx leverage", t.Leverage)',
      'fmt.Sprintf("range: %g to %g, %d levels", t.Lower, t.Upper, t.Levels)',
      'fmt.Sprintf("%g per order", t.OrderSize)',
      's := "most the grid can spend: " + num(total) + " quote, if every level buys"',
      's += fmt.Sprintf(" (margin about %s at %gx)", num(total/t.Leverage), t.Leverage)',
      'tp, sl := "none", "none"',
      'live.OnExitPause: "pause (cancel the grid while the price is out of range, place it again when it is back)"',
      'now := fmt.Sprintf("price now: about %g", price)',
    ]) expect(q, line).toContain(line)
    expect(source('internal/cli/cli.go')).toContain('return fmt.Errorf("NEEDS_PERSON: a person runs this: %s\\ncuwan will ask them:\\n%s", command, question)')
    const { startQuestion } = await import('@/components/HomePage')
    const shown = startQuestion()
    expect(shown.lines).toHaveLength(9)
  })

  it.skipIf(!have)('match the licence the page names', () => {
    // The landing page and the footer say the code is open under AGPL-3.0.
    expect(source('LICENSE')).toMatch(/^\s*GNU AFFERO GENERAL PUBLIC LICENSE\s+Version 3,/)
    for (const lang of LOCALES) {
      expect(copy[lang].home.open).toContain('AGPL-3.0')
      expect(copy[lang].footer.note).toContain('AGPL-3.0')
    }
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
    // A plain stop asks nobody but when the bot holds a position or Cuwan cannot tell; --flatten always asks.
    expect(run).toContain('if flatten || holdsPosition(&l.rt) || filledOnVenue(e, &l) {')
    // An agent is refused a live start and the removal of a bot or a secret.
    for (const [file, call] of [
      ['internal/cli/run.go', 'confirm("cuwan run start "'],
      ['internal/cli/bot.go', 'confirm("cuwan bot rm "'],
      ['internal/cli/vault.go', 'confirm("cuwan secret rm "'],
    ]) {
      expect(source(file), file).toContain(call)
    }
  })

  it.skipIf(!have)('match where the Go source asks for a live start', () => {
    const confirm = source('internal/cli/cli.go')
    expect(confirm).toMatch(/if goos == "darwin" \{\s*allowed, err := askInWindow\(question, yes\)/)
    expect(confirm).toContain('if line == "y" || line == "yes" {')
    expect(source('internal/cli/window.go')).toContain('default button "Cancel"')
    expect(source('internal/cli/run.go')).toContain('startQuestion(l, shown, price), "Start")')
  })

  // Only the CI step that checks the command line out sets CUWAN_REQUIRE_CLI. The Deploy workflow
  // and CI's deploy-like step run the same tests with no checkout, so they are not asked for one.
  it.runIf(process.env.CUWAN_REQUIRE_CLI === '1')('has the command line checked out in CI, so the tests above do not skip', () => {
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
// dryRun, internal/out/out.go Print); a live start asks the person in a window on macOS and at
// the terminal on Linux, no flag skips the question, and an agent is told only by CUWAN_AGENT=1 or
// output that is not a terminal
// (internal/cli/cli.go confirm, internal/out/out.go Agent).
describe('what a dry run and a live start do', () => {
  it.each(LOCALES)('names the way to get the list of orders (%s)', (lang) => {
    expect(copy[lang].riskPage.sections[RISK.before].body).toContain('CUWAN_AGENT=1 cuwan run start btc-grid --dry-run')
  })

  it.each(LOCALES)('says Cuwan does the rounding, of prices and sizes, before the first live order (%s)', (lang) => {
    // `roundReq` (internal/live/round.go) rounds before an order is sent; the exchange does not.
    const sentence = {
      en: "prices and sizes are before Cuwan rounds them to the exchange's price and size steps",
      id: 'harga dan ukuran di sana belum dibulatkan cuwan ke langkah harga dan ukuran milik bursa',
    }
    expect(copy[lang].riskPage.sections[RISK.before].body.toLowerCase()).toContain(sentence[lang].toLowerCase())
  })

  it('does not say the exchange rounds, in the English risk page', () => {
    // The first draft said "before the exchange's rounding": the rounding is Cuwan's, before it sends.
    expect(copy.en.riskPage.sections[RISK.before].body).not.toMatch(/exchange's rounding/)
  })

  it('does not say what the code does not do', () => {
    // The first draft said a dry run "lists every order" and that an agent "cannot answer for you".
    const all = LOCALES.flatMap((lang) => own(lang).map(([, text]) => text)).join('\n')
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

  it.each(LOCALES)('says where a live start asks, per system, the same on the home page and the risk page (%s)', (lang) => {
    // `confirm` (internal/cli/cli.go): a window on macOS, the terminal on Linux.
    const { mac, linux } = copy[lang].home.approve
    const before = copy[lang].riskPage.sections[RISK.before].body
    const parts = {
      en: {
        mac: 'On macOS, a live start asks you in a window of its own: Cancel is the default, and Start starts the bot.',
        linux: 'On Linux, it asks at your terminal, and `y` or `yes` starts the bot.',
        window: /window of its own/,
        old: /a live start asks a question at your terminal/,
      },
      id: {
        mac: 'Di macOS, Cuwan meminta persetujuan Anda di jendela tersendiri: Cancel adalah pilihan bawaan, dan Start memulai bot.',
        linux: 'Di Linux, pertanyaannya muncul di terminal Anda, dan `y` atau `yes` memulai bot.',
        window: /jendela tersendiri/i,
        old: /diawali pertanyaan di terminal Anda/,
      },
    }[lang]
    expect(before).toContain(parts.mac)
    expect(before).toContain(parts.linux)
    expect(mac.body).toMatch(parts.window)
    expect(linux.body).toContain('terminal')
    // No page gives the terminal as the one place for every system.
    for (const [path, text] of own(lang)) expect(text, path).not.toMatch(parts.old)
  })

  it.each(LOCALES)('says what a person can do about a computer that sleeps (%s)', (lang) => {
    const parts = {
      en: [
        'Keep the computer awake while a bot runs, or stop the bot before the computer sleeps: `cuwan run stop btc-grid` cancels its orders, and with `--flatten` it also closes the bot\'s own position.',
        "On macOS, `caffeinate -i` in a second terminal keeps an idle Mac awake until you end it; closing a laptop's lid can still put it to sleep.",
      ],
      id: [
        'Jaga agar komputer tidak tidur selama bot berjalan, atau hentikan bot sebelum komputer tidur: `cuwan run stop btc-grid` membatalkan ordernya, dan dengan `--flatten` juga menutup posisi milik bot itu.',
        'Di macOS, `caffeinate -i` di terminal kedua membuat Mac yang sedang tidak dipakai tetap bangun sampai Anda menghentikannya; menutup layar laptop tetap bisa membuatnya tidur.',
      ],
    }
    for (const part of parts[lang]) expect(copy[lang].riskPage.sections[RISK.terminal].body).toContain(part)
  })

  it.each(LOCALES)('gives the spot stop of the home page as the default, with the exit modes that change it (%s)', (lang) => {
    // `guard` (internal/live/guard.go) sells below 5% of the range as it stands; `exits` (exits.go) sells
    // at once with `stop` and moves the range with `trail`.
    const body = copy[lang].home.guards.spot.body
    const parts = {
      en: ['By default, a spot bot sells', 'more than 5% below its range', '`stop` sells as soon as the price leaves the range', 'the 5% is counted from the moved range'],
      id: ['Jika `--on-exit` tidak diatur, bot spot menjual', 'lebih dari 5% di bawah rentangnya', '`stop` menjual segera setelah harga keluar dari rentang', '5% dihitung dari rentang yang sudah bergeser'],
    }
    for (const part of parts[lang]) expect(body).toContain(part)
    for (const word of ['`--on-exit`', '`stop`', '`trail`']) expect(body).toContain(word)
    // The guard stops the bot (Flatten sets "stopped"); "halted" is another state.
    expect(body).not.toMatch(/\bhalt|terhenti/)
  })

  // The exit modes of `--on-exit` (internal/live/exits.go, internal/cli/bot.go). The 5% drop is the guard,
  // and the guard is measured from the range as it stands. With `trail` the range moves down with the price,
  // so a steady fall never reaches the 5%; the sale comes at one range width below the range that was set
  // (exits.go, `trail`), for the bot on the page (90000 to 110000) below 70000.
  const example = /below (\d+) for a range of (\d+) to (\d+)/.exec(copy.en.riskPage.sections[RISK.exits].body)
  const [trailLimit, lower, upper] = [1, 2, 3].map((i) => Number(example?.[i]))

  it('gives a trail limit one range width below the range of its own example', () => {
    expect([lower, upper, trailLimit]).toEqual([90000, 110000, 70000])
    expect(trailLimit).toBe(lower - (upper - lower))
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
        `Bot spot dengan \`trail\` menjual dan berhenti saat harga turun lebih dari satu lebar rentang di bawah rentang yang Anda tentukan (di bawah ${trailLimit} untuk rentang ${lower} sampai ${upper}), kecuali pengaman 5% bertindak lebih dulu.`,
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

describe('the source lines of the pages', () => {
  it('name a file of the command line, never a line number, which goes stale with the next change of that file', () => {
    for (const lang of LOCALES) for (const [path, text] of own(lang)) expect(text, `${lang} ${path}`).not.toMatch(/\.go:\d+/)
  })
})

describe('the Indonesian words of the shared word list', () => {
  const id = () => own('id').map(([, text]) => text)

  it('use file, folder, browser, server and rantai kunci, one verb for placing an order, and no "baru testnet" or "hanya testnet"', () => {
    const all = id().join('\n')
    // Legal text (cuwan's own part and the shared base) changes only in a new legal version, with the
    // owner's yes, so the word check covers the page copy only.
    const pages = own('id').filter(([path]) => !path.startsWith('legal')).map(([, text]) => text).join('\n')
    expect(pages).not.toMatch(/\b(?:berkas|map|peramban)\b/i)
    // "server", as efolusi.com, the shared legal text and the other product sites write it.
    expect(all).not.toMatch(/peladen/i)
    expect(all).not.toMatch(/keychain/i)
    expect(all).not.toMatch(/keyring/i)
    expect(all).not.toMatch(/baru testnet/i)
    expect(all).not.toMatch(/(?:memasang|dipasang|pasang) order|order (?:yang )?(?:akan )?dipasang/i)
    expect(all).toContain('rantai kunci macOS')
    expect(all).toContain('Server yang dihubungi Cuwan')
    expect(all).not.toMatch(/hanya testnet/i)
    expect(all).toContain('Hyperliquid mainnet: segera hadir')
  })

  it('do not tell the reader to put money at risk', () => {
    expect(id().join('\n')).not.toMatch(/Pakai hanya uang/i)
    expect(own('en').map(([, text]) => text).join('\n')).not.toMatch(/Use only money/i)
  })
})

describe('the risk page about Hyperliquid', () => {
  const keys = (lang: Locale) => copy[lang].riskPage.sections.find((s) => /^(The keys it needs|Kunci yang dibutuhkan)$/.test(s.title))?.body ?? ''

  it('says the testnet works today and mainnet is Coming soon, under the agreed label', () => {
    // The two languages say the same thing: Cuwan uses the Hyperliquid testnet today.
    expect(keys('en')).toContain('a wallet key for Hyperliquid, which Cuwan uses on the Hyperliquid testnet today. Hyperliquid mainnet: Coming soon.')
    expect(keys('id')).toContain('kunci dompet untuk Hyperliquid, yang saat ini dipakai Cuwan di testnet Hyperliquid. Hyperliquid mainnet: segera hadir.')
    for (const lang of LOCALES) expect(keys(lang)).not.toMatch(/testnet only for now|untuk saat ini\)/)
  })
})

describe('the risk page about a bot that was still running', () => {
  it('says it is the process that ends when a bot is still running, in Indonesian as in English', () => {
    const sentence = {
      en: 'A bot still marked running after `kill -9` or a power cut picks up the same run when you start it again.',
      id: 'Bot yang masih ditandai running setelah `kill -9` atau mati listrik melanjutkan jalannya yang sama saat Anda memulainya lagi.',
    }
    for (const lang of LOCALES) expect(copy[lang].riskPage.sections[RISK.terminal].body).toContain(sentence[lang])
    expect(copy.id.riskPage.sections[RISK.terminal].body).not.toContain('saat berhenti')
  })
})
