import Link from 'next/link'
import { COMPARE, PROJECTS, ROWS, SOURCES, type Cell } from '@/lib/compare'
import { PATHS, type Dictionary } from '@/lib/copy'
import { Icon } from './Icon'
import { PageHero } from './InnerPages'
import { Inline } from './Inline'
import { SiteFooter, SiteHeader, SoonBadge } from './SiteChrome'

/** The links of one cell: "Source", or "Source 1", "Source 2" when it names more than one. Each name says what it backs. */
function Sources({ ids, word, about }: { ids: string[]; word: string; about: string }) {
  return (
    <span className="vs-src">
      {ids.map((id, i) => {
        const text = ids.length > 1 ? `${word} ${i + 1}` : word
        return (
          <a key={id} href={SOURCES[id]} aria-label={`${text}: ${about}`}>
            {text}
          </a>
        )
      })}
    </span>
  )
}

function CellBody({ t, cell, about }: { t: Dictionary; cell: Cell; about: string }) {
  const c = COMPARE[t.lang]
  if (cell.src.length === 0) return <>{cell.text[t.lang]}</>
  const text = cell.text[t.lang]
  return (
    <>
      {text ? (
        <span className="vs-text">
          <Inline text={text} />
        </span>
      ) : null}
      {cell.soon ? (
        <span className={text ? 'vs-soon vs-after' : 'vs-soon'}>
          {cell.soon[t.lang] ? <span>{cell.soon[t.lang]}</span> : null}
          <SoonBadge t={t} />
        </span>
      ) : null}
      <Sources ids={cell.src} word={c.source} about={about} />
    </>
  )
}

/** The table of the six projects: one column each, Cuwan first, one row per question, every claim with its source. */
function CompareTable({ t }: { t: Dictionary }) {
  const c = COMPARE[t.lang]
  return (
    <div className="vs-card">
      <h2 className="t-h3 vs-title" id="vs-h">
        {c.caption}
      </h2>
      <p className="t-small vs-from">{c.from}</p>
      {/* The form of Zoyya's compare page: the title outside, the table in a bordered box that scrolls sideways and
          takes a keyboard stop. The row headings stay fixed at the left, and the columns have fixed widths, so at
          390 px part of the next column shows at rest. */}
      <div className="vs-scroll" role="region" aria-labelledby="vs-h" tabIndex={0}>
        <table className="vs-table">
          <caption className="sr">{c.caption}</caption>
          <thead>
            <tr>
              <td className="vs-corner" />
              {PROJECTS.map((p) => (
                <th scope="col" key={p}>
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label.en}>
                <th scope="row">{row.label[t.lang]}</th>
                {row.cells.map((cell, i) => (
                  <td key={PROJECTS[i]} data-stated={cell.src.length > 0 ? 'yes' : 'no'}>
                    <CellBody t={t} cell={cell} about={`${PROJECTS[i]}, ${row.label[t.lang]}`} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Right under the box, as on Kongkow's home table: shown while the table is wider than its box, hidden by
          globals.css once all six columns fit. */}
      <p className="t-small vs-hint">
        <Icon name="arrow-right" size={16} />
        {c.scroll}
      </p>
      <p className="t-small vs-note">{c.note}</p>
    </div>
  )
}

export function ComparePage({ t }: { t: Dictionary }) {
  const c = COMPARE[t.lang]
  const base = PATHS[t.lang]
  return (
    <>
      <SiteHeader t={t} page="/compare" />
      <main id="main" tabIndex={-1}>
        <PageHero t={t} title={c.title} lede={c.lede} art="compare" />
        <section className="sec vs" aria-labelledby="vs-h">
          <div className="wrap">
            <div className="risk vs-risk">
              <span className="disc">
                <Icon name="triangle-alert" size={28} />
              </span>
              <p>{c.risk}</p>
              <Link className="btn btn-secondary" href={`${base}/risk`} prefetch={false}>
                <Icon name="file-text" size={18} />
                {t.home.risk.cta}
              </Link>
            </div>
            <div className="sec-body">
              <CompareTable t={t} />
            </div>
          </div>
        </section>
        <section className="sec sunken" aria-labelledby="other-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="t-h2" id="other-h">
                {c.other.title}
              </h2>
            </div>
            <ul className="vs-picks sec-body">
              {c.other.items.map((item) => (
                <li key={item.lead}>
                  <Icon name="arrow-right" size={20} />
                  <p>
                    <b>{item.lead}</b> {item.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="sec" aria-labelledby="fits-h">
          <div className="wrap split">
            <div className="l">
              <h2 className="t-h2" id="fits-h">
                {c.fits.title}
              </h2>
            </div>
            <div className="r">
              <p className="t-lead">{c.fits.body}</p>
              <div className="actions">
                <Link className="btn btn-primary" href={`${base}/download`} prefetch={false}>
                  <Icon name="download" size={18} />
                  {t.home.release.cta}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter t={t} />
    </>
  )
}
