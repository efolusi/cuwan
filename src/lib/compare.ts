import { CHECKED_COMMIT, REPO_URL, type Locale } from './copy'

/**
 * The text of the Compare page, in both languages, as the content draft of 2026-12-27 gives it
 * (notes: efolusi/cuwan/plans/2026-12-27-cuwan-compare-page-draft.md). Cuwan's facts are cited at the CLI commit
 * the site checks (CHECKED_COMMIT); the competitors' facts at their README or docs as read on 2026-12-27.
 * Re-check the competitor cells before each Cuwan release and change COMPARE_CHECKED with them.
 */
export const COMPARE_CHECKED = '2026-12-27'

const cli = (file: string, lines: string) => `${REPO_URL}/blob/${CHECKED_COMMIT}/${file}#${lines}`
const FREQ = 'https://github.com/freqtrade/freqtrade'
const HUMMING = 'https://github.com/hummingbot/hummingbot'
const JESSE = 'https://github.com/jesse-ai/jesse'
const PASSIV = 'https://github.com/enarjord/passivbot'
const BTB = 'https://github.com/chrisleekr/binance-trading-bot'

/** Every source a cell names, by the ID of the draft's source table. */
export const SOURCES: Record<string, string> = {
  C1: cli('README.md', 'L221-L225'),
  C3: cli('docs/plan.md', 'L12-L19'),
  C4: cli('README.md', 'L46-L49'),
  C5: cli('docs/plan.md', 'L61'),
  C6: cli('README.md', 'L14-L17'),
  C7: cli('internal/cli/exchange.go', 'L136-L155'),
  C8: cli('README.md', 'L150-L152'),
  C9: cli('README.md', 'L188-L197'),
  C10: cli('README.md', 'L27-L28'),
  C11: cli('README.md', 'L50-L51'),
  F1: `${FREQ}/blob/develop/LICENSE`,
  F2: `${FREQ}#features`,
  F3: FREQ,
  F4: `${FREQ}#supported-exchange-marketplaces`,
  F5: `${FREQ}#features`,
  F6: `${FREQ}#features`,
  F7: 'https://www.freqtrade.io/en/stable/configuration/',
  F8: `${FREQ}#features`,
  F9: 'https://www.freqtrade.io/en/stable/leverage/#understand-liquidation_buffer',
  H1: `${HUMMING}/blob/master/LICENSE`,
  H2: HUMMING,
  H3: HUMMING,
  H4: HUMMING,
  H5: HUMMING,
  H6: HUMMING,
  H7: HUMMING,
  H8: 'https://github.com/hummingbot/hummingbot-site/blob/main/docs/client/installation.md',
  J1: `${JESSE}/blob/master/LICENSE`,
  J3: JESSE,
  J4: JESSE,
  J5: JESSE,
  J6: JESSE,
  J7: 'https://github.com/jesse-ai/docs/blob/master/docs/docs/livetrade.md',
  J8: 'https://github.com/jesse-ai/docs/blob/master/docs/docs/getting-started/environment-setup.md',
  P1: `${PASSIV}/blob/master/LICENSE`,
  P2: PASSIV,
  P3: PASSIV,
  P4: PASSIV,
  P6: PASSIV,
  P7: PASSIV,
  P8: PASSIV,
  P9: `${PASSIV}/blob/master/docs/equity_hard_stop_loss.md`,
  B1: `${BTB}/blob/main/LICENSE`,
  B2: BTB,
  B3: BTB,
  B4: `${BTB}/blob/main/docs/concepts/backtesting.md`,
  B6: BTB,
  B7: `${BTB}/blob/main/docs/user-guide/account/api-key.md`,
  B8: BTB,
}

export const PROJECTS = ['Cuwan', 'freqtrade', 'hummingbot', 'jesse', 'passivbot', 'binance-trading-bot'] as const

type Words = Record<Locale, string>
/**
 * One cell: its words, the sources it names, and, for a part of Cuwan that is not built yet, the words that stand
 * before the "Coming soon" chip. A cell with no source says "Not stated" (NOT_STATED).
 */
export type Cell = { text: Words; src: string[]; soon?: Words }
export type Row = { label: Words; cells: Cell[] }

