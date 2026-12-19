import { BUILD_COMMANDS, PATHS, REPO_URL, type Dictionary } from '@/lib/copy'
import { Inline, Words } from './Inline'
import { SiteFooter, SiteHeader } from './SiteChrome'

/**
 * One or more command lines, each exactly as typed, breaking only at spaces. Each line is its own
 * block with a `$` prompt (the hero board's form) and a hanging indent, so a wrapped line reads as
 * the rest of the command above it and not as a new command. The key is the index: two equal lines
 * may sit in one box.
 */
export function Commands({ lines, label }: { lines: readonly string[]; label: string }) {
  return (
    <div className="cw-cmd" role="group" aria-label={label}>
      <pre className="cw-code">
        <code>
          {lines.map((line, i) => (
            <span key={i} className="cw-line">
              <span className="cw-prompt" aria-hidden="true">
                ${' '}
              </span>
              <Words line={line} />
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}

export function LandingPage({ t }: { t: Dictionary }) {
  const riskHref = `${PATHS[t.lang]}/risk`
  return (
    <>
      <SiteHeader t={t} />
      <main id="main" tabIndex={-1}>
        <section className="cw-wrap cw-hero" aria-labelledby="cw-hero-title">
          <div>
            <p className="cw-eyebrow">{t.hero.eyebrow}</p>
            <h1 id="cw-hero-title" className="cw-hero-title">
              {t.hero.titleBefore}
              <em className="cw-accent">{t.hero.titleAccent}</em>
              {t.hero.titleAfter}
            </h1>
            <p className="cw-lede">{t.hero.lede}</p>
            <div className="cw-actions">
              <a className="cw-btn cw-btn--primary" href="#install">
                {t.hero.cta}
              </a>
              <a className="cw-btn cw-btn--ghost" href={REPO_URL}>
                {t.hero.secondary}
              </a>
            </div>
            <p className="cw-proof">{t.hero.proof}</p>
          </div>
          <aside className="cw-board" aria-label={t.hero.board.label}>
            <div className="cw-board-label">{t.hero.board.label}</div>
            <pre className="cw-code cw-code--board">
              <code>
                <span className="cw-prompt" aria-hidden="true">
                  ${' '}
                </span>
                <Words line={t.hero.board.command} />
                {'\n'}
                <Words line={t.hero.board.output} />
              </code>
            </pre>
            <p className="cw-board-note">{t.hero.board.note}</p>
          </aside>
        </section>

        <section className="cw-facts" aria-label={t.factsLabel}>
          <div className="cw-wrap cw-facts-grid">
            {t.facts.map((fact) => (
              <div key={fact.k} className="cw-fact">
                <div className="cw-fact-k">{fact.k}</div>
                <div className="cw-fact-v">{fact.v}</div>
              </div>
            ))}
          </div>
        </section>

        <section id="features" className="cw-section">
          <div className="cw-wrap">
            <div className="cw-section-head">
              <p className="cw-eyebrow">{t.what.eyebrow}</p>
              <h2 className="cw-h2">{t.what.title}</h2>
            </div>
            <ol className="cw-do-list">
              {t.what.items.map((item) => (
                <li key={item.title} className="cw-do">
                  <div>
                    <h3 className="cw-h3">{item.title}</h3>
                    <p className="cw-card-body">
                      <Inline text={item.body} />
                    </p>
                  </div>
                  <Commands lines={item.commands} label={item.title} />
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="install" className="cw-section">
          <div className="cw-wrap cw-install">
            <div className="cw-section-head">
              <p className="cw-eyebrow">{t.install.eyebrow}</p>
              <h2 className="cw-h2">{t.install.title}</h2>
              <p className="cw-card-body">
                <Inline text={t.install.lede} />
              </p>
            </div>
            <div>
              <Commands lines={BUILD_COMMANDS} label={t.install.title} />
              <p className="cw-card-body cw-install-after">
                <Inline text={t.install.after} />
              </p>
              <p className="cw-card-body">
                <Inline text={t.install.agents} />
              </p>
            </div>
          </div>
        </section>

        <section id="risk" className="cw-section cw-risk">
          <div className="cw-wrap">
            <div className="cw-section-head">
              <p className="cw-eyebrow">{t.risk.eyebrow}</p>
              <h2 className="cw-h2">{t.risk.title}</h2>
              <p className="cw-lede">{t.risk.body}</p>
            </div>
            <div className="cw-actions">
              <a className="cw-btn cw-btn--primary" href={riskHref}>
                {t.risk.cta}
              </a>
            </div>
          </div>
        </section>

        <section className="cw-closing">
          <div className="cw-wrap">
            <h2 className="cw-h2">{t.closing.title}</h2>
            <p className="cw-lede">{t.closing.lede}</p>
            <div className="cw-actions">
              <a className="cw-btn cw-btn--ghost" href={REPO_URL}>
                {t.closing.cta}
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter t={t} />
    </>
  )
}
