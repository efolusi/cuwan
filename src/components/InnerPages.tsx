import type { ReactNode } from 'react'
import Link from 'next/link'
import '@efolusi/meridian/marketing/FeatureMatrix.css'
import { FeatureMatrix } from '@efolusi/meridian/marketing/FeatureMatrix.js'
import { BREW_COMMAND, GUIDE_FILES, INSTALL_COMMAND, PATHS, RELEASE_FILES, RELEASE_URL, RELEASE_VERSION, REPO_URL, SOURCE_COMMAND, releaseFile, repoFile, type Dictionary } from '@/lib/copy'
import { Icon } from './Icon'
import { Inline } from './Inline'
import { Art, Quiet, ReadyBadge, SiteFooter, SiteHeader, SoonBadge, SourceLine } from './SiteChrome'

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
 * The README's "First commands" of v1.0.2 with its comments, on the testnet first, with the state and the stop of a
 * bot after its start; the live exchange comes last.
 */
const FIRST: Array<[string, string]> = [
  ['cuwan doctor                              ', "# ~/.cuwan; after the first save, also its key and each exchange's clock"],
  [`printf '%s' "$API_KEY:$API_SECRET" | cuwan secret set binance-main`, ''],
  ['cuwan exchange add binance --venue binance --market usdm --secret binance-main --testnet', '  # orders on the Binance testnet, no real money'],
  ['cuwan exchange test binance               ', '# the key must not be able to withdraw'],
  ['cuwan bot add btc-grid --exchange binance --symbol BTCUSDT \\\n  --lower 90000 --upper 110000 --levels 10 --order-size 0.001 --leverage 3', ''],
  ['cuwan run start btc-grid --dry-run        ', "# the grid before the exchange's rounding, nothing sent"],
  ['cuwan run start btc-grid                  ', '# asks you, then runs in the foreground'],
  ['cuwan run status btc-grid                 ', '# running, halted or stopped; its open orders and net size'],
  ['cuwan orders binance --symbol BTCUSDT     ', '# the open orders, or "no open orders on BTCUSDT"'],
  ['cuwan run stop btc-grid                   ', '# asks you, cancels the grid; --flatten also closes its position'],
  ['cuwan exchange add binance-live --venue binance --market usdm --secret binance-live --live', '  # later, a live key stored as binance-live: real money'],
]

/**
 * A spot bot on the Binance testnet and a Hyperliquid testnet exchange (usage of `exchange add` and `bot add`,
 * internal/cli/cli.go and bot.go, v1.0.2: spot takes no --leverage; Hyperliquid takes --testnet only and perp by default).
 */
const MORE: Array<[string, string]> = [
  [`printf '%s' "$API_KEY:$API_SECRET" | cuwan secret set binance-spot`, '  # a key from testnet.binance.vision'],
  ['cuwan exchange add binance-spot --venue binance --market spot --secret binance-spot --testnet', ''],
  ['cuwan bot add btc-spot --exchange binance-spot --symbol BTCUSDT \\\n  --lower 90000 --upper 110000 --levels 10 --order-size 0.001', ''],
  ['cuwan run start btc-spot --dry-run', ''],
  [`printf '%s' "$WALLET_ADDRESS:$API_WALLET_KEY" | cuwan secret set hl-test`, ''],
  ['cuwan exchange add hl-test --venue hyperliquid --secret hl-test --testnet', '  # perp, the only market there'],
]

/** A command block of the docs page: each line with its prompt and its comment. */
function Commands({ bar, lines }: { bar: string; lines: Array<[string, string]> }) {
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
        {lines.map(([cmd, comment], i) => (
          <span key={i}>
            <span className="pr">$ </span>
            {cmd}
            {comment ? <span className="c">{comment}</span> : null}
            {'\n'}
          </span>
        ))}
      </pre>
    </div>
  )
}

/** The 24 commands of `cuwan --help` in v1.0.2, grouped. */
export const COMMAND_GROUPS = [
  ['keys', 'key', ['secret set', 'secret list', 'secret show', 'secret rm', 'exchange add', 'exchange list', 'exchange test']],
  ['bots', 'bot', ['bot add', 'bot edit', 'bot list', 'bot show', 'bot rm']],
  ['running', 'play', ['run start', 'run status', 'run stop', 'orders', 'positions', 'balance']],
  ['checks', 'wrench', ['doctor', 'audit', 'schema', 'guide', 'guide install', 'version']],
] as const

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
              <Commands bar={d.first.bar} lines={FIRST} />
              <h3 className="t-h3 docs-more">{d.more.title}</h3>
              <p className="t-lead">
                <Inline text={d.more.lede} />
              </p>
              <Commands bar={d.more.bar} lines={MORE} />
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
                  <ul>
                    {commands.map((c) => (
                      <li key={c}>cuwan {c}</li>
                    ))}
                  </ul>
                </div>
              ))}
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
