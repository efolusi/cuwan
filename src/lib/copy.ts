/**
 * Product-site copy for Cuwan in English and Indonesian.
 *
 * The pages show the released command line (RELEASE_VERSION): the home page, the download page, the docs
 * home and the pricing page, with every part not built yet under a "Coming soon" label. What they show as
 * working is true of that release. The risk page is a text
 * that a lawyer still has to read; it describes the open-source command line `cuwan` at its main branch
 * (CHECKED_COMMIT). The terms and the privacy notice are not here: they are the base text of Efolusi
 * with Cuwan's part in it (src/lib/legal.ts). Nothing here names a gain, a return or
 * safety of funds. Words inside backticks are rendered as inline code.
 */

export const LOCALES = ['en', 'id'] as const
export type Locale = (typeof LOCALES)[number]

export function isLocale(value: string | undefined | null): value is Locale {
  return value === 'en' || value === 'id'
}

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cuwan.efolusi.com'
// The one contact address for every product.
export const CONTACT_EMAIL = 'hi@efolusi.com'
export const REPO_URL = 'https://github.com/sgnd/cuwan'
/** Where a reader opens an issue: the command line's repository on GitHub. */
export const ISSUE_URL = `${REPO_URL}/issues/new`

/** The release of the command line the landing page shows, and where it is. */
export const RELEASE_VERSION = '1.1.0'
export const RELEASE_URL = `${REPO_URL}/releases/tag/v${RELEASE_VERSION}`
/** A file of the command line's repository at the tag of RELEASE_VERSION, so a link shows the text of the release the page names. */
export const repoFile = (path: string) => `${REPO_URL}/blob/v${RELEASE_VERSION}/${path}`
/** A file of the release on GitHub, to download. */
export const releaseFile = (name: string) => `${REPO_URL}/releases/download/v${RELEASE_VERSION}/${name}`
/** The install line of the command line's README: it installs the newest signed release. */
export const INSTALL_COMMAND = `curl --proto '=https' --tlsv1.2 -fsSL https://raw.githubusercontent.com/sgnd/cuwan/main/install.sh | sh`

/** The commit of the command line the risk page was checked against: the commit of the v1.1.0 release. */
export const CHECKED_COMMIT = '160348a'

/*
 * The numbers the risk page states, each from the command line at CHECKED_COMMIT. The test of this
 * file pins every one to its line in the Go source, so a number cannot drift in the text alone.
 */
/** `live.MaxLeverage` (internal/live/engine.go): the futures leverage cap, with no switch. */
export const LEVERAGE_CAP = 20
/** `runEvery` (internal/cli/run.go): the seconds between two steps of a running bot, and between two looks of the guard. */
export const STEP_SECONDS = 5
/** `spotDrop` (internal/live/guard.go) as a percentage: a spot bot stops this far below its range. */
export const SPOT_DROP_PERCENT = 5

/** Where each language's page lives. */
export const PATHS: Record<Locale, string> = { en: '/en', id: '/id' }


/** The Homebrew line of the command line's README: the formula in sgnd/tap installs the release archive. */
export const BREW_COMMAND = 'brew install sgnd/tap/cuwan'
/** The guides of the command line that the docs page and /llms.txt link to, in its repository. */
export const GUIDE_FILES = { commands: 'README.md', security: 'SECURITY.md', skill: 'skills/cuwan/SKILL.md' } as const
/** The source build of the README. */
export const SOURCE_COMMAND = 'git clone https://github.com/sgnd/cuwan.git && cd cuwan && make build'
/** The files of every release (the assets of the v1.1.0 release on GitHub). */
export const RELEASE_FILES = [
  'cuwan_darwin_arm64.tar.gz',
  'cuwan_darwin_amd64.tar.gz',
  'cuwan_linux_arm64.tar.gz',
  'cuwan_linux_amd64.tar.gz',
  'checksums.txt',
  'checksums.txt.sig',
] as const

/**
 * The bot of the README's "First commands": `cuwan bot add btc-grid --exchange binance --symbol BTCUSDT
 * --lower 90000 --upper 110000 --levels 10 --order-size 0.001 --leverage 3`, with the take-profit and stop-loss of the
 * skill's `bot edit` example (`--take-profit 120000 --stop-loss 85000`). The grid on the home page draws
 * its levels, spaced as `dryRun` spaces them (internal/cli/run.go): lower + (upper - lower) / (levels - 1) * i.
 */
export const DEMO_BOT = { name: 'btc-grid', symbol: 'BTCUSDT', lower: 90000, upper: 110000, levels: 10, orderSize: 0.001, leverage: 3, takeProfit: 120000, stopLoss: 85000 } as const

/** The price levels of DEMO_BOT, highest first. */
export function gridLevels(bot: { lower: number; upper: number; levels: number } = DEMO_BOT): number[] {
  const step = (bot.upper - bot.lower) / (bot.levels - 1)
  return Array.from({ length: bot.levels }, (_, i) => bot.lower + step * i).reverse()
}

/** The exchanges the command line trades on, and those it does not trade on yet, which carry "Coming soon". */
export const EXCHANGES_LIVE = ['Binance spot', 'Binance USD-M futures'] as const
export const EXCHANGES_SOON = ['Hyperliquid mainnet', 'Bybit', 'OKX', 'Kraken', 'Coinbase'] as const

/** Where each page lives under a language: '' is the home page. */
export const PAGE_PATHS = ['', '/download', '/docs', '/pricing', '/compare', '/risk', '/privacy', '/terms'] as const
export type PagePath = (typeof PAGE_PATHS)[number]

/**
 * The day the text of each page last changed, for the sitemap's lastmod: a date of the content, never of the build.
 * The terms and the privacy notice take theirs from the legal text (LEGAL[lang][kind].updated, src/lib/legal.ts).
 * Change a date with the text it dates.
 */
export const TEXT_UPDATED: Record<Exclude<PagePath, '/privacy' | '/terms'>, string> = {
  '': '2027-01-01',
  '/download': '2027-01-01',
  '/docs': '2027-01-01',
  '/pricing': '2026-12-24',
  '/compare': '2026-12-30',
  '/risk': '2027-01-01',
}

export type Section = { title: string; body: string }
export type RiskPage = { title: string; lede: string; sections: Section[] }
/** A point with a heading and a line: a feature, a guard, a step. */
export type Point = { title: string; body: string }
/** A part that is not built yet: it is shown only with the "Coming soon" label. */
export type SoonPart = { name: string; body: string }

export type Dictionary = {
  lang: Locale
  ogLocale: string
  brand: string
  meta: { title: string; description: string; card: string }
  skip: string
  nav: {
    label: string
    home: string
    product: string
    pricing: string
    compare: string
    docs: string
    download: string
    github: string
    privacy: string
    terms: string
    /** The theme switch says what it does: its name while the page is light, and while it is dark. */
    theme: { toDark: string; toLight: string }
    menu: { open: string; close: string }
  }
  /** The other language: its short word on the button, its tooltip (label), and what a screen reader hears (name). */
  switchLang: { label: string; short: string; name: string; lang: Locale }
  /** The two badges: a part that runs today, and a part that is not built yet. */
  badge: { available: string; recommended: string; soon: string }
  home: {
    /** The release that is out: a fact under the actions. */
    status: string
    title: string
    lede: string
    install: {
      label: string
      note: string
      /** The name of a command box for a screen reader, one per command. */
      region: string
      regions: { install: string; skill: string; brew: string; source: string; version: string; doctor: string; key: string }
      copy: { label: string; done: string; failed: string; doneStatus: string }
    }
    /** The apps and the paid plan, not built yet, under a "Coming soon" label, with no price, date or sign-up. */
    later: string
    /** The code is public, under its licence. */
    open: string
    release: { cta: string; docs: string; watch: string }
    /** What trading can cost, next to the action. */
    risk: { body: string; cta: string }
    facts: { label: string; exchanges: string }
    /** The picture of the hero: its name for a screen reader comes from src/art/scenes.js. */
    grid: { title: string; lede: string; points: Point[]; read: string; cardTitle: string; foot: string }
    ladder: { label: string; sell: string; buy: string; filled: string; newSell: string; price: string }
    approve: {
      title: string
      lede: string
      mac: Point
      linux: Point
      agent: Point
      window: { label: string; price: string }
      terminal: string
      foot: string
    }
    keys: { title: string; lede: string; points: Point[] }
    guards: {
      title: string
      lede: string
      leverage: Point
      close: Point & { big: string }
      spot: Point
      table: { caption: string; position: string; entry: string; venue: string; leverage: string; closes: string; none: string; note: string }
    }
    agents: { title: string; lede: string; copy: string }
    where: { title: string; exchanges: string; computers: string; liveTest: string; spot: string; futures: string; futuresLine: string; hyperliquid: string; mac: string; macLine: string; linuxLine: string }
    strip: { title: string; body: string }
    faq: { title: string; lede: string; items: Point[] }
    close: { title: string; lede: string; source: string }
  }
  /** Every part that is not built yet, each shown only with the "Coming soon" label. */
  soon: { web: SoonPart; apps: SoonPart; hosted: SoonPart; sync: SoonPart; windows: string }
  download: {
    title: string
    lede: string
    /** For a person who already runs a bot live: shown above the first install command. */
    notice: string
    release: string
    ways: { title: string; script: Point; brew: Point; source: Point }
    files: { title: string; lede: string; open: string }
    after: { title: string; lede: string; version: Point; check: string; key: string; update: Point }
    watch: string
  }
  docs: {
    title: string
    lede: string
    /** `notes`: the comment of each line of the first commands, in the page's language ('' for none). */
    first: { title: string; lede: string; bar: string; notes: string[] }
    /** What v1.1.0 cannot show about a bot's results, and where to read them instead. */
    results: string
    /** The other markets: what --venue and --market mean, a spot bot and a Hyperliquid exchange. */
    more: { title: string; lede: string; bar: string; notes: string[] }
    key: { title: string; lede: string; steps: Array<{ title: string; body: string }> }
    parts: { title: string; cli: string; install: string; commands: string; security: string; skill: string }
    /** `about`: what each command does, one line each, by its name in COMMAND_GROUPS. */
    commands: { title: string; lede: string; keys: string; bots: string; running: string; checks: string; about: Record<string, string> }
  }
  /** Where a stuck reader asks: the contact address, labelled, and an issue on GitHub. */
  help: { title: string; body: string; mail: string; issue: string }
  /** On an Indonesian page, the mark after a link that leads to a page in English; empty on an English page. */
  inEnglish: string
  pricing: {
    title: string
    lede: string
    plans: string
    free: { name: string; price: string; points: string[] }
    paid: { name: string; lede: string }
    /** The table of the two plans: its heading, which also names it, and the headings of its two groups of rows. */
    compare: { title: string; computer: string; apps: string }
    licence: { title: string; body: string; cta: string }
  }
  /** The title and description of each page for search engines and AI answers: a title of 60 characters at most
   *  with the product's name (the layout adds " | Cuwan" below the home page), a description of 110 to 160. */
  pageMeta: Record<'download' | 'docs' | 'pricing' | 'compare' | 'risk', { title: string; description: string }>
  riskCards: Point[]
  toc: string
  footer: {
    tagline: string
    product: string
    docs: string
    trust: string
    overview: string
    notes: string
    agents: string
    security: string
    legal: string
    note: string
    star: string
  }
  notFound: { title: string; body: string; cta: string }
  riskPage: RiskPage
}