export const NOT_STATED: Words = { en: 'Not stated', id: 'Tidak disebut' }
const none: Cell = { text: NOT_STATED, src: [] }
const c = (en: string, id: string, ...src: string[]): Cell => ({ text: { en, id }, src })

export const ROWS: Row[] = [
  {
    label: { en: 'Licence', id: 'Lisensi' },
    cells: [c('AGPL-3.0', 'AGPL-3.0', 'C1'), c('GPL-3.0', 'GPL-3.0', 'F1'), c('Apache-2.0', 'Apache-2.0', 'H1'), c('MIT', 'MIT', 'J1'), c('Unlicense', 'Unlicense', 'P1'), c('Apache-2.0', 'Apache-2.0', 'B1')],
  },
  {
    label: { en: 'Bot kinds', id: 'Jenis bot' },
    cells: [
      c('Grid, spot and futures', 'Grid, spot dan futures', 'C3'),
      c('Your own strategy in Python', 'Strategi Python buatan sendiri', 'F3'),
      c('Market making, grid, DCA, arbitrage and more', 'Market making, grid, DCA, arbitrase, dan lain-lain', 'H3'),
      c('Your own strategy in Python', 'Strategi Python buatan sendiri', 'J3'),
      c('Futures grid with martingale re-entries, trailing orders', 'Grid futures dengan re-entry martingale, order trailing', 'P3'),
      c('Grid, momentum, rebalance', 'Grid, momentum, rebalance', 'B3'),
    ],
  },
  {
    label: { en: 'Exchanges', id: 'Bursa' },
    cells: [
      c('Binance spot and USD-M futures; Hyperliquid on testnet only', 'Binance spot dan USD-M futures; Hyperliquid hanya testnet', 'C4'),
      c('Many, through CCXT', 'Banyak, lewat CCXT', 'F4'),
      c('Many CEX and DEX', 'Banyak CEX dan DEX', 'H4'),
      c('Spot and futures, several', 'Beberapa, spot dan futures', 'J4'),
      c('Perpetual futures, several venues', 'Beberapa, perpetual futures', 'P4'),
      c('Binance spot only', 'Hanya Binance spot', 'B4'),
    ],
  },
  {
    label: { en: 'Paper trading on live prices', id: 'Paper trading dengan harga live' },
    cells: [
      { text: { en: '', id: '' }, soon: { en: '', id: '' }, src: ['C5'] },
      c('Yes, dry run', 'Ya, dry run', 'F5'),
      c('Yes, no key needed', 'Ya, tanpa kunci', 'H5'),
      c('Yes, through an official plugin that needs a licence key', 'Ya, lewat plugin resmi yang memerlukan kunci lisensi', 'J5', 'J7'),
      none,
      none,
    ],
  },
  {
    label: { en: 'Backtest on past prices', id: 'Backtest dengan harga lalu' },
    cells: [
      { text: { en: '', id: '' }, soon: { en: '', id: '' }, src: ['C5'] },
      c('Yes', 'Ya', 'F6'),
      c('Yes, for controllers', 'Ya, untuk controller', 'H6'),
      c('Yes, plus optimizer and Monte Carlo', 'Ya, plus optimizer dan Monte Carlo', 'J6'),
      c('Yes, plus optimizer', 'Ya, plus optimizer', 'P6'),
      c('Yes', 'Ya', 'B6'),
    ],
  },
  {
    label: { en: 'Where exchange keys live', id: 'Tempat kunci bursa' },
    cells: [
      c(
        'Encrypted file in `~/.cuwan`, its key in the macOS keychain or Linux Secret Service',
        'File terenkripsi di `~/.cuwan`, kuncinya di keychain macOS atau Secret Service Linux',
        'C6',
      ),
      c('Config file or environment variable', 'File konfigurasi atau variabel lingkungan', 'F7'),
      c('Encrypted with a password you set', 'Dienkripsi dengan kata sandi Anda', 'H7'),
      none,
      c('A JSON file you protect', 'File JSON yang Anda jaga', 'P7'),
      c('Database, unencrypted', 'Basis data, tidak dienkripsi', 'B7'),
    ],
  },
  {
    label: { en: 'Key and start guards', id: 'Pengaman kunci dan start' },
    cells: [
      c(
        'Refuses a key that can withdraw; asks a person at every live start, no flag skips it',
        'Menolak kunci yang bisa menarik dana; meminta persetujuan orang setiap start live, tanpa flag untuk melewatinya',
        'C7',
        'C8',
      ),
      none,
      none,
      none,
      none,
      c('Docs tell you to turn withdrawals off; no check stated', 'Dokumentasi meminta Anda mematikan penarikan; tidak disebut ada pemeriksaan', 'B7'),
    ],
  },
  {
    label: { en: 'Leverage cap and close before liquidation', id: 'Batas leverage dan penutupan sebelum likuidasi' },
    cells: [
      c('Max 20x; close before liquidation price, cannot be turned off', 'Maks. 20x; ditutup sebelum harga likuidasi, tidak bisa dimatikan', 'C9'),
      c('Stop before liquidation, 5% buffer by default, adjustable', 'Berhenti sebelum likuidasi, jarak aman 5% bawaan, bisa diubah', 'F9'),
      none,
      none,
      c('Exposure limits; equity hard stop loss', 'Batas eksposur; stop loss ekuitas', 'P8', 'P9'),
      c('No leverage: spot only', 'Tanpa leverage: hanya spot', 'B4'),
    ],
  },
  {
    label: { en: 'Screen and alerts', id: 'Tampilan dan notifikasi' },
    cells: [
      { text: { en: 'Terminal and JSON for agents;', id: 'Terminal, JSON untuk agen;' }, soon: { en: 'web and phone apps', id: 'aplikasi web dan ponsel' }, src: ['C10'] },
      c('Web UI and Telegram', 'UI web dan Telegram', 'F8'),
      c('Terminal', 'Terminal', 'H2'),
      c('Web charts; Telegram, Slack, Discord alerts', 'Grafik web; notifikasi Telegram, Slack, Discord', 'J5'),
      none,
      c('Web dashboard; MCP for agents', 'Dasbor web; MCP untuk agen', 'B8'),
    ],
  },
  {
    label: { en: 'Platforms', id: 'Platform' },
    cells: [
      { text: { en: 'macOS and Linux;', id: 'macOS dan Linux;' }, soon: { en: 'Windows', id: 'Windows' }, src: ['C11'] },
      c('Windows, macOS, Linux', 'Windows, macOS, Linux', 'F2'),
      c('Linux, macOS, Windows through WSL2', 'Linux, macOS, Windows lewat WSL2', 'H8'),
      c('Ubuntu, macOS, Windows', 'Ubuntu, macOS, Windows', 'J8'),
      c('Linux, macOS, Windows', 'Linux, macOS, Windows', 'P2'),
      c('Wherever Docker runs', 'Di mana pun Docker berjalan', 'B2'),
    ],
  },
]

