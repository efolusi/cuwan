import Link from 'next/link'
import { DEMO_BOT, INSTALL_COMMAND, PATHS, RELEASE_VERSION, REPO_URL, gridLevels, type Dictionary } from '@/lib/copy'
import { BrandMark } from './BrandMark'
import { Icon } from './Icon'
import { Inline } from './Inline'
import { MotionReplay } from './client/MotionReplay'
import { Art, InEnglish, Quiet, ReadyBadge, SiteFooter, SiteHeader, SoonBadge, SourceLine } from './SiteChrome'

/** A point: its glyph in a tile, its heading and its line. */
function PointRow({ icon, title, body, tile = 'disc' }: { icon: string; title: string; body: string; tile?: string }) {
  return (
    <li>
      <span className={tile}>
        <Icon name={icon} size={24} />
      </span>
      <div>
        <b>{title}</b>
        <p>
          <Inline text={body} />
        </p>
      </div>
    </li>
  )
}

/**
 * The grid of the README's bot as a ladder of price levels. The finished frame shows the buy at 98,889 filled and
 * the new sell one level up at 101,111; with motion the price line falls through 98,889 once, in 4 s, and comes to
 * rest on that frame (globals.css, .ladder). It plays again when the reader points at it, focuses it or scrolls
 * back to it (client/MotionReplay.tsx). Under reduced motion, and without a script, it shows the finished frame.
 */
function Ladder({ t }: { t: Dictionary }) {
  const l = t.home.ladder
  const levels = gridLevels()
  const filled = 5 // 98,889: the highest buy
  const fmt = (n: number) => Math.round(n).toLocaleString(t.lang === 'id' ? 'id-ID' : 'en-US')
  return (
    <div className="ladder" data-ladder>
      <div className="ladder-head">
        <p className="t-label">
          <Icon name="chart-candlestick" size={16} />
          {t.home.grid.cardTitle}
        </p>
      </div>
      {/* A stop for the keyboard too: focusing the grid plays its motion again. */}
      <ol className="rows" aria-label={l.label} tabIndex={0}>
        {levels.map((px, i) => {
          const sell = i < filled
          const cls = ['row', sell ? 'sell' : 'buy', i === filled ? 'f' : '', i === filled - 1 ? 'n' : '', i === 0 || i === levels.length - 1 ? 'edge-row' : '']
          return (
            <li key={px} className={cls.filter(Boolean).join(' ')}>
              <span className="px">{fmt(px)}</span>
              <span className="bar" aria-hidden="true" />
              {i === filled - 1 ? (
                // The level above the filled buy keeps its grid sell and gains the counter sell of the fill
                // (PlaceGrid places a sell on every level above the price; refill adds one more, engine.go).
                <span className="row-new">
                  <span className="badge badge-sell st st-new">
                    <Icon name="plus" size={12} />
                    {l.newSell}
                  </span>
                </span>
              ) : null}
              <span className="side">
                {sell ? (
                  <span className="badge badge-sell st st-open">
                    <Icon name="arrow-up-right" size={12} />
                    {l.sell}
                  </span>
                ) : (
                  <span className="badge badge-buy st st-open">
                    <Icon name="arrow-down-right" size={12} />
                    {l.buy}
                  </span>
                )}
                {i === filled ? (
                  <span className="badge badge-buy st st-filled">
                    <Icon name="check" size={12} />
                    {l.filled}
                  </span>
                ) : null}
              </span>
            </li>
          )
        })}
        <li className="price-line" aria-hidden="true">
          <span>{l.price}</span>
        </li>
      </ol>
      <div className="ladder-foot">
        <span>
          <Icon name="arrow-up" size={14} />
          <code>--upper {DEMO_BOT.upper}</code>
        </span>
        <span>
          <Icon name="arrow-down" size={14} />
          <code>--lower {DEMO_BOT.lower}</code>
        </span>
        <span>
          <Icon name="list-todo" size={14} />
          <code>--levels {DEMO_BOT.levels}</code>
        </span>
      </div>
    </div>
  )
}

/** A number as Go's strconv.FormatFloat(v, 'g', 8, 64) writes it: eight significant digits, no trailing zeros. */
const g8 = (v: number) => String(Number(v.toPrecision(8)))

/**
 * The question of `run start` for the README's bot, as v1.1.0 asks it (internal/cli/question.go, startQuestion and
 * terms.lines): the terminal, the window and an agent's NEEDS_PERSON all show this text. The last line names the
 * price the exchange reports at the start; the page shows it as a variable, never as a number.
 */