export const copy: Record<Locale, Dictionary> = {
  en: {
    lang: 'en',
    ogLocale: 'en_US',
    brand: 'Cuwan',
    meta: {
      title: 'Cuwan, grid trading bots that run on your own computer',
      description:
        'Cuwan runs grid trading bots on Binance from your own computer, for you and your AI agent. Keys stay on your machine; a person approves each live start. v1.1.0.',
      card: 'Grid trading bots that run on your own computer.',
    },
    skip: 'Skip to content',
    nav: {
      label: 'Main',
      home: 'Cuwan home',
      product: 'Product',
      pricing: 'Pricing',
      compare: 'Compare',
      docs: 'Docs',
      download: 'Download',
      github: 'GitHub',
      privacy: 'Privacy',
      terms: 'Terms',
      theme: { toDark: 'Switch to dark theme', toLight: 'Switch to light theme' },
      menu: { open: 'Open menu', close: 'Close menu' },
    },
    switchLang: { label: 'Bahasa Indonesia', short: 'ID', name: 'Bahasa Indonesia (ID)', lang: 'id' },
    badge: { available: 'Available', recommended: 'Recommended', soon: 'Coming soon' },
    home: {
      status: 'Version 1.1.0 for macOS and Linux',
      title: 'Grid trading bots that run on your own computer',
      lede: 'Cuwan places buy orders below the price and sell orders above it on Binance, and refills each side as orders fill. Your exchange keys stay on your machine, and a person approves every live start.',
      install: {
        label: 'Install on macOS or Linux, amd64 or arm64:',
        note: 'The script installs a release only when its signature and checksum match. Windows: Coming soon.',
        region: 'Command',
        regions: {
          install: 'Install command',
          skill: 'Skill install command',
          brew: 'Homebrew command',
          source: 'Build from source command',
          version: 'Version command',
          doctor: 'Check command',
          key: 'Key store command',
        },
        copy: { label: 'Copy', done: 'Copied', failed: 'Copy failed', doneStatus: 'Install command copied' },
      },
      later: 'Coming soon: free web and phone apps for the bots on your own computer, and a paid plan with hosted bots and sync.',
      open: 'The code is public on GitHub under AGPL-3.0, so you can read every line that places an order with your keys.',
      release: {
        cta: 'Download Cuwan v1.1.0',
        docs: 'Read the docs',
        watch: 'To hear when a new version is out, choose Watch, then Custom, then Releases on GitHub. This site asks for no email.',
      },
      risk: {
        body: 'Trading can lose all the money you put in. Cuwan places real orders with your keys, only after a person approves the start, and it is software, not investment advice.',
        cta: 'Read the risk page',
      },
      facts: { label: 'What runs today', exchanges: 'Binance spot and USD-M futures' },
      grid: {
        title: 'A grid buys low and sells one level higher',
        lede: 'You set the range with `--lower` and `--upper` and the number of levels. Each order is sized in the base asset with `--order-size`, or in the quote currency with `--quote-amount`. Cuwan puts a buy on each level below the price and a sell on each level above it.',
        points: [
          {
            title: 'A filled order brings its opposite',
            body: 'A filled buy gets a sell one level up; a filled sell gets a buy one level down. The grid stays full while the price moves inside the range.',
          },
          { title: 'Look before you trade', body: '`cuwan run start btc-grid --dry-run` prints how many orders the grid would place around the price now, and sends nothing. With `CUWAN_AGENT=1` it prints each order as JSON.' },
          {
            title: 'You decide what happens at the edge',
            body: 'When the price leaves the range, `--on-exit pause` waits, `stop` flattens and stops, and `trail` moves the range. `--take-profit` and `--stop-loss` flatten and stop at the prices you set. Cuwan checks them against the last price; they are not orders on the exchange, so the close can fill past them and they do not cap a loss.',
          },
        ],
        read: '`cuwan orders`, `cuwan positions` and `cuwan balance` read the open orders, positions and balances of an exchange account.',
        cardTitle: 'btc-grid on BTCUSDT, 10 levels',
        foot: 'Source: `internal/cli/run.go` spaces the levels of the README\'s bot, and `internal/live/engine.go` places the opposite order of each fill. v1.1.0.',
      },
      ladder: {
        label: 'The ten price levels of btc-grid, from 110,000 down to 90,000: sell orders above the price, buy orders below it. The buy at 98,889 filled, and one level up, at 101,111, a new sell joins the sell that stands there.',
        sell: 'Sell',
        buy: 'Buy',
        filled: 'Buy filled',
        newSell: 'New sell',
        price: 'price',
      },
      approve: {
        title: 'A person approves every live start',
        lede: '`run start`, `run stop --flatten`, `bot rm` and `secret rm` ask a person every time, and no flag skips the question. A plain `run stop` asks only when the bot holds a position or Cuwan cannot tell. An agent that says it is one is refused before the question.',
        mac: { title: 'macOS', body: 'A window of its own asks you at the Mac. Cancel is the default; the window closes by itself after two minutes.' },
        linux: { title: 'Linux', body: 'You type the yes at the terminal device itself, never on standard input.' },
        agent: {
          title: 'An AI agent',
          body: 'With `CUWAN_AGENT=1` it gets NEEDS_PERSON and the command to hand to you. Its playbook tells it never to answer the question itself.',
        },
        window: {
          label: 'The macOS window titled cuwan, asking to start the live bot btc-grid on the range 90000 to 110000, with the buttons Cancel and Start.',
          price: 'PRICE',
        },
        terminal: 'terminal',
        foot: 'Source: `internal/cli/question.go` and `internal/cli/window.go`, v1.1.0. PRICE stands for the price the exchange reports at the start; the program prints the number there.',
      },
      keys: {
        title: 'Your keys stay on your computer',
        lede: "Hosted grid-bot services run your bots on their servers and hold your exchange keys. Cuwan runs on your machine and talks only to the exchange's own API hosts.",
        points: [
          {
            title: 'One encrypted file',
            body: 'Keys live in one file under `~/.cuwan`, sealed with a key held by the macOS keychain or the Linux Secret Service.',
          },
          { title: 'Never printed', body: 'Keys come in on standard input. Output shows `[secret:NAME]` and `[hidden]`, never a value.' },
          {
            title: 'No withdrawal keys',
            body: 'Cuwan refuses a key that can withdraw or transfer funds, and refuses to start a live bot when it cannot check.',
          },
        ],
      },
      guards: {
        title: 'Guards that no flag turns off',
        lede: 'The guards do not prevent a loss. Where each one ends is on the risk page.',
        leverage: { title: 'Leverage cap', body: 'A futures bot needs `--leverage`, a whole number from 1 to 20.' },
        close: {
          big: 'Always',
          title: 'Close before liquidation',
          body: "It reads the mark price and closes the bot's position before the liquidation price. It runs before every other rule.",
        },
        spot: { title: 'Spot stop', body: 'By default, a spot bot sells what it bought and stops once the price is more than 5% below its range. `--on-exit` changes that: `stop` sells as soon as the price leaves the range, and `trail` moves the range with the price, so the 5% is counted from the moved range.' },
        table: {
          caption: 'Where the preventive close fires',
          position: 'Position',
          entry: 'Entry',
          venue: 'Venue liquidation',
          leverage: 'Leverage',
          closes: 'Closes at mark',
          none: 'none given',
          note: 'From the README of v1.1.0. With no liquidation price from the exchange, Cuwan estimates one from the leverage: entry × (1 - 1/(2 × leverage)) for a long and entry × (1 + 1/(2 × leverage)) for a short, so 97.5 and 105 here. It closes before that price by 0.05 × its distance to the entry, and by at least 0.002 × the entry: 97.7 and 104.75. Every case: `docs/design/guard.md`.',
        },
      },
      agents: {
        title: 'Readable for you, JSON for your agent',
        lede: 'Set `CUWAN_AGENT=1` and every command answers in JSON with no prompts. One command adds the Cuwan skill to your agent.',
        copy: 'Copy the skill install command',
      },
      where: {
        title: 'Where Cuwan trades and runs',
        exchanges: 'Exchanges',
        computers: 'Computers',
        liveTest: 'Live and testnet',
        spot: 'Binance spot',
        futures: 'Binance USD-M futures',
        futuresLine: 'Live and testnet, leverage from 1x to 20x',
        hyperliquid: 'Perps run on the Hyperliquid testnet today',
        mac: 'macOS',
        macLine: 'Apple silicon and Intel',
        linuxLine: 'amd64 and arm64',
      },
      strip: {
        title: 'Trading can lose all the money you put in',
        body: 'Cuwan places real orders with your keys, and a grid can lose money as any trade can. Read what Cuwan does, and what it cannot do, before the first live order.',
      },
      faq: {
        title: 'Questions',
        lede: 'Asked before the first run.',
        items: [
          {
            title: 'Does Cuwan hold my money?',
            body: 'No. Cuwan is a program on your computer. It places orders on your own exchange account with your keys, and never holds your funds.',
          },
          {
            title: 'Can my AI agent start a live bot?',
            body: 'Not when it says it is one. An agent can add bots, run `--dry-run` and stop a bot that holds no position; with `CUWAN_AGENT=1`, or output that is not a terminal, a live start, a stop of a bot that holds a position and a removal get NEEDS_PERSON with the command to show you. On macOS the yes is a window at the Mac\'s own screen. On Linux an agent that drives a real terminal as you can type the yes, so run agents as another user when that matters.',
          },
          {
            title: 'What happens if I close the terminal?',
            body: "Ctrl-C, a closed terminal or SIGTERM ends the run: Cuwan cancels the bot's orders first, marks it halted and leaves the position open. A crash inside the bot's loop does the same. `kill -9` or a power cut ends it with no cancel: the orders stay on the exchange and nothing is watching them. `cuwan run status btc-grid` names the state: running, halted or stopped. A halted bot does not resume: `cuwan run stop btc-grid` marks it stopped, and the next `cuwan run start btc-grid` places a new grid. A bot still marked running after `kill -9` or a power cut picks up the same run when you start it again.",
          },
          {
            title: 'How do I see what a bot did?',
            body: '`cuwan run status btc-grid` prints its state (running, halted or stopped), how many open orders it keeps and its net size: what it bought minus what it sold. `cuwan audit` lists each start, stop, halt and failed step. Cuwan does not total fills, fees or results: the trade history on the exchange shows each fill and the fee the exchange took for it.',
          },
          {
            title: 'Which exchanges does it trade on?',
            body: 'Binance spot and USD-M futures, live and on testnet. Hyperliquid perps run on testnet. Hyperliquid mainnet, Bybit, OKX, Kraken and Coinbase: Coming soon.',
          },
          {
            title: 'What does the paid plan add?',
            body: 'Bots that keep running while your computer is off, and your bots and history on all your devices: Coming soon. The web app and the iPhone and iPad app are free for bots on your own computer: Coming soon. The command line stays free and complete.',
          },
        ],
      },
      close: {
        title: 'Run your first grid as a dry run',
        lede: 'Install Cuwan, add a bot, and see how many orders its grid places before anything is sent.',
        source: 'Read the source',
      },
    },
    soon: {
      web: { name: 'Web app', body: 'Your bots, orders and positions in the browser. Free for bots on your own computer.' },
      apps: { name: 'iPhone and iPad app', body: 'Your bots on your phone. Free for bots on your own computer.' },
      hosted: { name: 'Hosted bots', body: 'A bot that keeps running while your computer is off.' },
      sync: { name: 'Sync', body: 'Your bots and history on all your devices. Exchange keys are not synced.' },
      windows: 'Windows',
    },
    download: {
      title: 'Download Cuwan 1.1.0',
      lede: "One file for macOS and Linux, on amd64 and arm64. The install script checks the release's signature and the archive's checksum before it installs anything.",
      notice: 'Ran a bot live before v1.1.0? In rare cases Cuwan could send a closing order more than once; on spot this could also sell coins you already held. It could also leave a position open. Check your open orders, position and balance on the exchange.',
      release: 'Release v1.1.0, with signed checksums',
      ways: {
        title: 'Three ways to install',
        script: {
          title: 'Install script',
          body: 'Installs to `/usr/local/bin` when you can write there, otherwise to `~/.local/bin`, and never runs `sudo`. Put `CUWAN_INSTALL_DIR=/some/folder` before `sh` to pick the folder, or `CUWAN_VERSION=v1.0.1` to install that version. It needs OpenSSL 3 or perl, and `sha256sum` or `shasum`.',
        },
        brew: { title: 'Homebrew', body: 'The formula in `sgnd/tap` takes the archive of v1.1.0 for your Mac or Linux machine. Update with `brew upgrade cuwan`.' },
        source: { title: 'From source', body: 'Build it yourself with Go; the whole command line is about 5,300 lines, small enough to read in an afternoon.' },
      },
      files: {
        title: 'The files of the release',
        lede: 'Every release carries one archive per system and its signed checksums. To check a download by hand, follow `SECURITY.md`. Each release also carries build provenance: `gh attestation verify cuwan_linux_amd64.tar.gz --repo sgnd/cuwan` checks that this repository\'s release workflow built the archive.',
        open: 'Open the release on GitHub',
      },
      after: {
        title: 'After the install',
        lede: "`cuwan doctor` shows the Cuwan folder, `~/.cuwan` or `CUWAN_HOME` when set. Once the first command saves something there, such as `cuwan secret set`, it also opens the encrypted file in that folder, checks the key that seals it and reads each exchange's clock. Then add a key that cannot withdraw.",
        version: {
          title: 'Check the install',
          body: `\`cuwan version\` prints the version, ${RELEASE_VERSION}. If the terminal says the command is not found, the install script printed an \`export PATH=...\` line for the folder it used: run it, and add it to your shell's startup file, such as \`~/.zshrc\`.`,
        },
        check: 'Check this computer',
        key: 'Store your exchange key',
        update: {
          title: 'Update or remove',
          body: 'Run the install line again for the newest release, or `brew upgrade cuwan`. To remove Cuwan, delete the `cuwan` file. Your bots and keys stay in `~/.cuwan` until you delete that folder, and the key that seals them stays in the macOS keychain or the Linux Secret Service until you remove it there. `cuwan guide install` wrote the skill to `~/.claude/skills/cuwan/SKILL.md` and `~/.agents/skills/cuwan/SKILL.md`; with `--project`, to `.claude/skills/cuwan/SKILL.md` and `.agents/skills/cuwan/SKILL.md` in the folder where you ran it. Delete those files too.',
        },
      },
      watch: 'To hear when a new version is out, choose Watch, then Custom, then Releases on GitHub. This site asks for no email.',
    },
    docs: {
      title: 'Cuwan docs',
      lede: 'From the first command to a running bot. Each part of the product has its docs here; the developer docs stay in the repository.',
      first: {
        title: 'The first commands',
        lede: 'From a fresh install to a bot that asks you before it starts.',
        bar: 'README, First commands',
        notes: ["# ~/.cuwan; after the first save, also its key and each exchange's clock", '', '  # orders on the Binance testnet, no real money', '# the key must not be able to withdraw', '', "# the grid before the exchange's rounding, nothing sent", '# asks you, then runs in the foreground', '# running, halted or stopped; its open orders and net size', '# the open orders, or "no open orders on BTCUSDT"', '# cancels the grid; asks you if the bot holds a position; --flatten also closes it', '  # later, a live key stored as binance-live: real money'],
      },
      results: 'Cuwan v1.1.0 cannot show the result of a bot or the fees it paid: the trade history on the exchange shows each fill and the fee taken for it.',
      more: {
        title: 'Spot and Hyperliquid',
        lede: '`--venue` names whose API Cuwan talks to: `binance` or `hyperliquid`. `--market` picks the market there: `spot` or `usdm` on Binance, `perp` on Hyperliquid; without it, Cuwan takes the first. The name after `exchange add` is your own label, and a bot names it with `--exchange`. A spot bot takes no `--leverage`. Hyperliquid runs on its testnet only, and its secret is ADDRESS:PRIVATE_KEY: the address of your Hyperliquid wallet and the private key of an API wallet made for it.',
        bar: 'Spot on the Binance testnet, and Hyperliquid',
        notes: ['  # a key from testnet.binance.vision', '', '', '', '', '  # perp, the only market there'],
      },
      key: {
        title: 'Get an exchange key',
        lede: 'Start on the testnet, where the orders are real but the money is not. Make a live key only after the testnet bot ran the way you expected.',
        steps: [
          { title: 'Where to make it', body: 'Testnet keys: `https://testnet.binancefuture.com` for USD-M futures, `https://testnet.binance.vision` for spot. A live key: API Management on the Binance site, `https://www.binance.com/en/my/settings/api-management`.' },
          { title: 'What it may do', body: 'Turn on reading and trading only (for USD-M, futures trading too). Leave withdrawals off, and leave internal and universal transfers off. On a live key, `cuwan exchange test` and `cuwan run start` refuse a key that can withdraw or transfer funds. A testnet key holds no real money, so Cuwan does not check it.' },
          { title: 'Where it goes', body: 'Binance shows the API key and its secret key once. Put them in place of `$API_KEY` and `$API_SECRET` in the command below. Cuwan reads them from standard input and keeps them in one sealed file under `~/.cuwan`; the key that seals that file stays in the macOS keychain or the Linux Secret Service. On a Linux server without a Secret Service, `exchange list`, `bot list`, `secret list` and `audit` answer an empty list, and the first save fails with the next step to take, keeping nothing.' },
        ],
      },
      parts: {
        title: 'Docs by part',
        cli: 'Command line',
        install: 'Install',
        commands: 'Commands and the first run',
        security: 'What ends a live loop',
        skill: 'The skill for AI agents',
      },
      commands: {
        title: 'Every command',
        lede: 'The 24 commands the help of v1.1.0 lists, each with its flags. Any command followed by `--help` prints the same line and runs nothing; `cuwan schema` lists them as JSON for an agent.',
        keys: 'Keys and exchanges',
        bots: 'Bots',
        running: 'Running',
        checks: 'Checks and agents',
        about: {
          'secret set': 'Stores a secret read from standard input, never from the command line.',
          'secret list': 'Lists the names of the stored secrets.',
          'secret show': 'Says whether a secret exists, shown as [hidden].',
          'secret rm': 'Removes a secret that no exchange uses. Asks a person.',
          'exchange add': 'Adds an exchange account, live or on the testnet. Hyperliquid runs on its testnet only.',
          'exchange list': 'Lists the exchange accounts.',
          'exchange test': 'Checks that a key can trade and cannot withdraw.',
          'bot add': 'Adds a grid bot. A futures bot needs --leverage, a whole number from 1 to 20.',
          'bot edit': 'Changes a stopped bot, with the flags of bot add.',
          'bot list': 'Lists the bots.',
          'bot show': 'Shows one bot.',
          'bot rm': 'Removes a stopped bot. Asks a person.',
          'run start': 'Starts or resumes a live bot in the foreground. Asks a person; --dry-run sends nothing.',
          'run status': 'Shows the state of a bot (running, halted or stopped), its open orders and its net size.',
          'run stop': "Ends a bot's live loop and cancels its orders; --flatten also closes its own position. Asks a person with --flatten, or when the bot holds a position or Cuwan cannot tell.",
          'orders': 'Shows the open orders of an exchange account.',
          'positions': 'Shows the positions of an exchange account.',
          'balance': 'Shows the balances of an exchange account.',
          'doctor': "Checks the Cuwan folder, the key store and each exchange's clock.",
          'audit': 'Lists every change Cuwan made on this computer, newest last. Each entry is chained to the one before, so an edited log is refused when read.',
          'schema': 'Lists the commands and the guard values as JSON.',
          'guide': 'Prints the playbook for AI agents.',
          'guide install': 'Adds the Cuwan skill for Claude Code, Codex, Cursor and Gemini CLI; --project writes it into the current folder.',
          'version': 'Prints the version.',
        },
      },
    },
    help: {
      title: 'Help',
      body: 'Write to us, or open an issue on GitHub with the command you ran and what it printed. Leave out your keys.',
      mail: 'Help',
      issue: 'Open an issue',
    },
    inEnglish: '',
    pricing: {
      title: 'The command line is free',
      lede: 'Every grid, guard and check runs in the free command line, with no sign-up. The paid plan, Coming soon, adds bots that keep running while your computer is off, and sync.',
      plans: 'Plans',
      free: {
        name: 'Command line',
        price: 'Free',
        points: [
          'Grid bots on Binance spot and USD-M futures',
          'Dry runs, the guards and the audit log',
          'Keys sealed on your computer',
          'JSON and the skill for AI agents',
          'macOS and Linux, amd64 and arm64',
        ],
      },
      paid: { name: 'Paid plan', lede: 'Coming soon: a bot that keeps running while your computer is off, and your bots and history on all your devices.' },
      compare: { title: 'Compare the plans', computer: 'On your computer', apps: 'Apps and services' },
      licence: {
        title: 'Building Cuwan into your product?',
        body: "Cuwan is free for any purpose, at home or at work. If you change it and give it to others, or let them use it over a network, you share your version's source under AGPL-3.0. A commercial licence is there for a closed-source product.",
        cta: 'Read the commercial licence',
      },
    },
    pageMeta: {
      download: {
        title: 'Download v1.1.0 for macOS and Linux',
        description: 'Install Cuwan 1.1.0 on macOS or Linux, amd64 or arm64: one line that checks the signature, Homebrew, or a build from source. Windows: Coming soon.',
      },
      docs: {
        title: 'Docs: install, commands and the agent skill',
        description: 'Start with Cuwan: install it, run the first commands from doctor to a dry run, read all 24 commands of v1.1.0 and add the skill for your AI agent.',
      },
      pricing: {
        title: 'Pricing: the command line is free',
        description: 'The Cuwan command line is free and open source under AGPL-3.0, with no sign-up. Free web and phone apps: Coming soon. Paid hosted bots: Coming soon.',
      },
      compare: {
        title: 'Compare: other open-source trading bots',
        description: 'Cuwan beside freqtrade, hummingbot, jesse, passivbot and binance-trading-bot: licence, exchanges, backtests, keys and guards, each with its source.',
      },
      risk: {
        title: 'Risk: what a grid bot can lose',
        description: 'Read before you run Cuwan with real money: you can lose all of it. What the guards do and cannot do, where the keys stay, and what you are responsible for.',
      },
    },
    riskCards: [
      { title: 'You can lose all of it', body: 'No promise of profit, no promise to limit a loss.' },
      { title: 'The guard has limits', body: "It looks every 5 seconds and trusts the exchange's prices." },
      { title: 'You are responsible', body: 'For every order placed with your keys.' },
    ],
    toc: 'On this page',
    footer: {
      tagline: 'Grid trading bots that run on your own computer, for you and your AI agent. A product of PT Efolusi Dunia Teknologi.',
      product: 'Product',
      docs: 'Docs and help',
      trust: 'Trust',
      overview: 'Overview',
      notes: 'Release notes',
      agents: 'For AI agents',
      security: 'Security',
      legal: 'Legal',
      note: '© 2026 PT Efolusi Dunia Teknologi. The Cuwan command line is free software under AGPL-3.0. Cuwan is software, not investment advice. Product names and logos are trademarks of their owners.',
      star: 'Star on GitHub',
    },
    notFound: {
      title: 'This page is not here.',
      body: 'The link may be old, or the page may have moved.',
      cta: 'Go to Cuwan',
    },
    riskPage: {
      title: 'Risk',
      lede: `Cuwan is software that places orders on an exchange for you. Read this before you run it with real money. It is written from the code of the command line at commit ${CHECKED_COMMIT}.`,
      sections: [
        {
          title: 'What Cuwan is, and what it is not',
          body: 'Cuwan is a program on your computer. It places buy and sell orders on an exchange with the keys you give it, following the grid you set. It is software, not investment advice, and not a broker, a fund or a managed account. It does not choose a price range or a time to trade for you: the numbers you enter decide what it does.',
        },
        {
          title: 'You can lose all the money you put in',
          body: `A grid buys as the price falls through its levels and sells as it rises. If the price falls and does not come back, you hold what you bought, at a loss, until the bot sells it. By default a spot bot sells once the price is more than ${SPOT_DROP_PERCENT}% below its range; the exit modes below change that. On futures, leverage turns a small move into a large loss, and the exchange can liquidate the position and take the whole margin. Cuwan makes no promise of profit and no promise to limit a loss.`,
        },
        {
          title: 'What the guard does',
          body: `On futures, Cuwan caps leverage at ${LEVERAGE_CAP}x. Its preventive close reads the exchange's mark price and flattens the bot's own position before the price reaches the liquidation price, which is the exchange's own or an estimate when it gives none. No setting, flag or environment variable turns it off, and no exit mode skips it. On spot, the guard stops the bot and sells what it bought once the price is more than ${SPOT_DROP_PERCENT}% below its range. Say a bot holds a long entered at 100, with 20x leverage and a liquidation price of 96: the guard closes it when the mark price reaches 96.2.`,
        },
        {
          title: 'What a bot does when the price leaves its range',
          body: `The exit mode, set with \`--on-exit\`, decides what a bot does when the price leaves its range. With \`pause\`, the default, it cancels its grid, keeps what it holds and places the grid again when the price is back. With \`stop\`, it sells or closes what it holds and stops as soon as the price leaves its range. With \`trail\`, the range moves with the price in whole grid steps and the bot places a new grid there, so it keeps buying as the price falls. The guard's ${SPOT_DROP_PERCENT}% is then counted from the range as it has moved, so a price that falls a little at a time does not trip it. A spot bot on \`trail\` sells and stops when the price falls more than one range width below the range you set (below 70000 for a range of 90000 to 110000), unless the ${SPOT_DROP_PERCENT}% guard trips first.`,
        },
        {
          title: 'What the guard cannot do',
          body: `It looks at the price every ${STEP_SECONDS} seconds, so a move faster than that can pass the trigger before the next look. It trusts the prices the exchange reports, so if the exchange is down, slow or wrong, the guard is too. It is not a limit on losses: a bot can lose a large part of its money without nearing liquidation. And it works only while Cuwan is running: after \`cuwan run stop btc-grid\` without \`--flatten\`, a futures position stays open and nothing is watching it. \`--flatten\` closes the bot's own position. On spot, Cuwan sends no close while it cannot tell how one of the bot's orders ended: the bot halts and prints an alert. Check your position and balance on the exchange, then close what is left yourself.`,
        },
        {
          title: 'The bot runs in your terminal',
          body: 'A live bot runs in the foreground, in the terminal where you started it. Ctrl-C, a closed terminal or SIGTERM ends the run: Cuwan cancels the bot\'s orders first, marks it halted and leaves the position open. A crash inside the bot\'s loop does the same. `kill -9` or a power cut ends it with no cancel: the orders stay on the exchange and nothing is watching them. While the computer sleeps, the bot is paused and its orders wait on the exchange unwatched. Keep the computer awake while a bot runs, or stop the bot before the computer sleeps: `cuwan run stop btc-grid` cancels its orders, and with `--flatten` it also closes the bot\'s own position. On macOS, `caffeinate -i` in a second terminal keeps an idle Mac awake until you end it; closing a laptop\'s lid can still put it to sleep. When the network drops, the bot halts after six failed steps in a row and tries to cancel; with no network the cancels fail and the orders stay open. Cuwan tells you so in the terminal when it can. A bot is in one of three states, which `cuwan run status btc-grid` names: running, halted or stopped. A bot still marked running after `kill -9` or a power cut picks up the same run when you start it again. A halted bot does not resume: run `cuwan run stop btc-grid` first, which marks it stopped; the next start places a new grid. Cuwan sends no alert to your phone and has no always-on service.',
        },
        {
          title: 'The keys it needs',
          body: 'Cuwan needs an API key and secret from your exchange, and a wallet key for Hyperliquid, which Cuwan uses on the Hyperliquid testnet today. Hyperliquid mainnet: Coming soon. Make a key that can trade and cannot withdraw. On Binance, Cuwan checks this, and it refuses to start a live bot if the key can withdraw or transfer funds, or if it cannot check.',
        },
        {
          title: 'Where the keys stay',
          body: 'Keys are read from standard input, shown as `[hidden]` in output, and kept in one encrypted file under `~/.cuwan`, sealed with a key held by the macOS keychain or the Linux Secret Service. The only servers Cuwan talks to are the exchange\'s own API hosts, and this website never sees a key. Anyone who can act as you on your computer can use them too: on Linux, any program running as you can read the store key while the keyring is unlocked.',
        },
        {
          title: 'When the exchange or the network fails',
          body: 'A failed step is written to the audit log and tried again at the next check. After six failed steps in a row the bot halts: it cancels what it can, marks itself halted and prints an alert in your terminal. Cancelling can fail too, and then orders stay open. If an order request times out, Cuwan keeps it as pending and looks for it again by its client order ID. After any failure, open the exchange and check your open orders and positions yourself.',
        },
        {
          title: 'You are responsible',
          body: 'You are responsible for every order placed with your keys, for your exchange account, and for the tax and trading rules that apply to you where you live. Some places limit or forbid some kinds of trading, and some exchanges do not serve every country. Check before you trade.',
        },
        {
          title: 'Before the first live order',
          body: 'Run a dry run first: it prints how many orders the grid would place around the price now, and sends nothing. To read each order, run `CUWAN_AGENT=1 cuwan run start btc-grid --dry-run`: it prints each order as JSON, and those prices and sizes are before Cuwan rounds them to the exchange\'s price and size steps. Add the exchange with `--testnet` first, and with `--live` only after the testnet bot ran the way you expected. Do not trade with money you cannot afford to lose completely. Then start the bot yourself. On macOS, a live start asks you in a window of its own: Cancel is the default, and Start starts the bot. On Linux, it asks at your terminal, and `y` or `yes` starts the bot. Cuwan tells an AI agent from a person only by `CUWAN_AGENT=1` or by output that is not a terminal, so a tool that gives a program a real terminal, and does not set the variable, looks like a person to it.',
        },
      ],
    },
  },
  id: {
    lang: 'id',
    ogLocale: 'id_ID',
    brand: 'Cuwan',
    meta: {
      title: 'Cuwan, bot grid trading di komputer Anda sendiri',
      description:
        'Cuwan menjalankan bot grid trading di Binance dari komputer Anda, untuk Anda dan agen AI. Kunci tetap di mesin Anda; setiap mulai live disetujui orang. v1.1.0.',
      card: 'Bot grid trading yang berjalan di komputer Anda sendiri.',
    },
    skip: 'Lewati ke konten',
    nav: {
      label: 'Utama',
      home: 'Beranda Cuwan',
      product: 'Produk',
      pricing: 'Harga',
      compare: 'Perbandingan',
      docs: 'Dokumentasi',
      download: 'Unduh',
      github: 'GitHub',
      privacy: 'Privasi',
      terms: 'Ketentuan',
      theme: { toDark: 'Ganti ke tema gelap', toLight: 'Ganti ke tema terang' },
      menu: { open: 'Buka menu', close: 'Tutup menu' },
    },
    switchLang: { label: 'English', short: 'EN', name: 'English (EN)', lang: 'en' },
    badge: { available: 'Tersedia', recommended: 'Disarankan', soon: 'Segera hadir' },
    home: {
      status: 'Versi 1.1.0 untuk macOS dan Linux',
      title: 'Bot grid trading yang berjalan di komputer Anda sendiri',
      lede: 'Cuwan menempatkan order beli di bawah harga dan order jual di atasnya di Binance, lalu mengisi lagi tiap sisi saat order terisi. Kunci bursa tetap di mesin Anda, dan setiap mulai live disetujui oleh orang.',
      install: {
        label: 'Pasang di macOS atau Linux, amd64 atau arm64:',
        note: 'Skrip ini hanya memasang rilis yang tanda tangan dan checksum-nya cocok. Windows: segera hadir.',
        region: 'Perintah',
        regions: {
          install: 'Perintah pemasangan',
          skill: 'Perintah pemasangan skill',
          brew: 'Perintah Homebrew',
          source: 'Perintah membangun dari kode sumber',
          version: 'Perintah versi',
          doctor: 'Perintah pemeriksaan',
          key: 'Perintah penyimpanan kunci',
        },
        copy: { label: 'Salin', done: 'Disalin', failed: 'Gagal menyalin', doneStatus: 'Perintah pemasangan disalin' },
      },
      later: 'Segera hadir: aplikasi web dan ponsel gratis untuk bot di komputer Anda, serta paket berbayar dengan bot terhosting dan sinkronisasi.',
      open: 'Kodenya terbuka di GitHub dengan lisensi AGPL-3.0, jadi setiap baris yang menempatkan order dengan kunci Anda bisa dibaca.',
      release: {
        cta: 'Unduh Cuwan v1.1.0',
        docs: 'Baca dokumentasi',
        watch: 'Untuk tahu saat versi baru keluar, pilih Watch, lalu Custom, lalu Releases di GitHub. Situs ini tidak meminta email.',
      },
      risk: {
        body: 'Trading bisa menghabiskan seluruh uang yang dipakai. Cuwan menempatkan order sungguhan dengan kunci Anda, hanya setelah orang menyetujui saat bot dimulai, dan Cuwan adalah perangkat lunak, bukan nasihat investasi.',
        cta: 'Baca halaman risiko',
      },
      facts: { label: 'Yang berjalan sekarang', exchanges: 'Binance spot dan futures USD-M' },
      grid: {
        title: 'Grid membeli di bawah dan menjual satu level lebih tinggi',
        lede: 'Rentang diatur dengan `--lower` dan `--upper`, beserta jumlah levelnya. Ukuran tiap order ditulis dalam aset dasar dengan `--order-size`, atau dalam mata uang kuotasi dengan `--quote-amount`. Cuwan menempatkan order beli di tiap level di bawah harga dan order jual di tiap level di atasnya.',
        points: [
          {
            title: 'Setiap order yang terisi diikuti lawannya',
            body: 'Order beli yang terisi mendapat order jual satu level di atasnya; order jual yang terisi mendapat order beli satu level di bawahnya. Grid tetap penuh selama harga bergerak di dalam rentang.',
          },
          { title: 'Lihat dulu sebelum trading', body: '`cuwan run start btc-grid --dry-run` mencetak jumlah order yang ditempatkan grid di sekitar harga saat ini, tanpa mengirim apa pun. Dengan `CUWAN_AGENT=1`, setiap order dicetak sebagai JSON.' },
          {
            title: 'Anda yang menentukan apa yang terjadi di tepi rentang',
            body: 'Saat harga keluar dari rentang, `--on-exit pause` menunggu, `stop` menutup posisi lalu berhenti, dan `trail` menggeser rentang. `--take-profit` dan `--stop-loss` menutup posisi lalu berhenti pada harga yang Anda tetapkan. Cuwan memeriksanya terhadap harga terakhir; keduanya bukan order di bursa, jadi penutupan bisa terisi melewati harga itu dan keduanya tidak membatasi kerugian.',
          },
        ],
        read: '`cuwan orders`, `cuwan positions`, dan `cuwan balance` membaca order terbuka, posisi, dan saldo di akun bursa.',
        cardTitle: 'btc-grid di BTCUSDT, 10 level',
        foot: 'Sumber: `internal/cli/run.go` mengatur jarak level bot dari README, dan `internal/live/engine.go` menempatkan order lawan untuk tiap order yang terisi. v1.1.0.',
      },
      ladder: {
        label: 'Sepuluh level harga btc-grid, dari 110.000 turun ke 90.000: order jual di atas harga, order beli di bawahnya. Order beli di 98.889 terisi, dan satu level di atasnya, di 101.111, order jual baru ditambahkan di samping order jual yang sudah ada.',
        sell: 'Jual',
        buy: 'Beli',
        filled: 'Beli terisi',
        newSell: 'Jual baru',
        price: 'harga',
      },
      approve: {
        title: 'Setiap mulai live disetujui oleh orang',
        lede: '`run start`, `run stop --flatten`, `bot rm`, dan `secret rm` selalu bertanya kepada orang, dan tidak ada flag yang melewati pertanyaan itu. `run stop` biasa hanya bertanya jika bot memegang posisi atau Cuwan tidak bisa memastikannya. Agen yang menyatakan dirinya agen ditolak sebelum pertanyaan muncul.',
        mac: { title: 'macOS', body: 'Jendela tersendiri bertanya kepada Anda di Mac. Cancel adalah pilihan bawaan; jendela tertutup sendiri setelah dua menit.' },
        linux: { title: 'Linux', body: 'Anda mengetik persetujuan di perangkat terminal itu sendiri, tidak pernah lewat input standar.' },
        agent: {
          title: 'Agen AI',
          body: 'Dengan `CUWAN_AGENT=1`, agen mendapat NEEDS_PERSON dan perintah untuk diserahkan kepada Anda. Panduannya melarang agen menjawab pertanyaan itu sendiri.',
        },
        window: {
          label: 'Jendela macOS berjudul cuwan yang meminta persetujuan untuk memulai bot live btc-grid pada rentang 90000 sampai 110000, dengan tombol Cancel dan Start.',
          price: 'PRICE',
        },
        terminal: 'terminal',
        foot: 'Sumber: `internal/cli/question.go` dan `internal/cli/window.go`, v1.1.0. PRICE adalah tempat harga yang dilaporkan bursa saat bot dimulai; program mencetak angkanya di sana.',
      },
      keys: {
        title: 'Kunci Anda tetap di komputer Anda',
        lede: 'Layanan bot grid terhosting menjalankan bot di server mereka dan memegang kunci bursa Anda. Cuwan berjalan di mesin Anda dan hanya berbicara dengan host API milik bursa.',
        points: [
          {
            title: 'Satu file terenkripsi',
            body: 'Kunci tersimpan dalam satu file di `~/.cuwan`, disegel dengan kunci yang dipegang rantai kunci macOS atau Secret Service Linux.',
          },
          { title: 'Tidak pernah dicetak', body: 'Kunci masuk lewat input standar. Keluaran menampilkan `[secret:NAME]` dan `[hidden]`, tidak pernah nilainya.' },
          {
            title: 'Tanpa kunci penarikan',
            body: 'Cuwan menolak kunci yang bisa menarik atau memindahkan dana, dan menolak memulai bot live jika pemeriksaan tidak bisa dilakukan.',
          },
        ],
      },
      guards: {
        title: 'Pengaman yang tidak bisa dimatikan flag',
        lede: 'Pengaman tidak mencegah kerugian. Halaman risiko menjelaskan sampai mana pengaman bekerja.',
        leverage: { title: 'Batas leverage', body: 'Bot futures membutuhkan `--leverage`, bilangan bulat dari 1 sampai 20.' },
        close: {
          big: 'Selalu',
          title: 'Tutup sebelum likuidasi',
          body: 'Pengaman membaca harga tanda dan menutup posisi bot sebelum harga likuidasi. Aturan ini berjalan sebelum aturan lain.',
        },
        spot: { title: 'Henti spot', body: 'Jika `--on-exit` tidak diatur, bot spot menjual yang dibelinya dan berhenti setelah harga turun lebih dari 5% di bawah rentangnya. `--on-exit` mengubah hal itu: `stop` menjual segera setelah harga keluar dari rentang, dan `trail` menggeser rentang mengikuti harga, sehingga 5% dihitung dari rentang yang sudah bergeser.' },
        table: {
          caption: 'Titik penutupan preventif',
          position: 'Posisi',
          entry: 'Masuk',
          venue: 'Likuidasi bursa',
          leverage: 'Leverage',
          closes: 'Ditutup pada harga tanda',
          none: 'tidak diberikan',
          note: 'Dari README v1.1.0. Jika bursa tidak memberikan harga likuidasi, Cuwan memperkirakannya dari leverage: harga masuk × (1 - 1/(2 × leverage)) untuk long dan harga masuk × (1 + 1/(2 × leverage)) untuk short, jadi 97,5 dan 105 di sini. Cuwan menutup posisi sebelum harga itu, sejauh 0,05 × jaraknya ke harga masuk dan paling sedikit 0,002 × harga masuk: 97,7 dan 104,75. Setiap kasus: `docs/design/guard.md`.',
        },
      },
      agents: {
        title: 'Mudah dibaca untuk Anda, JSON untuk agen Anda',
        lede: 'Atur `CUWAN_AGENT=1`, dan setiap perintah menjawab dalam JSON tanpa prompt. Satu perintah menambahkan skill Cuwan ke agen Anda.',
        copy: 'Salin perintah pemasangan skill',
      },
      where: {
        title: 'Tempat Cuwan trading dan berjalan',
        exchanges: 'Bursa',
        computers: 'Komputer',
        liveTest: 'Live dan testnet',
        spot: 'Binance spot',
        futures: 'Binance futures USD-M',
        futuresLine: 'Live dan testnet, leverage dari 1x sampai 20x',
        hyperliquid: 'Perps berjalan di testnet Hyperliquid saat ini',
        mac: 'macOS',
        macLine: 'Apple silicon dan Intel',
        linuxLine: 'amd64 dan arm64',
      },
      strip: {
        title: 'Trading bisa menghabiskan seluruh uang yang dipakai',
        body: 'Cuwan menempatkan order sungguhan dengan kunci Anda, dan grid bisa merugi seperti trading lainnya. Baca apa yang dilakukan Cuwan, dan yang tidak bisa dilakukannya, sebelum order live pertama.',
      },
      faq: {
        title: 'Pertanyaan',
        lede: 'Yang ditanyakan sebelum menjalankan pertama kali.',
        items: [
          {
            title: 'Apakah Cuwan memegang uang saya?',
            body: 'Tidak. Cuwan adalah program di komputer Anda. Cuwan menempatkan order di akun bursa Anda sendiri dengan kunci Anda, dan tidak pernah memegang dana Anda.',
          },
          {
            title: 'Bisakah agen AI saya memulai bot live?',
            body: 'Tidak, jika agen menyatakan dirinya agen. Agen bisa menambahkan bot, menjalankan `--dry-run`, dan menghentikan bot yang tidak memegang posisi; dengan `CUWAN_AGENT=1`, atau keluaran yang bukan terminal, mulai live, menghentikan bot yang memegang posisi, dan menghapus menghasilkan NEEDS_PERSON beserta perintah untuk ditunjukkan kepada Anda. Di macOS, persetujuan berupa jendela di layar Mac itu sendiri. Di Linux, agen yang menjalankan terminal sungguhan sebagai Anda bisa mengetik persetujuan, jadi jalankan agen sebagai pengguna lain bila hal itu penting.',
          },
          {
            title: 'Apa yang terjadi jika saya menutup terminal?',
            body: 'Ctrl-C, terminal yang ditutup, atau SIGTERM mengakhiri jalannya bot: Cuwan membatalkan order bot lebih dulu, menandainya terhenti, dan membiarkan posisi tetap terbuka. Crash di dalam loop bot juga begitu. `kill -9` atau mati listrik mengakhirinya tanpa pembatalan: order tetap ada di bursa dan tidak ada yang mengawasinya. `cuwan run status btc-grid` menyebut statusnya: running, halted, atau stopped. Bot yang terhenti (halted) tidak dilanjutkan: `cuwan run stop btc-grid` menandainya berhenti (stopped), dan `cuwan run start btc-grid` berikutnya menempatkan grid baru. Bot yang masih ditandai running setelah `kill -9` atau mati listrik melanjutkan jalannya yang sama saat Anda memulainya lagi.',
          },
          {
            title: 'Bagaimana melihat apa yang dilakukan bot?',
            body: '`cuwan run status btc-grid` mencetak statusnya (running, halted, atau stopped), jumlah order terbuka milik bot, dan ukuran bersihnya: yang dibeli dikurangi yang dijual. `cuwan audit` mencantumkan setiap start, stop, halt, dan langkah yang gagal. Cuwan tidak menjumlahkan order yang terisi, biaya, atau hasilnya: riwayat trading di bursa menampilkan setiap order yang terisi dan biaya yang diambil bursa untuknya.',
          },
          {
            title: 'Bursa mana saja yang didukung?',
            body: 'Binance spot dan futures USD-M, live dan di testnet. Perps Hyperliquid berjalan di testnet. Hyperliquid mainnet, Bybit, OKX, Kraken, dan Coinbase: segera hadir.',
          },
          {
            title: 'Apa yang ditambahkan paket berbayar?',
            body: 'Bot yang tetap berjalan saat komputer Anda mati, serta bot dan riwayat Anda di semua perangkat: segera hadir. Aplikasi web serta aplikasi iPhone dan iPad gratis untuk bot di komputer Anda sendiri: segera hadir. Command line tetap gratis dan lengkap.',
          },
        ],
      },
      close: {
        title: 'Jalankan grid pertama sebagai simulasi',
        lede: 'Pasang Cuwan, tambahkan bot, dan lihat jumlah order grid-nya sebelum ada yang dikirim.',
        source: 'Baca kodenya',
      },
    },
    soon: {
      web: { name: 'Aplikasi web', body: 'Bot, order, dan posisi Anda di browser. Gratis untuk bot di komputer Anda sendiri.' },
      apps: { name: 'Aplikasi iPhone dan iPad', body: 'Bot Anda di ponsel. Gratis untuk bot di komputer Anda sendiri.' },
      hosted: { name: 'Bot terhosting', body: 'Bot yang tetap berjalan saat komputer Anda mati.' },
      sync: { name: 'Sinkronisasi', body: 'Bot dan riwayat Anda di semua perangkat. Kunci bursa tidak disinkronkan.' },
      windows: 'Windows',
    },
    download: {
      title: 'Unduh Cuwan 1.1.0',
      lede: 'Satu file untuk macOS dan Linux, di amd64 dan arm64. Skrip pemasangan memeriksa tanda tangan rilis dan checksum arsip sebelum memasang apa pun.',
      notice: 'Pernah menjalankan bot live sebelum v1.1.0? Dalam kasus yang jarang terjadi, Cuwan bisa mengirim order penutupan lebih dari sekali; di spot, ini juga bisa menjual koin yang sudah Anda miliki. Posisi juga bisa tetap terbuka. Periksa order terbuka, posisi, dan saldo Anda di bursa.',
      release: 'Rilis v1.1.0, dengan checksum bertanda tangan',
      ways: {
        title: 'Tiga cara memasang',
        script: {
          title: 'Skrip pemasangan',
          body: 'Memasang ke `/usr/local/bin` jika Anda bisa menulis di sana, jika tidak ke `~/.local/bin`, dan tidak pernah menjalankan `sudo`. Tulis `CUWAN_INSTALL_DIR=/folder/pilihan` sebelum `sh` untuk memilih folder, atau `CUWAN_VERSION=v1.0.1` untuk memasang versi itu. Skrip ini membutuhkan OpenSSL 3 atau perl, serta `sha256sum` atau `shasum`.',
        },
        brew: { title: 'Homebrew', body: 'Formula di `sgnd/tap` mengambil arsip v1.1.0 untuk Mac atau mesin Linux Anda. Perbarui dengan `brew upgrade cuwan`.' },
        source: { title: 'Dari kode sumber', body: 'Bangun sendiri dengan Go; seluruh command line sekitar 5.300 baris, cukup kecil untuk dibaca dalam satu sore.' },
      },
      files: {
        title: 'File rilis',
        lede: 'Setiap rilis membawa satu arsip per sistem dan checksum bertanda tangannya. Untuk memeriksa unduhan secara manual, ikuti `SECURITY.md`. Setiap rilis juga membawa build provenance: `gh attestation verify cuwan_linux_amd64.tar.gz --repo sgnd/cuwan` memeriksa bahwa arsip itu dibuat oleh workflow rilis repositori ini.',
        open: 'Buka rilis di GitHub',
      },
      after: {
        title: 'Setelah pemasangan',
        lede: '`cuwan doctor` menampilkan folder Cuwan, `~/.cuwan` atau `CUWAN_HOME` jika diatur. Setelah perintah pertama menyimpan sesuatu di sana, seperti `cuwan secret set`, doctor juga membuka file terenkripsi di folder itu, memeriksa kunci penyegelnya, dan membaca jam tiap bursa. Lalu tambahkan kunci yang tidak bisa menarik dana.',
        version: {
          title: 'Periksa pemasangan',
          body: `\`cuwan version\` mencetak versinya, ${RELEASE_VERSION}. Jika terminal menyebut perintahnya tidak ditemukan, skrip pemasangan sudah mencetak baris \`export PATH=...\` untuk folder yang dipakainya: jalankan baris itu, lalu tambahkan ke file awal shell Anda, seperti \`~/.zshrc\`.`,
        },
        check: 'Periksa komputer ini',
        key: 'Simpan kunci bursa Anda',
        update: {
          title: 'Perbarui atau hapus',
          body: 'Jalankan baris pemasangan lagi untuk rilis terbaru, atau `brew upgrade cuwan`. Untuk menghapus Cuwan, hapus file `cuwan`. Bot dan kunci Anda tetap di `~/.cuwan` sampai folder itu dihapus, dan kunci yang menyegelnya tetap di rantai kunci macOS atau Secret Service Linux sampai Anda menghapusnya di sana. `cuwan guide install` menulis skill ke `~/.claude/skills/cuwan/SKILL.md` dan `~/.agents/skills/cuwan/SKILL.md`; dengan `--project`, ke `.claude/skills/cuwan/SKILL.md` dan `.agents/skills/cuwan/SKILL.md` di folder tempat perintah itu dijalankan. Hapus juga file tersebut.',
        },
      },
      watch: 'Untuk tahu saat versi baru keluar, pilih Watch, lalu Custom, lalu Releases di GitHub. Situs ini tidak meminta email.',
    },
    docs: {
      title: 'Dokumentasi Cuwan',
      lede: 'Dari perintah pertama sampai bot yang berjalan. Setiap bagian produk punya dokumentasinya di sini; dokumentasi pengembang tetap di repositori.',
      first: {
        title: 'Perintah pertama',
        lede: 'Dari pemasangan baru sampai bot yang bertanya kepada Anda sebelum dimulai.',
        bar: 'README, perintah pertama',
        notes: ['# ~/.cuwan; setelah penyimpanan pertama, juga kuncinya dan jam tiap bursa', '', '  # order di testnet Binance, tanpa uang sungguhan', '# kunci tidak boleh bisa menarik dana', '', '# grid sebelum pembulatan oleh bursa, tidak ada yang dikirim', '# bertanya kepada Anda, lalu berjalan di latar depan', '# running, halted, atau stopped; order terbuka dan ukuran bersihnya', '# order terbuka, atau "no open orders on BTCUSDT"', '# membatalkan grid; bertanya jika bot memegang posisi; --flatten juga menutupnya', '  # sesudah testnet, kunci live yang disimpan sebagai binance-live: uang sungguhan'],
      },
      results: 'Cuwan v1.1.0 tidak bisa menampilkan hasil bot atau biaya yang dibayarnya: riwayat transaksi di bursa menampilkan setiap order yang terisi beserta biayanya.',
      more: {
        title: 'Spot dan Hyperliquid',
        lede: '`--venue` menyebut API bursa yang dihubungi Cuwan: `binance` atau `hyperliquid`. `--market` memilih pasar di sana: `spot` atau `usdm` di Binance, `perp` di Hyperliquid; tanpa flag ini, Cuwan memakai yang pertama. Nama setelah `exchange add` adalah label buatan Anda, dan bot menyebutnya dengan `--exchange`. Bot spot tidak memakai `--leverage`. Hyperliquid hanya berjalan di testnet-nya, dan secret-nya berupa ADDRESS:PRIVATE_KEY: alamat dompet Hyperliquid Anda dan private key API wallet yang dibuat untuknya.',
        bar: 'Spot di testnet Binance, dan Hyperliquid',
        notes: ['  # kunci dari testnet.binance.vision', '', '', '', '', '  # perp, satu-satunya pasar di sana'],
      },
      key: {
        title: 'Buat kunci bursa',
        lede: 'Mulai di testnet: ordernya sungguhan, uangnya tidak. Buat kunci live hanya setelah bot di testnet berjalan seperti yang Anda harapkan.',
        steps: [
          { title: 'Tempat membuatnya', body: 'Kunci testnet: `https://testnet.binancefuture.com` untuk futures USD-M, `https://testnet.binance.vision` untuk spot. Kunci live: API Management di situs Binance, `https://www.binance.com/en/my/settings/api-management`.' },
          { title: 'Izin yang dinyalakan', body: 'Nyalakan hanya izin membaca dan trading (untuk USD-M, juga trading futures). Biarkan izin penarikan (withdrawal) mati, juga transfer internal dan universal. Untuk kunci live, `cuwan exchange test` dan `cuwan run start` menolak kunci yang bisa menarik atau memindahkan dana. Kunci testnet tidak memegang uang sungguhan, jadi Cuwan tidak memeriksanya.' },
          { title: 'Tempat menyimpannya', body: 'Binance menampilkan API key dan secret key-nya sekali saja. Pakai keduanya sebagai pengganti `$API_KEY` dan `$API_SECRET` pada perintah di bawah. Cuwan membacanya dari standard input dan menyimpannya dalam satu file tersegel di `~/.cuwan`; kunci penyegel file itu tetap di rantai kunci macOS atau Secret Service Linux. Di server Linux tanpa Secret Service, `exchange list`, `bot list`, `secret list`, dan `audit` menjawab dengan daftar kosong, dan penyimpanan pertama gagal dengan langkah berikutnya yang perlu diambil, tanpa menyimpan apa pun.' },
        ],
      },
      parts: {
        title: 'Dokumentasi per bagian',
        cli: 'Command line',
        install: 'Pemasangan',
        commands: 'Perintah dan jalan pertama',
        security: 'Yang mengakhiri loop live',
        skill: 'Skill untuk agen AI',
      },
      commands: {
        title: 'Semua perintah',
        lede: '24 perintah yang dicantumkan bantuan v1.1.0, masing-masing dengan flag-nya. Setiap perintah yang diikuti `--help` menampilkan baris yang sama tanpa menjalankan apa pun; `cuwan schema` mencantumkannya sebagai JSON untuk agen.',
        keys: 'Kunci dan bursa',
        bots: 'Bot',
        running: 'Menjalankan',
        checks: 'Pemeriksaan dan agen',
        about: {
          'secret set': 'Menyimpan secret yang dibaca dari standard input, tidak pernah dari argumen perintah.',
          'secret list': 'Mencantumkan nama secret yang tersimpan.',
          'secret show': 'Memberi tahu apakah sebuah secret ada, ditampilkan sebagai [hidden].',
          'secret rm': 'Menghapus secret yang tidak dipakai bursa mana pun. Meminta persetujuan orang.',
          'exchange add': 'Menambahkan akun bursa, live atau di testnet. Hyperliquid hanya berjalan di testnet-nya.',
          'exchange list': 'Mencantumkan akun bursa.',
          'exchange test': 'Memeriksa bahwa kunci bisa trading dan tidak bisa menarik dana.',
          'bot add': 'Menambahkan bot grid. Bot futures memerlukan --leverage, bilangan bulat dari 1 sampai 20.',
          'bot edit': 'Mengubah bot yang sudah berhenti, dengan flag yang sama seperti bot add.',
          'bot list': 'Mencantumkan bot.',
          'bot show': 'Menampilkan satu bot.',
          'bot rm': 'Menghapus bot yang sudah berhenti. Meminta persetujuan orang.',
          'run start': 'Memulai atau melanjutkan bot live di latar depan. Meminta persetujuan orang; --dry-run tidak mengirim apa pun.',
          'run status': 'Menampilkan status bot (running, halted, atau stopped), order terbukanya, dan ukuran bersihnya.',
          'run stop': 'Mengakhiri loop live bot dan membatalkan ordernya; --flatten juga menutup posisinya sendiri. Meminta persetujuan orang dengan --flatten, atau jika bot memegang posisi atau Cuwan tidak bisa memastikannya.',
          'orders': 'Menampilkan order terbuka sebuah akun bursa.',
          'positions': 'Menampilkan posisi sebuah akun bursa.',
          'balance': 'Menampilkan saldo sebuah akun bursa.',
          'doctor': 'Memeriksa folder Cuwan, penyimpanan kunci, dan jam tiap bursa.',
          'audit': 'Mencantumkan setiap perubahan yang dibuat Cuwan di komputer ini, yang terbaru di akhir. Setiap entri terkait dengan entri sebelumnya, jadi log yang diubah ditolak saat dibaca.',
          'schema': 'Mencantumkan perintah dan nilai pengaman sebagai JSON.',
          'guide': 'Menampilkan panduan untuk agen AI.',
          'guide install': 'Menambahkan skill Cuwan untuk Claude Code, Codex, Cursor, dan Gemini CLI; --project menulisnya ke folder saat ini.',
          'version': 'Menampilkan versi.',
        },
      },
    },
    help: {
      title: 'Bantuan',
      body: 'Kirim email kepada kami, atau buka issue di GitHub dengan perintah yang Anda jalankan dan keluarannya. Jangan sertakan kunci Anda.',
      mail: 'Bantuan',
      issue: 'Buka issue',
    },
    inEnglish: 'bahasa Inggris',
    pricing: {
      title: 'Command line gratis',
      lede: 'Setiap grid, pengaman, dan pemeriksaan berjalan di command line gratis, tanpa pendaftaran. Paket berbayar, segera hadir, menambahkan bot yang tetap berjalan saat komputer Anda mati, serta sinkronisasi.',
      plans: 'Paket',
      free: {
        name: 'Command line',
        price: 'Gratis',
        points: [
          'Bot grid di Binance spot dan futures USD-M',
          'Simulasi, pengaman, dan log audit',
          'Kunci tersegel di komputer Anda',
          'JSON dan skill untuk agen AI',
          'macOS dan Linux, amd64 dan arm64',
        ],
      },
      paid: { name: 'Paket berbayar', lede: 'Segera hadir: bot yang tetap berjalan saat komputer Anda mati, serta bot dan riwayat Anda di semua perangkat.' },
      compare: { title: 'Bandingkan paket', computer: 'Di komputer Anda', apps: 'Aplikasi dan layanan' },
      licence: {
        title: 'Membangun Cuwan ke dalam produk Anda?',
        body: 'Cuwan gratis untuk tujuan apa pun, di rumah atau di kantor. Jika Anda mengubahnya dan memberikannya kepada orang lain, atau membiarkan mereka memakainya lewat jaringan, Anda membagikan kode versi Anda dengan lisensi AGPL-3.0. Lisensi komersial tersedia untuk produk sumber tertutup.',
        cta: 'Baca lisensi komersial',
      },
    },
    pageMeta: {
      download: {
        title: 'Unduh v1.1.0 untuk macOS dan Linux',
        description: 'Pasang Cuwan 1.1.0 di macOS atau Linux, amd64 atau arm64: satu baris yang memeriksa tanda tangan, Homebrew, atau dari kode sumber. Windows: segera hadir.',
      },
      docs: {
        title: 'Dokumentasi: pemasangan, perintah, skill',
        description: 'Mulai dengan Cuwan: pasang, jalankan perintah pertama dari doctor sampai simulasi, baca 24 perintah v1.1.0, dan tambahkan skill untuk agen AI Anda.',
      },
      pricing: {
        title: 'Harga: command line gratis',
        description: 'Command line Cuwan gratis dan open source (AGPL-3.0), tanpa pendaftaran. Aplikasi web dan ponsel gratis: segera hadir. Bot terhosting berbayar: segera hadir.',
      },
      compare: {
        title: 'Perbandingan: bot trading open source lain',
        description: 'Cuwan disandingkan dengan freqtrade, hummingbot, jesse, passivbot, dan binance-trading-bot: lisensi, bursa, backtest, kunci, dan pengaman, dengan sumbernya.',
      },
      risk: {
        title: 'Risiko: yang bisa hilang dengan bot grid',
        description: 'Baca sebelum memakai Cuwan dengan uang sungguhan: semuanya bisa hilang. Yang dilakukan dan tidak dilakukan pengaman, tempat kunci, dan tanggung jawab Anda.',
      },
    },
    riskCards: [
      { title: 'Semuanya bisa hilang', body: 'Tanpa janji keuntungan, tanpa janji batas kerugian.' },
      { title: 'Pengaman punya batas', body: 'Pengaman melihat tiap 5 detik dan memercayai harga bursa.' },
      { title: 'Tanggung jawab ada pada Anda', body: 'Atas setiap order yang ditempatkan dengan kunci Anda.' },
    ],
    toc: 'Di halaman ini',
    footer: {
      tagline: 'Bot grid trading yang berjalan di komputer Anda sendiri, untuk Anda dan agen AI Anda. Produk PT Efolusi Dunia Teknologi.',
      product: 'Produk',
      docs: 'Dokumentasi dan bantuan',
      trust: 'Kepercayaan',
      overview: 'Ringkasan',
      notes: 'Catatan rilis',
      agents: 'Untuk agen AI',
      security: 'Keamanan',
      legal: 'Legal',
      note: '© 2026 PT Efolusi Dunia Teknologi. Command line Cuwan adalah perangkat lunak bebas dengan lisensi AGPL-3.0. Cuwan adalah perangkat lunak, bukan nasihat investasi. Nama dan logo produk adalah merek dagang pemiliknya.',
      star: 'Bintangi di GitHub',
    },
    notFound: {
      title: 'Halaman ini tidak ada.',
      body: 'Tautannya mungkin sudah lama, atau halamannya sudah pindah.',
      cta: 'Ke Cuwan',
    },
    riskPage: {
      title: 'Risiko',
      lede: `Cuwan adalah perangkat lunak yang menempatkan order di bursa. Baca halaman ini sebelum menjalankannya dengan uang sungguhan. Isinya ditulis dari kode command line pada commit ${CHECKED_COMMIT}.`,
      sections: [
        {
          title: 'Apa itu Cuwan, dan apa yang bukan',
          body: 'Cuwan adalah program di komputer Anda. Cuwan menempatkan order beli dan jual di bursa dengan kunci yang Anda berikan, mengikuti grid yang Anda tentukan. Cuwan adalah perangkat lunak, bukan nasihat investasi, bukan pialang, bukan dana investasi, dan bukan akun yang dikelola pihak lain. Cuwan tidak memilih rentang harga atau waktu trading untuk Anda: angka yang Anda masukkan menentukan apa yang dilakukannya.',
        },
        {
          title: 'Seluruh uang yang dipakai bisa hilang',
          body: `Grid membeli saat harga turun melewati levelnya dan menjual saat harga naik. Jika harga turun dan tidak kembali, Anda tetap memegang aset yang dibeli, dengan kerugian, sampai bot menjualnya. Jika \`--on-exit\` tidak diatur, bot spot menjual setelah harga turun lebih dari ${SPOT_DROP_PERCENT}% di bawah rentangnya; mode keluar di bawah mengubah hal itu. Di futures, leverage mengubah pergerakan kecil menjadi kerugian besar, dan bursa dapat melikuidasi posisi serta mengambil seluruh margin. Cuwan tidak menjanjikan keuntungan dan tidak menjanjikan batas kerugian.`,
        },
        {
          title: 'Yang dikerjakan pengaman',
          body: `Di futures, Cuwan membatasi leverage sampai ${LEVERAGE_CAP}x. Penutupan preventifnya membaca harga tanda (mark price) dari bursa dan menutup posisi milik bot sebelum harga mencapai harga likuidasi. Harga likuidasi itu berasal dari bursa, atau perkiraan jika bursa tidak memberikannya. Tidak ada pengaturan, flag, atau variabel lingkungan yang mematikannya, dan tidak ada mode keluar yang melewatinya. Di spot, pengaman menghentikan bot dan menjual yang dibelinya setelah harga turun lebih dari ${SPOT_DROP_PERCENT}% di bawah rentangnya. Jika bot memegang posisi long dengan harga masuk 100, leverage 20x, dan harga likuidasi 96, pengaman menutupnya saat harga tanda mencapai 96,2.`,
        },
        {
          title: 'Yang dilakukan bot saat harga keluar dari rentang',
          body: `Mode keluar, yang diatur dengan \`--on-exit\`, menentukan apa yang dilakukan bot saat harga keluar dari rentangnya. Dengan \`pause\`, yang berlaku jika \`--on-exit\` tidak diatur, bot membatalkan grid, tetap memegang yang dimilikinya, dan menempatkan grid lagi saat harga kembali. Dengan \`stop\`, bot menjual atau menutup yang dipegangnya dan berhenti segera setelah harga keluar dari rentangnya. Dengan \`trail\`, rentang bergerak mengikuti harga dalam langkah grid utuh dan bot menempatkan grid baru di sana, sehingga bot terus membeli saat harga turun. Angka ${SPOT_DROP_PERCENT}% pada pengaman lalu dihitung dari rentang yang sudah bergeser, jadi harga yang turun sedikit demi sedikit tidak memicunya. Bot spot dengan \`trail\` menjual dan berhenti saat harga turun lebih dari satu lebar rentang di bawah rentang yang Anda tentukan (di bawah 70000 untuk rentang 90000 sampai 110000), kecuali pengaman ${SPOT_DROP_PERCENT}% bertindak lebih dulu.`,
        },
        {
          title: 'Yang tidak bisa dilakukan pengaman',
          body: `Pengaman melihat harga tiap ${STEP_SECONDS} detik, sehingga pergerakan yang lebih cepat bisa melewati pemicu sebelum pemeriksaan berikutnya. Pengaman memercayai harga yang dilaporkan bursa, jadi jika bursa mati, lambat, atau keliru, pengaman ikut keliru. Pengaman bukan batas kerugian: bot bisa kehilangan sebagian besar uangnya tanpa mendekati likuidasi. Dan pengaman hanya bekerja selama Cuwan berjalan: setelah \`cuwan run stop btc-grid\` tanpa \`--flatten\`, posisi futures tetap terbuka dan tidak ada yang mengawasinya. \`--flatten\` menutup posisi milik bot itu. Di spot, Cuwan tidak mengirim penutupan selama belum bisa memastikan akhir salah satu order bot: bot terhenti dan mencetak peringatan. Periksa posisi dan saldo Anda di bursa, lalu tutup sendiri posisi yang tersisa.`,
        },
        {
          title: 'Bot berjalan di terminal Anda',
          body: 'Bot live berjalan di latar depan, di terminal tempat Anda memulainya. Ctrl-C, terminal yang ditutup, atau SIGTERM mengakhiri jalannya bot: Cuwan membatalkan order bot lebih dulu, menandainya terhenti, dan membiarkan posisi tetap terbuka. Crash di dalam loop bot juga begitu. `kill -9` atau mati listrik mengakhirinya tanpa pembatalan: order tetap ada di bursa dan tidak ada yang mengawasinya. Selama komputer tidur, bot ikut berhenti sejenak dan ordernya menunggu di bursa tanpa diawasi. Jaga agar komputer tidak tidur selama bot berjalan, atau hentikan bot sebelum komputer tidur: `cuwan run stop btc-grid` membatalkan ordernya, dan dengan `--flatten` juga menutup posisi milik bot itu. Di macOS, `caffeinate -i` di terminal kedua membuat Mac yang sedang tidak dipakai tetap bangun sampai Anda menghentikannya; menutup layar laptop tetap bisa membuatnya tidur. Saat jaringan putus, bot terhenti setelah enam langkah gagal berturut-turut dan mencoba membatalkan order; tanpa jaringan, pembatalan gagal dan order tetap terbuka. Cuwan memberi tahu Anda di terminal bila bisa. Bot punya tiga status, yang disebut `cuwan run status btc-grid`: running, halted, atau stopped. Bot yang masih ditandai running setelah `kill -9` atau mati listrik melanjutkan jalannya yang sama saat Anda memulainya lagi. Bot yang terhenti (halted) tidak dilanjutkan: jalankan `cuwan run stop btc-grid` lebih dulu, yang menandainya berhenti (stopped); start berikutnya menempatkan grid baru. Cuwan tidak mengirim peringatan ke ponsel Anda dan tidak punya layanan yang menyala terus.',
        },
        {
          title: 'Kunci yang dibutuhkan',
          body: 'Cuwan membutuhkan kunci API dan secret dari bursa Anda, dan kunci dompet untuk Hyperliquid, yang saat ini dipakai Cuwan di testnet Hyperliquid. Hyperliquid mainnet: segera hadir. Buat kunci yang bisa trading tetapi tidak bisa menarik dana. Di Binance, Cuwan memeriksanya, dan menolak memulai bot live jika kunci bisa menarik atau memindahkan dana, atau jika pemeriksaan tidak bisa dilakukan.',
        },
        {
          title: 'Tempat kunci disimpan',
          body: 'Kunci dibaca dari input standar, tampil sebagai `[hidden]` di keluaran, dan disimpan dalam satu file terenkripsi di `~/.cuwan`, disegel dengan kunci yang dipegang rantai kunci macOS atau Secret Service Linux. Server yang dihubungi Cuwan hanya host API milik bursa, dan situs ini tidak pernah melihat kunci. Siapa pun yang bisa bertindak sebagai Anda di komputer Anda juga bisa memakainya: di Linux, program apa pun yang berjalan sebagai Anda bisa membaca kunci penyimpanan selama Secret Service tidak terkunci.',
        },
        {
          title: 'Saat bursa atau jaringan gagal',
          body: 'Langkah yang gagal dicatat di log audit dan dicoba lagi pada pemeriksaan berikutnya. Setelah enam langkah gagal berturut-turut, bot berhenti: membatalkan yang bisa dibatalkan, menandai dirinya terhenti, dan mencetak peringatan di terminal. Pembatalan juga bisa gagal, dan order tetap terbuka. Jika permintaan order kehabisan waktu, Cuwan menyimpannya sebagai tertunda dan mencarinya lagi lewat client order ID. Setelah kegagalan apa pun, buka bursa dan periksa sendiri order terbuka dan posisi Anda.',
        },
        {
          title: 'Tanggung jawab ada pada Anda',
          body: 'Anda bertanggung jawab atas setiap order yang ditempatkan dengan kunci Anda, atas akun bursa Anda, dan atas aturan pajak serta aturan trading yang berlaku di tempat tinggal Anda. Sebagian tempat membatasi atau melarang jenis trading tertentu, dan sebagian bursa tidak melayani semua negara. Periksa sebelum trading.',
        },
        {
          title: 'Sebelum order live pertama',
          body: 'Jalankan simulasi lebih dulu: simulasi mencetak jumlah order yang ditempatkan grid di sekitar harga saat ini, dan tidak mengirim apa pun ke bursa. Untuk membaca tiap order, jalankan `CUWAN_AGENT=1 cuwan run start btc-grid --dry-run`: setiap order dicetak sebagai JSON; harga dan ukuran di sana belum dibulatkan Cuwan ke langkah harga dan ukuran milik bursa. Tambahkan bursa dengan `--testnet` lebih dulu, dan dengan `--live` hanya setelah bot di testnet berjalan seperti yang Anda harapkan. Jangan trading dengan uang yang tidak sanggup Anda relakan hilang seluruhnya. Lalu mulai bot sendiri. Di macOS, Cuwan meminta persetujuan Anda di jendela tersendiri: Cancel adalah pilihan bawaan, dan Start memulai bot. Di Linux, pertanyaannya muncul di terminal Anda, dan `y` atau `yes` memulai bot. Cuwan hanya membedakan agen AI dari orang lewat `CUWAN_AGENT=1` atau keluaran yang bukan terminal, sehingga alat yang memberi program sebuah terminal sungguhan tanpa mengatur variabel itu tampak seperti orang bagi Cuwan.',
        },
      ],
    },
  },
}
