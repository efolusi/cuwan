import Link from 'next/link'
import { PATHS, REPO_URL, type Dictionary } from '@/lib/copy'
import { SiteFooter, SiteHeader } from './SiteChrome'

/*
 * A grid as Cuwan will run it: nine price levels, sell orders on the levels above the price and buy
 * orders on the levels below, and the price that has moved through them. Sells are hollow and buys are
 * filled, and each group carries its word, so colour is never the only cue. The numbers are positions in
 * the drawing, not prices.
 */
const LEFT = 44
const RIGHT = 300
const LEVELS = [36, 76, 116, 156, 204, 244, 284, 324, 364]
const PRICE_Y = 180
const PRICE_PATH = 'M44 132 L72 98 L100 150 L128 120 L156 208 L184 166 L212 236 L240 188 L270 222 L300 180'

function GridLadder({ t }: { t: Dictionary['home']['ladder'] }) {
  return (
    <svg className="cw-ladder" viewBox="0 0 360 400" role="img" aria-label={t.label}>
      {LEVELS.map((y) => (
        <g key={y} className={y < PRICE_Y ? 'cw-lv cw-lv--sell' : 'cw-lv cw-lv--buy'}>
          <line x1={LEFT} x2={RIGHT} y1={y} y2={y} />
          <rect x={RIGHT - 6} y={y - 6} width="12" height="12" rx="2" />
        </g>
      ))}
      <line className="cw-price-line" x1={LEFT} x2={RIGHT} y1={PRICE_Y} y2={PRICE_Y} />
      <path className="cw-price-path" d={PRICE_PATH} pathLength={1} />
      <circle className="cw-price-dot" cx={RIGHT} cy={PRICE_Y} r="5" />
      <text className="cw-ladder-word" x={RIGHT + 16} y={100}>
        {t.sell}
      </text>
      <text className="cw-ladder-word cw-ladder-word--price" x={RIGHT + 16} y={PRICE_Y + 5}>
        {t.price}
      </text>
      <text className="cw-ladder-word" x={RIGHT + 16} y={292}>
        {t.buy}
      </text>
    </svg>
  )
}

/**
 * The one screen of a product with no release: what Cuwan will be, under a line that says it is not
 * available yet, one way to hear when it ships, and what trading can cost.
 */
export function LandingPage({ t }: { t: Dictionary }) {
  const h = t.home
  return (
    <>
      <SiteHeader t={t} />
      <main id="main" tabIndex={-1} className="cw-wrap cw-home">
        <div className="cw-pitch">
          <p className="cw-status">{h.status}</p>
          <h1 className="cw-title">{h.title}</h1>
          <p className="cw-lede">{h.lede}</p>
          <div className="cw-actions">
            <a className="cw-btn cw-btn--primary" href={REPO_URL}>
              {h.watch.cta}
            </a>
          </div>
          <p className="cw-risk">{h.risk.body}</p>
          <Link className="cw-risk-link" href={`${PATHS[t.lang]}/risk`} prefetch={false}>
            {h.risk.cta}
          </Link>
          <p className="cw-small">{h.watch.how}</p>
          <p className="cw-small cw-plan">
            {h.later} {h.open}
          </p>
        </div>
        <GridLadder t={h.ladder} />
      </main>
      <SiteFooter t={t} />
    </>
  )
}
