import { type Dictionary, type Locale, type RiskPage } from '@/lib/copy'
import { LEGAL, type LegalBlock, type LegalDocument } from '@/lib/legal'
import { parseInline } from '@/lib/legal-inline.js'
import { Icon } from './Icon'
import { Inline } from './Inline'
import { SiteFooter, SiteHeader } from './SiteChrome'

/** The text of the terms and the privacy notice: [label](href) and **strong**, and `code` as on the risk page. */
function LegalInline({ text, lang }: { text: string; lang: Locale }) {
  return parseInline(text, lang).map((part, i) => {
    if (part.type === 'strong') return <strong key={i}>{part.text}</strong>
    if (part.type === 'link') {
      return (
        <a key={i} href={part.href}>
          {part.text}
        </a>
      )
    }
    return <Inline key={i} text={part.text} />
  })
}

function Block({ block, lang }: { block: LegalBlock; lang: Locale }) {
  if (typeof block === 'string') {
    return (
      <p>
        <LegalInline text={block} lang={lang} />
      </p>
    )
  }
  return (
    <ul>
      {block.ul.map((item) => (
        <li key={item}>
          <LegalInline text={item} lang={lang} />
        </li>
      ))}
    </ul>
  )
}

/** The words of a heading as an anchor: lower case, letters and digits, hyphens between. */
export function slug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** The side list of a long text: one row per section, each a link to its heading. */
function Contents({ head, items }: { head: string; items: Array<[string, string]> }) {
  return (
    <nav className="toc" aria-label={head}>
      <b>{head}</b>
      {items.map(([id, text]) => (
        <a key={id} href={`#${id}`}>
          {text}
        </a>
      ))}
    </nav>
  )
}

/** The terms or the privacy notice: the base text of Efolusi with Cuwan's part in it (src/lib/legal.ts). */
function LegalText({ doc, lang }: { doc: LegalDocument; lang: Locale }) {
  return (
    <>
      <section className="page-hero" aria-labelledby="h1">
        <div className="wrap">
          <h1 className="t-h1" id="h1">
            {doc.title}
          </h1>
          <p className="t-lead">{doc.metaLine}</p>
        </div>
      </section>
      <div className="sec">
        <div className="wrap doc">
          <Contents head={doc.contentsHead} items={doc.sections.map((s) => [s.id, s.head])} />
          <div className="prose legal">
            <div className="intro">
              {doc.intro.map((block, i) => (
                <Block key={i} block={block} lang={lang} />
              ))}
            </div>
            {doc.sections.map((section) => (
              <section key={section.id} aria-labelledby={section.id}>
                <h2 id={section.id}>{section.head}</h2>
                {section.blocks.map((block, i) => (
                  <Block key={i} block={block} lang={lang} />
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

function RiskText({ t, doc }: { t: Dictionary; doc: RiskPage }) {
  const icons = [
    ['triangle-alert', 'disc disc-warn'],
    ['shield', 'disc'],
    ['user', 'disc'],
  ]
  return (
    <>
      <section className="page-hero" aria-labelledby="h1">
        <div className="wrap">
          <h1 className="t-h1" id="h1">
            {doc.title}
          </h1>
          <p className="t-lead">{doc.lede}</p>
          <ul className="risk-sum">
            {t.riskCards.map((card, i) => (
              <li className="card" key={card.title}>
                <span className={icons[i][1]}>
                  <Icon name={icons[i][0]} size={24} />
                </span>
                <b>{card.title}</b>
                <p>{card.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <div className="sec">
        <div className="wrap doc">
          <Contents head={t.toc} items={doc.sections.map((s) => [slug(s.title), s.title])} />
          <div className="prose">
            {doc.sections.map((section) => (
              <section key={section.title} id={slug(section.title)}>
                <h2>{section.title}</h2>
                <p>
                  <Inline text={section.body} />
                </p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

/** A text page: the risk page, the terms or the privacy notice. */
export function LegalPage({ t, kind }: { t: Dictionary; kind: 'privacy' | 'terms' | 'risk' }) {
  return (
    <>
      <SiteHeader t={t} page={`/${kind}`} />
      <main id="main" tabIndex={-1}>
        {kind === 'risk' ? <RiskText t={t} doc={t.riskPage} /> : <LegalText doc={LEGAL[t.lang][kind]} lang={t.lang} />}
      </main>
      <SiteFooter t={t} />
    </>
  )
}