export function startQuestion() {
  const b = DEMO_BOT
  let total = 0
  for (let i = 0; i < b.levels; i++) total += (i < b.levels - 1 ? b.lower + ((b.upper - b.lower) / (b.levels - 1)) * i : b.upper) * b.orderSize
  return {
    head: `LIVE, REAL MONEY: start bot "${b.name}" and place its grid?`,
    lines: [
      `exchange: "binance" (binance usdm, LIVE)`,
      `symbol: "${b.symbol}"`,
      `market: futures, ${b.leverage}x leverage`,
      `range: ${b.lower} to ${b.upper}, ${b.levels} levels`,
      `order size: ${b.orderSize} per order`,
      `most the grid can spend: ${g8(total)} quote, if every level buys (margin about ${g8(total / b.leverage)} at ${b.leverage}x)`,
      `take-profit: ${b.takeProfit} (flatten and stop)`,
      `stop-loss: ${b.stopLoss} (flatten and stop)`,
      'on exit: pause (cancel the grid while the price is out of range, place it again when it is back)',
    ],
    price: 'price now: about',
  }
}
const Q = startQuestion()

function Approve({ t }: { t: Dictionary }) {
  const a = t.home.approve
  return (
    <section className="sec sunken" id="approve" aria-labelledby="approve-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="t-h2" id="approve-h">
            {a.title}
          </h2>
          <p className="t-lead">
            <Inline text={a.lede} />
          </p>
        </div>
        <div className="sec-body lanes">
          <div className="lane card">
            <div className="who">
              <span className="logo-chip">
                <img className="ink-mark" src="/brands/apple.svg" alt="" width={26} height={26} />
              </span>
              <b>{a.mac.title}</b>
            </div>
            <p className="t-small">{a.mac.body}</p>
            <div className="win" role="img" aria-label={a.window.label}>
              <div className="win-bar">
                <span className="dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                cuwan
              </div>
              <div className="win-body">
                <Icon name="triangle-alert" size={40} />
                <div className="win-q">
                  <p className="win-head">{Q.head}</p>
                  <pre>
                    {Q.lines.map((l) => `  ${l}\n`).join('')}
                    {`  ${Q.price} `}
                    <var>{a.window.price}</var>
                  </pre>
                </div>
              </div>
              <div className="win-btns">
                <span className="def">Cancel</span>
                <span>Start</span>
              </div>
            </div>
          </div>
          <div className="lane card">
            <div className="who">
              <span className="logo-chip">
                <img src="/brands/linux.svg" alt="" width={26} height={26} />
              </span>
              <b>{a.linux.title}</b>
            </div>
            <p className="t-small">{a.linux.body}</p>
            <div className="term">
              <div className="term-bar">
                <span className="t">
                  <Icon name="terminal" size={14} />
                  {a.terminal}
                </span>
              </div>
              <pre tabIndex={0} role="region" aria-label={t.home.approve.terminal}>
                <span className="pr">$ </span>cuwan run start {DEMO_BOT.name}
                {`\n${Q.head}\n`}
                {Q.lines.map((l) => `  ${l}\n`).join('')}
                {`  ${Q.price} `}
                <var>{a.window.price}</var> [y/N] <span className="k">y</span>
              </pre>
            </div>
          </div>
          <div className="lane card">
            <div className="who">
              <span className="logo-chip">
                <Icon name="bot" size={24} />
              </span>
              <b>{a.agent.title}</b>
            </div>
            <p className="t-small">
              <Inline text={a.agent.body} />
            </p>
            <div className="term">
              <div className="term-bar">
                <span className="t">
                  <Icon name="terminal" size={14} />
                  JSON
                </span>
              </div>
              <pre tabIndex={0} role="region" aria-label={t.home.approve.terminal}>
                <span className="pr">$ </span>CUWAN_AGENT=1 cuwan run start {DEMO_BOT.name}
                {'\n{"ok":false,"command":"run.start",\n "error":"'}
                <span className="y">NEEDS_PERSON</span>
                {`: a person runs this: cuwan run start ${DEMO_BOT.name}\\ncuwan will ask them:\\n${Q.head.replace(/"/g, '\\"')}\\n  ${Q.lines[0].replace(/"/g, '\\"')}`}
                <span className="c">…</span>
                {'"}'}
              </pre>
            </div>
          </div>
        </div>
        <SourceLine text={a.foot} />
      </div>
    </section>
  )
}