/** A choice with its lead in bold and the line after it. */
export type Pick = { lead: string; body: string }

export type CompareText = {
  title: string
  lede: string
  risk: string
  /** The name of the table: what is compared. */
  caption: string
  /** Where the text of the table comes from, a note under its name. */
  from: string
  note: string
  /** Under the table while it is wider than its box: the sign that it scrolls. */
  scroll: string
  /** The visible word of a source link. */
  source: string
  other: { title: string; items: Pick[] }
  fits: { title: string; body: string }
}

export const COMPARE: Record<Locale, CompareText> = {
  en: {
    title: 'Cuwan and other open-source trading bots',
    lede: 'Cuwan runs grid bots on your own computer. Other free bots do more: more exchanges, backtests, paper trading, web screens. This page shows what each one does, side by side, so you can pick the right tool. Every line links to its source.',
    risk: "Trading can lose all the money you put in. A grid bot can lose money in a falling or rising market. Cuwan's guards limit some losses; they do not prevent them. Cuwan is software, not investment advice.",
    caption: 'Cuwan and five other bots, feature by feature',
    from: 'What each project says in its own README or docs, as of 2026-12-27.',
    note: '"Not stated" means we did not find it in the docs we read; it does not mean the feature is missing.',
    scroll: 'Scroll the table sideways to see all six projects.',
    source: 'Source',
    other: {
      title: 'When to pick something else',
      items: [
        { lead: 'You want to write your own strategy.', body: 'Pick freqtrade or jesse. Cuwan runs grids only and runs no code you write.' },
        { lead: 'You want to test a strategy on past prices.', body: "Pick freqtrade, jesse or passivbot: they have backtests. Cuwan tests a grid with a dry run, which counts its orders and sends nothing, and on the Binance testnet, with real orders and no real money. Cuwan's backtest and paper trading are Coming soon." },
        { lead: 'Your exchange is not Binance.', body: 'Pick freqtrade or hummingbot. Cuwan trades on Binance only for now; Hyperliquid live is Coming soon.' },
        { lead: 'You want market making or DEX trading.', body: 'Pick hummingbot.' },
        { lead: 'You want DCA bots.', body: 'Pick hummingbot. Cuwan has no DCA bot.' },
        { lead: 'You want a web screen or Telegram control.', body: "Pick freqtrade or binance-trading-bot. Cuwan's web and phone apps are Coming soon." },
        { lead: 'You use Windows.', body: 'Pick freqtrade or passivbot. Cuwan on Windows is Coming soon.' },
      ],
    },
    fits: {
      title: 'When Cuwan fits',
      body: 'You want a grid bot, you trade on Binance, and you want one file with few moving parts. You want your key sealed on your machine, a refusal of keys that can withdraw, and a yes from you before every live start. You want an AI agent to read and draft, but not start a live bot alone.',
    },
  },
  id: {
    title: 'Cuwan dan bot trading open source lainnya',
    lede: 'Cuwan menjalankan bot grid di komputer Anda sendiri. Bot gratis lain punya lebih banyak fitur: lebih banyak bursa, backtest, paper trading, tampilan web. Halaman ini menyandingkan fitur tiap proyek agar Anda bisa memilih alat yang tepat. Setiap baris punya tautan sumber.',
    risk: 'Trading bisa menghabiskan seluruh uang yang dipakai. Bot grid bisa rugi saat harga turun atau naik. Pengaman Cuwan membatasi sebagian kerugian, tetapi tidak mencegahnya. Cuwan adalah perangkat lunak, bukan nasihat investasi.',
    caption: 'Cuwan dan lima bot lain, fitur demi fitur',
    from: 'Isi tabel diambil dari README atau dokumentasi tiap proyek per 27 Desember 2026. Tautan sumbernya mengarah ke halaman berbahasa Inggris.',
    note: '"Tidak disebut" berarti kami tidak menemukannya di dokumen yang kami baca, bukan berarti fiturnya tidak ada.',
    scroll: 'Geser tabel ke samping untuk melihat keenam proyek.',
    source: 'Sumber',
    other: {
      title: 'Kapan memilih yang lain',
      items: [
        { lead: 'Anda ingin menulis strategi sendiri.', body: 'Pilih freqtrade atau jesse. Cuwan hanya menjalankan grid dan tidak menjalankan kode buatan Anda.' },
        { lead: 'Anda ingin menguji strategi dengan harga masa lalu.', body: 'Pilih freqtrade, jesse, atau passivbot: semuanya punya backtest. Cuwan menguji grid lewat simulasi, yang menghitung order tanpa mengirim apa pun, dan di testnet Binance, dengan order sungguhan tanpa uang sungguhan. Backtest dan paper trading Cuwan segera hadir.' },
        { lead: 'Bursa Anda bukan Binance.', body: 'Pilih freqtrade atau hummingbot. Cuwan untuk sementara hanya di Binance; Hyperliquid live segera hadir.' },
        { lead: 'Anda ingin market making atau trading di DEX.', body: 'Pilih hummingbot.' },
        { lead: 'Anda ingin bot DCA.', body: 'Pilih hummingbot. Cuwan tidak punya bot DCA.' },
        { lead: 'Anda ingin tampilan web atau kontrol lewat Telegram.', body: 'Pilih freqtrade atau binance-trading-bot. Aplikasi web dan ponsel Cuwan segera hadir.' },
        { lead: 'Anda memakai Windows.', body: 'Pilih freqtrade atau passivbot. Cuwan untuk Windows segera hadir.' },
      ],
    },
    fits: {
      title: 'Kapan Cuwan cocok',
      body: 'Anda ingin bot grid, trading di Binance, dan ingin satu file dengan sedikit komponen. Anda ingin kunci tersegel di komputer sendiri, kunci yang bisa menarik dana ditolak, dan persetujuan Anda sebelum setiap start live. Anda ingin agen AI bisa membaca dan menyiapkan, tetapi tidak memulai bot live sendirian.',
    },
  },
}
