import type { ReactNode } from 'react'
import Link from 'next/link'
import '@efolusi/meridian/marketing/FeatureMatrix.css'
import { FeatureMatrix } from '@efolusi/meridian/marketing/FeatureMatrix.js'
import { BREW_COMMAND, CONTACT_EMAIL, GUIDE_FILES, ISSUE_URL, INSTALL_COMMAND, PATHS, RELEASE_FILES, RELEASE_URL, RELEASE_VERSION, REPO_URL, SOURCE_COMMAND, releaseFile, repoFile, type Dictionary } from '@/lib/copy'
import { Icon } from './Icon'
import { Inline } from './Inline'
import { Art, InEnglish, Quiet, ReadyBadge, SiteFooter, SiteHeader, SoonBadge, SourceLine } from './SiteChrome'

export function PageHero({ t, title, lede, art, children }: { t: Dictionary; title: string; lede: string; art: 'download' | 'docs' | 'pricing' | 'compare'; children?: ReactNode }) {
  return (
    <section className="page-hero" aria-labelledby="h1">
      <div className="wrap split">
        <div className="l" data-enter>
          <h1 className="t-h1" id="h1">
            {title}
          </h1>
          <p className="t-lead">{lede}</p>
          {children}
        </div>
        <div className="r" data-enter-art>
          <div className="stage">
            <Art name={art} lang={t.lang} className="art" />
          </div>
        </div>
      </div>
    </section>
  )
}