/** The home page: what Cuwan does, how a grid works, who says yes, where the keys stay, the guards, agents, where it runs. */
export function HomePage({ t }: { t: Dictionary }) {
  const h = t.home
  const base = PATHS[t.lang]
  const icons = ['refresh-cw', 'eye', 'sliders-horizontal']
  const keyIcons = ['lock', 'eye-off', 'shield-check']
  return (
    <>
      <SiteHeader t={t} page="" />
      <MotionReplay />
      <main id="main" tabIndex={-1}>
        <section className="hero" aria-labelledby="h1">
          <div className="wrap split wide-r">
            <div className="l" data-enter>
              <h1 className="t-h1 hero-h1" id="h1">
                {h.title}
              </h1>
              <p className="t-lead">{h.lede}</p>
              <Quiet t={t} command={INSTALL_COMMAND} region="install" />
              <div className="actions">
                <Link className="btn btn-primary" href={`${base}/download`} prefetch={false}>
                  <Icon name="download" size={18} />
                  {h.release.cta}
                </Link>
                <Link className="btn btn-secondary" href={`${base}/docs`} prefetch={false}>
                  <Icon name="book-open" size={18} />
                  {h.release.docs}
                </Link>
              </div>
              <ul className="facts" aria-label={h.facts.label}>
                <li>
                  <Icon name="circle-check" size={14} />
                  {h.facts.exchanges}
                </li>
                <li>
                  <Icon name="laptop" size={14} />
                  {h.status}
                </li>
                <li>
                  Hyperliquid mainnet <SoonBadge t={t} />
                </li>
              </ul>
              <p className="risk-line">
                <Icon name="triangle-alert" size={16} />
                <span>
                  {h.risk.body}{' '}
                  <Link className="link" href={`${base}/risk`} prefetch={false}>
                    {h.risk.cta}
                  </Link>
                </span>
              </p>
            </div>
            <div className="r" data-enter-art>
              <div className="stage" data-motion>
                          <Art name="hero" lang={t.lang} className="art" />
              </div>
            </div>
          </div>
        </section>

        <section className="sec" id="grid" aria-labelledby="grid-h">
          <div className="wrap split">
            <div className="l">
              <h2 className="t-h2" id="grid-h">
                {h.grid.title}
              </h2>
              <p className="t-lead">
                <Inline text={h.grid.lede} />
              </p>
              <ul className="points">
                {h.grid.points.map((p, i) => (
                  <PointRow key={p.title} icon={icons[i]} title={p.title} body={p.body} />
                ))}
              </ul>
              <p className="t-body">
                <Inline text={h.grid.read} />
              </p>
            </div>
            <div className="r">
              <Ladder t={t} />
              <SourceLine text={h.grid.foot} />
            </div>
          </div>
        </section>

        <Approve t={t} />

        <section className="sec band" id="keys" aria-labelledby="keys-h">
          <div className="wrap split flip">
            <div className="l">
              <h2 className="t-h2" id="keys-h">
                {h.keys.title}
              </h2>
              <p className="t-lead">{h.keys.lede}</p>
              <ul className="points">
                {h.keys.points.map((p, i) => (
                  <PointRow key={p.title} icon={keyIcons[i]} title={p.title} body={p.body} />
                ))}
              </ul>
            </div>
            <div className="r">
              <div className="stage">
                <Art name="keys" lang={t.lang} className="art" />
              </div>
            </div>
          </div>
        </section>

        <Guards t={t} />

        <section className="sec sunken" id="agents" aria-labelledby="agents-h">
          <div className="wrap split">
            <div className="l">
              <h2 className="t-h2" id="agents-h">
                {h.agents.title}
              </h2>
              <p className="t-lead">
                <Inline text={h.agents.lede} />
              </p>
              <div className="agents">
                {[
                  ['claude', 'Claude Code', ''],
                  ['openai', 'Codex', 'ink-mark'],
                  ['cursor', 'Cursor', 'ink-mark'],
                  ['gemini', 'Gemini CLI', ''],
                ].map(([file, name, cls]) => (
                  <span className="agent" key={name}>
                    {/* The tile is a wrapper, so the dark theme's invert of a black mark leaves the tile as it is. */}
                    <span className="agent-logo">
                      <img className={cls || undefined} src={`/brands/${file}.svg`} alt="" width={20} height={20} />
                    </span>
                    {name}
                  </span>
                ))}
              </div>
            </div>
            <div className="r stack">
              <div className="term">
                <div className="term-bar">
                  <span className="t">
                    <Icon name="terminal" size={14} />
                    cuwan guide
                  </span>
                  <span className="t">v{RELEASE_VERSION}</span>
                </div>
                <pre className="playbook" tabIndex={0} role="region" aria-label={t.home.approve.terminal}>
                  <span className="pr">$ </span>cuwan guide{'\n'}
                  <span className="c">Cuwan agent playbook</span>
                  {'\n\n'}
                  <span className="item">1. Set CUWAN_AGENT=1: JSON out, no prompts, a missing yes is an error.</span>
                  <span className="item">
                    {"2. cuwan schema lists every command; cuwan doctor checks the folder, the key store and each exchange's clock."}
                  </span>
                  <span className="item">
                    {'3. Secrets come from stdin only: printf \'%s\' "$KEY:$SECRET" | cuwan secret set NAME. Output shows [hidden] and [secret:NAME], never a value.'}
                  </span>
                  <span className="c item">…</span>
                  <span className="item">
                    {"7. cuwan run start NAME --dry-run is always allowed, and so is cuwan run stop NAME of a bot that holds no position: it cancels the bot's orders and marks it stopped. A live start, run stop --flatten, run stop of a bot that holds a position (the position stays open and Cuwan no longer runs the preventive close) and rm need a person's yes: in a window on macOS, typed at the terminal on Linux. An agent gets NEEDS_PERSON with the command and the question to show the person. "}
                    <span className="g">Never answer that question yourself.</span>
                  </span>
                </pre>
              </div>
              <Quiet t={t} command="cuwan guide install --project" label={h.agents.copy} region="skill" />
            </div>
          </div>
        </section>

        <Where t={t} />

        <section className="sec sunken" id="faq" aria-labelledby="faq-h">
          <div className="wrap">
            <div className="risk">
              <span className="disc">
                <Icon name="triangle-alert" size={28} />
              </span>
              <div>
                <h2>{h.strip.title}</h2>
                <p>{h.strip.body}</p>
              </div>
              <Link className="btn btn-secondary" href={`${base}/risk`} prefetch={false}>
                <Icon name="file-text" size={18} />
                {h.risk.cta}
              </Link>
            </div>
            <div className="sec-head sec-body">
              <h2 className="t-h2" id="faq-h">
                {h.faq.title}
              </h2>
              <p className="t-lead">{h.faq.lede}</p>
            </div>
            <div className="faq sec-body">
              {h.faq.items.map((q, i) => (
                <details key={q.title} open={i === 0}>
                  <summary>
                    {q.title}
                    <Icon name="chevron-down" size={20} />
                  </summary>
                  <div className="a">
                    <p>
                      <Inline text={q.body} />
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="sec band close" aria-labelledby="close-h">
          <div className="wrap split">
            <div className="l">
              <span className="mark-big">
                <BrandMark size={44} />
              </span>
              <h2 className="t-h2" id="close-h">
                {h.close.title}
              </h2>
              <p className="t-lead">
                {h.close.lede} {h.open}
              </p>
            </div>
            <div className="r">
              <Quiet t={t} command={INSTALL_COMMAND} region="install" />
              <div className="actions">
                <Link className="btn btn-primary" href={`${base}/download`} prefetch={false}>
                  <Icon name="download" size={18} />
                  {h.release.cta}
                </Link>
                <a className="btn btn-secondary" href={REPO_URL}>
                  <Icon name="github" size={18} />
                  {h.close.source}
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

function Guards({ t }: { t: Dictionary }) {
  const g = t.home.guards
  const rows: Array<[string, string, string, string, string]> = [
    ['Long', '100', '96', '20x', '96.2'],
    ['Long', '100', g.table.none, '20x', '97.7'],
    ['Short', '100', '104', '20x', '103.8'],
    ['Short', '100', g.table.none, '10x', '104.75'],
  ]
  return (
    <section className="sec" id="guards" aria-labelledby="guards-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="t-h2" id="guards-h">
            {g.title}
          </h2>
          <p className="t-lead">{g.lede}</p>
        </div>
        <div className="sec-body guard-grid">
          <div className="card">
            <span className="disc">
              <Icon name="activity" size={24} />
            </span>
            <p className="big">20x</p>
            <h3 className="t-h4">{g.leverage.title}</h3>
            <p className="t-small">
              <Inline text={g.leverage.body} />
            </p>
          </div>
          <div className="card">
            <span className="disc">
              <Icon name="shield" size={24} />
            </span>
            <p className="big">{g.close.big}</p>
            <h3 className="t-h4">{g.close.title}</h3>
            <p className="t-small">{g.close.body}</p>
          </div>
          <div className="card">
            <span className="disc disc-sell">
              <Icon name="arrow-down-right" size={24} />
            </span>
            <p className="big">5%</p>
            <h3 className="t-h4">{g.spot.title}</h3>
            <p className="t-small">
              <Inline text={g.spot.body} />
            </p>
          </div>
          <div className="card tbl-card">
            <div className="tbl-wrap">
              <table className="tbl">
                <caption>{g.table.caption}</caption>
                <thead>
                  <tr>
                    <th scope="col">{g.table.position}</th>
                    <th scope="col">{g.table.entry}</th>
                    <th scope="col">{g.table.venue}</th>
                    <th scope="col">{g.table.leverage}</th>
                    <th scope="col">{g.table.closes}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.join()}>
                      <td>{r[0]}</td>
                      <td>{r[1]}</td>
                      <td>{r[2]}</td>
                      <td>{r[3]}</td>
                      <td className="hit">{t.lang === 'id' ? r[4].replace('.', ',') : r[4]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="tbl-note">
              <Inline text={g.table.note} />
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Where({ t }: { t: Dictionary }) {
  const w = t.home.where
  const available = <ReadyBadge word={t.badge.available} />
  const soon = <SoonBadge t={t} />
  const binance = <img src="/brands/binance.svg" alt="" width={26} height={26} />
  return (
    <section className="sec" id="where" aria-labelledby="where-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="t-h2" id="where-h">
            {w.title}
          </h2>
        </div>
        <div className="sec-body venues">
          <div className="card">
            <h3 className="t-h3">
              <Icon name="chart-candlestick" size={20} />
              {w.exchanges}
            </h3>
            <ul className="vlist">
              <li>
                <span className="logo-chip">{binance}</span>
                <div>
                  <b>{w.spot}</b>
                  <p className="t-small">{w.liveTest}</p>
                </div>
                {available}
              </li>
              <li>
                <span className="logo-chip">{binance}</span>
                <div>
                  <b>{w.futures}</b>
                  <p className="t-small">{w.futuresLine}</p>
                </div>
                {available}
              </li>
              <li>
                <span className="logo-chip">
                  <Icon name="activity" size={22} />
                </span>
                <div>
                  <b>Hyperliquid mainnet</b>
                  <p className="t-small">{w.hyperliquid}</p>
                </div>
                {soon}
              </li>
            </ul>
            <ul className="vsoon" aria-label={t.badge.soon}>
              {['Bybit', 'OKX', 'Kraken', 'Coinbase'].map((name) => (
                <li key={name}>
                  <Icon name="coins" size={16} />
                  <span>{name}</span>
                  {soon}
                </li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h3 className="t-h3">
              <Icon name="laptop" size={20} />
              {w.computers}
            </h3>
            <ul className="vlist">
              <li>
                <span className="logo-chip">
                  <img className="ink-mark" src="/brands/apple.svg" alt="" width={26} height={26} />
                </span>
                <div>
                  <b>{w.mac}</b>
                  <p className="t-small">{w.macLine}</p>
                </div>
                {available}
              </li>
              <li>
                <span className="logo-chip">
                  <img src="/brands/linux.svg" alt="" width={26} height={26} />
                </span>
                <div>
                  <b>Linux</b>
                  <p className="t-small">{w.linuxLine}</p>
                </div>
                {available}
              </li>
              <li>
                <span className="logo-chip">
                  <Icon name="monitor" size={22} />
                </span>
                <div>
                  <b>{t.soon.windows}</b>
                </div>
                {soon}
              </li>
            </ul>
          </div>
        </div>
        <div className="paid">
          {(
            [
              ['layout-dashboard', t.soon.web],
              ['smartphone', t.soon.apps],
              ['cloud', t.soon.hosted],
            ] as const
          ).map(([icon, part]) => (
            // Not built yet: a card with no link, so it leads nowhere that only says Coming soon again.
            <div className="card" key={part.name}>
              <span className="top">
                <span className="disc disc-soon">
                  <Icon name={icon} size={24} />
                </span>
                {soon}
              </span>
              <h3 className="t-h3">{part.name}</h3>
              <p className="t-small">{part.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