export function DownloadPage({ t }: { t: Dictionary }) {
  const d = t.download
  return (
    <>
      <SiteHeader t={t} page="/download" />
      <main id="main" tabIndex={-1}>
        <PageHero t={t} title={d.title} lede={d.lede} art="download">
          <p className="risk-line">
            <Icon name="triangle-alert" size={16} />
            <span>{d.notice}</span>
          </p>
          <Quiet t={t} command={INSTALL_COMMAND} region="install" />
          <SourceLine text={d.release} />
        </PageHero>
        <section className="sec" aria-labelledby="ways-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="t-h2" id="ways-h">
                {d.ways.title}
              </h2>
            </div>
            <div className="sec-body ways">
              {(
                [
                  ['terminal', d.ways.script, INSTALL_COMMAND, t.badge.recommended, 'install'],
                  ['package', d.ways.brew, BREW_COMMAND, t.badge.available, 'brew'],
                  ['github', d.ways.source, SOURCE_COMMAND, t.badge.available, 'source'],
                ] as const
              ).map(([icon, way, command, badge, region]) => (
                <div className="card" key={way.title}>
                  <span className="top">
                    <span className="disc">
                      <Icon name={icon} size={24} />
                    </span>
                    <ReadyBadge word={badge} />
                  </span>
                  <h3 className="t-h3">{way.title}</h3>
                  <p className="t-small">
                    <Inline text={way.body} />
                  </p>
                  <Quiet t={t} command={command} region={region} />
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="sec sunken" aria-labelledby="files-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="t-h2" id="files-h">
                {d.files.title}
              </h2>
              <p className="t-lead">
                <Inline text={d.files.lede} />
              </p>
              <div className="actions">
                <a className="btn btn-secondary" href={RELEASE_URL}>
                  <Icon name="external-link" size={18} />
                  {d.files.open}
                  <InEnglish t={t} />
                </a>
              </div>
            </div>
            <div className="sec-body">
              <ul className="files">
                {RELEASE_FILES.map((f) => (
                  <li key={f}>
                    <Icon name={f.endsWith('.sig') ? 'shield-check' : f.endsWith('.txt') ? 'file-text' : 'archive'} size={18} />
                    <a href={releaseFile(f)}>{f}</a>
                  </li>
                ))}
                <li>
                  <Icon name="monitor" size={18} />
                  <span>{t.soon.windows}</span>
                  <SoonBadge t={t} />
                </li>
              </ul>
            </div>
          </div>
        </section>
        <section className="sec" aria-labelledby="after-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="t-h2" id="after-h">
                {d.after.title}
              </h2>
              <p className="t-lead">
                <Inline text={d.after.lede} />
              </p>
              <p className="t-small after-watch">{d.watch}</p>
            </div>
            <div className="sec-body">
              <ol className="steps">
                <li>
                  <div>
                    <b>{d.after.version.title}</b>
                    <Quiet t={t} command="cuwan version" region="version" />
                    <p>
                      <Inline text={d.after.version.body} />
                    </p>
                  </div>
                </li>
                <li>
                  <div>
                    <b>{d.after.check}</b>
                    <Quiet t={t} command="cuwan doctor" region="doctor" />
                  </div>
                </li>
                <li>
                  <div>
                    <b>{d.after.key}</b>
                    <Quiet t={t} command={`printf '%s' "$API_KEY:$API_SECRET" | cuwan secret set binance-main`} region="key" />
                  </div>
                </li>
                <li>
                  <div>
                    <b>{d.after.update.title}</b>
                    <p>
                      <Inline text={d.after.update.body} />
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter t={t} />
    </>
  )
}

/**
 * The README's "First commands" of v1.0.3, on the testnet first, with the state and the stop of a bot after its
 * start; the live exchange comes last. Their comments, in the page's language, are docs.first.notes of the copy.
 */
const FIRST: string[] = [
  'cuwan doctor                              ',
  `printf '%s' "$API_KEY:$API_SECRET" | cuwan secret set binance-main`,
  'cuwan exchange add binance --venue binance --market usdm --secret binance-main --testnet',
  'cuwan exchange test binance               ',
  'cuwan bot add btc-grid --exchange binance --symbol BTCUSDT \\\n  --lower 90000 --upper 110000 --levels 10 --order-size 0.001 --leverage 3',
  'cuwan run start btc-grid --dry-run        ',
  'cuwan run start btc-grid                  ',
  'cuwan run status btc-grid                 ',
  'cuwan orders binance --symbol BTCUSDT     ',
  'cuwan run stop btc-grid                   ',
  'cuwan exchange add binance-live --venue binance --market usdm --secret binance-live --live',
]

/**
 * A spot bot on the Binance testnet and a Hyperliquid testnet exchange (usage of `exchange add` and `bot add`,
 * internal/cli/cli.go and bot.go, v1.0.3: spot takes no --leverage; Hyperliquid takes --testnet only and perp by default).
 */
const MORE: string[] = [
  `printf '%s' "$API_KEY:$API_SECRET" | cuwan secret set binance-spot`,
  'cuwan exchange add binance-spot --venue binance --market spot --secret binance-spot --testnet',
  'cuwan bot add btc-spot --exchange binance-spot --symbol BTCUSDT \\\n  --lower 90000 --upper 110000 --levels 10 --order-size 0.001',
  'cuwan run start btc-spot --dry-run',
  `printf '%s' "$WALLET_ADDRESS:$API_WALLET_KEY" | cuwan secret set hl-test`,
  'cuwan exchange add hl-test --venue hyperliquid --secret hl-test --testnet',
]

/** A command block of the docs page: each line with its prompt and its comment (notes, by line). */
function Commands({ bar, lines, notes }: { bar: string; lines: string[]; notes: string[] }) {
  return (
    <div className="term">
      <div className="term-bar">
        <span className="t">
          <Icon name="terminal" size={14} />
          {bar}
        </span>
        <span className="t">v{RELEASE_VERSION}</span>
      </div>
      <pre tabIndex={0} role="region" aria-label={bar}>
        {lines.map((cmd, i) => (
          <span key={i}>
            <span className="pr">$ </span>
            {cmd}
            {notes[i] ? <span className="c">{notes[i]}</span> : null}
            {'\n'}
          </span>
        ))}
      </pre>
    </div>
  )
}

const BOT_FLAGS = '--exchange EX --symbol SYM --lower N --upper N --levels N (--order-size N | --quote-amount N) [--leverage N] [--on-exit stop|pause|trail] [--take-profit PRICE] [--stop-loss PRICE]'

/**
 * The 24 commands of `cuwan --help` in v1.0.3, grouped, each with the usage line that `--help` prints for it
 * (the map `usage` in internal/cli/cli.go and botUsage in internal/cli/bot.go). What each does is in the copy.
 */
export const COMMAND_GROUPS = [
  ['keys', 'key', [
    ['secret set', "printf '%s' VALUE | cuwan secret set NAME"],
    ['secret list', 'cuwan secret list'],
    ['secret show', 'cuwan secret show NAME'],
    ['secret rm', 'cuwan secret rm NAME'],
    ['exchange add', 'cuwan exchange add NAME --venue binance|hyperliquid --secret SECRET (--live | --testnet) [--market spot|usdm|perp]'],
    ['exchange list', 'cuwan exchange list'],
    ['exchange test', 'cuwan exchange test NAME'],
  ]],
  ['bots', 'bot', [
    ['bot add', `cuwan bot add NAME ${BOT_FLAGS}`],
    ['bot edit', `cuwan bot edit NAME ${BOT_FLAGS}`],
    ['bot list', 'cuwan bot list'],
    ['bot show', 'cuwan bot show NAME'],
    ['bot rm', 'cuwan bot rm NAME'],
  ]],
  ['running', 'play', [
    ['run start', 'cuwan run start NAME [--dry-run]'],
    ['run status', 'cuwan run status NAME'],
    ['run stop', 'cuwan run stop NAME [--flatten]'],
    ['orders', 'cuwan orders EXCHANGE [--symbol SYM]'],
    ['positions', 'cuwan positions EXCHANGE [--symbol SYM]'],
    ['balance', 'cuwan balance EXCHANGE [--symbol SYM]'],
  ]],
  ['checks', 'wrench', [
    ['doctor', 'cuwan doctor'],
    ['audit', 'cuwan audit [--limit N]'],
    ['schema', 'cuwan schema'],
    ['guide', 'cuwan guide'],
    ['guide install', 'cuwan guide install [--project] [--dry-run]'],
    ['version', 'cuwan version'],
  ]],
] as const

export type CommandName = (typeof COMMAND_GROUPS)[number][2][number][0]

export function DocsPage({ t }: { t: Dictionary }) {
  const d = t.docs
  const base = PATHS[t.lang]
  const gh = repoFile
  const row = (text: string, href: string, internal = false) => (
    <li>
      {internal ? (
        <Link href={href} prefetch={false}>
          {text}
          <Icon name="arrow-right" size={16} />
        </Link>
      ) : (
        <a href={href}>
          {text}
          <InEnglish t={t} />
          <Icon name="arrow-right" size={16} />
        </a>
      )}
    </li>
  )
  return (
    <>
      <SiteHeader t={t} page="/docs" />
      <main id="main" tabIndex={-1}>
        <PageHero t={t} title={d.title} lede={d.lede} art="docs" />
        <section className="sec" aria-labelledby="first-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="t-h2" id="first-h">
                {d.first.title}
              </h2>
              <p className="t-lead">{d.first.lede}</p>
            </div>
            <div className="sec-body">
              <h3 className="t-h3">{d.key.title}</h3>
              <p className="t-lead">{d.key.lede}</p>
              <ol className="steps">
                {d.key.steps.map((step) => (
                  <li key={step.title}>
                    <div>
                      <b>{step.title}</b>
                      <p>
                        <Inline text={step.body} />
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
              <Commands bar={d.first.bar} lines={FIRST} notes={d.first.notes} />
              <p className="t-body docs-results">{d.results}</p>
              <h3 className="t-h3 docs-more">{d.more.title}</h3>
              <p className="t-lead">
                <Inline text={d.more.lede} />
              </p>
              <Commands bar={d.more.bar} lines={MORE} notes={d.more.notes} />
            </div>
          </div>
        </section>
        <section className="sec sunken" aria-labelledby="parts-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="t-h2" id="parts-h">
                {d.parts.title}
              </h2>
            </div>
            <div className="sec-body docs-groups">
              <div className="card">
                <span className="top">
                  <span className="disc">
                    <Icon name="terminal" size={24} />
                  </span>
                  <ReadyBadge word={t.badge.available} />
                </span>
                <h3 className="t-h3">{d.parts.cli}</h3>
                <ul className="doc-links">
                  {row(d.parts.install, `${base}/download`, true)}
                  {row(d.parts.commands, gh(GUIDE_FILES.commands))}
                  {row(d.parts.security, gh(GUIDE_FILES.security))}
                  {row(d.parts.skill, gh(GUIDE_FILES.skill))}
                </ul>
              </div>
              {(
                [
                  ['layout-dashboard', t.soon.web],
                  ['smartphone', t.soon.apps],
                  ['cloud', t.soon.hosted],
                ] as const
              ).map(([icon, part]) => (
                <div className="card" key={part.name}>
                  <span className="top">
                    <span className="disc disc-soon">
                      <Icon name={icon} size={24} />
                    </span>
                    <SoonBadge t={t} />
                  </span>
                  <h3 className="t-h3">{part.name}</h3>
                  <p className="t-small">{part.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="sec" aria-labelledby="cmds-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="t-h2" id="cmds-h">
                {d.commands.title}
              </h2>
              <p className="t-lead">
                <Inline text={d.commands.lede} />
              </p>
            </div>
            <div className="sec-body cmd-groups">
              {COMMAND_GROUPS.map(([key, icon, commands]) => (
                <div className="card" key={key}>
                  <h3>
                    <Icon name={icon} size={18} />
                    {d.commands[key]}
                  </h3>
                  <dl>
                    {commands.map(([name, line]) => (
                      <div key={name}>
                        <dt>
                          <code>{line}</code>
                        </dt>
                        <dd>{d.commands.about[name]}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="sec sunken" aria-labelledby="help-h">
          <div className="wrap split">
            <div className="l">
              <h2 className="t-h2" id="help-h">
                {t.help.title}
              </h2>
            </div>
            <div className="r">
              <p className="t-lead">{t.help.body}</p>
              <div className="actions">
                <a className="btn btn-secondary" href={`mailto:${CONTACT_EMAIL}`}>
                  <Icon name="mail" size={18} />
                  {CONTACT_EMAIL}
                </a>
                <a className="btn btn-secondary" href={ISSUE_URL}>
                  <Icon name="github" size={18} />
                  {t.help.issue}
                  <InEnglish t={t} />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter t={t} />
    </>
  )
}

/**
 * The two plans side by side. Its rows are the points and parts of the two cards above, in the same words: what the
 * free command line does today comes with both.
 * The web and phone apps come with both, and hosted bots and sync with the paid plan; none is built yet.
 */
function PlanMatrix({ t }: { t: Dictionary }) {
  const p = t.pricing
  return (
    <FeatureMatrix
      lang={t.lang}
      label={p.compare.title}
      plans={[
        { id: 'free', name: p.free.name, note: p.free.price },
        { id: 'paid', name: p.paid.name, note: t.badge.soon },
      ]}
      groups={[
        { id: 'computer', label: p.compare.computer },
        { id: 'apps', label: p.compare.apps },
      ]}
      features={[
        ...p.free.points.map((point) => ({ id: point, name: point, group: 'computer', values: { free: true, paid: true } })),
        ...[t.soon.web, t.soon.apps, t.soon.hosted, t.soon.sync].map((part) => ({
          id: part.name,
          name: part.name,
          note: part.body,
          group: 'apps',
          values: { free: part === t.soon.web || part === t.soon.apps ? 'soon' : false, paid: 'soon' },
        })),
      ]}
    />
  )
}

/** The parts of a plan that are not built yet, each with its badge. */
function LaterList({ t, parts }: { t: Dictionary; parts: Array<[string, { name: string; body: string }]> }) {
  return (
    <ul className="later-list">
      {parts.map(([icon, part]) => (
        <li key={part.name}>
          <span className="disc disc-soon">
            <Icon name={icon} size={24} />
          </span>
          <div>
            <b>{part.name}</b>
            <p className="t-small">{part.body}</p>
          </div>
          <SoonBadge t={t} />
        </li>
      ))}
    </ul>
  )
}

export function PricingPage({ t }: { t: Dictionary }) {
  const p = t.pricing
  const base = PATHS[t.lang]
  return (
    <>
      <SiteHeader t={t} page="/pricing" />
      <main id="main" tabIndex={-1}>
        <PageHero t={t} title={p.title} lede={p.lede} art="pricing" />
        <section className="sec" aria-labelledby="plans-h">
          <div className="wrap">
            <h2 className="sr" id="plans-h">
              {p.plans}
            </h2>
            <div className="plans">
              <div className="card free">
                <div className="plan-name">
                  <h3 className="t-h3">{p.free.name}</h3>
                  <ReadyBadge word={t.badge.available} />
                </div>
                <p className="price">
                  {p.free.price}
                  <small>AGPL-3.0</small>
                </p>
                <ul className="ticks">
                  {p.free.points.map((x) => (
                    <li key={x}>
                      <Icon name="circle-check" size={20} />
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
                <LaterList
                  t={t}
                  parts={[
                    ['layout-dashboard', t.soon.web],
                    ['smartphone', t.soon.apps],
                  ]}
                />
                <div className="actions">
                  <Link className="btn btn-primary" href={`${base}/download`} prefetch={false}>
                    <Icon name="download" size={18} />
                    {t.home.release.cta}
                  </Link>
                </div>
              </div>
              <div className="card later">
                <div className="plan-name">
                  <h3 className="t-h3">{p.paid.name}</h3>
                  <SoonBadge t={t} />
                </div>
                <p className="t-body">{p.paid.lede}</p>
                <LaterList
                  t={t}
                  parts={[
                    ['cloud', t.soon.hosted],
                    ['refresh-cw', t.soon.sync],
                  ]}
                />
              </div>
            </div>
          </div>
        </section>
        <section className="sec compare" aria-labelledby="compare-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="t-h2" id="compare-h">
                {p.compare.title}
              </h2>
            </div>
            <div className="sec-body">
              <PlanMatrix t={t} />
            </div>
          </div>
        </section>
        <section className="sec sunken" aria-labelledby="lic-h">
          <div className="wrap split">
            <div className="l">
              <h2 className="t-h2" id="lic-h">
                {p.licence.title}
              </h2>
            </div>
            <div className="r">
              <p className="t-lead">{p.licence.body}</p>
              <div className="actions">
                <a className="btn btn-secondary" href={`${REPO_URL}/blob/main/COMMERCIAL_LICENSE.md`}>
                  <Icon name="file-text" size={18} />
                  {p.licence.cta}
                  <InEnglish t={t} />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter t={t} />
    </>
  )
}
