import Link from 'next/link'
import { PATHS, type Dictionary, type Locale, type RiskPage } from '@/lib/copy'
import { LEGAL, type LegalBlock, type LegalDocument } from '@/lib/legal'
import { parseInline } from '@/lib/legal-inline.js'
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

/** The terms or the privacy notice: the base text of Efolusi with Cuwan's part in it (src/lib/legal.ts). */
function LegalText({ doc, lang }: { doc: LegalDocument; lang: Locale }) {
  return (
    <>
      <h1>{doc.title}</h1>
      <p>{doc.metaLine}</p>
      {doc.intro.map((block, i) => (
        <Block key={i} block={block} lang={lang} />
      ))}
      <nav className="cw-toc" aria-label={doc.contentsHead}>
        <p>{doc.contentsHead}</p>
        <ol>
          {doc.sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`}>{section.head}</a>
            </li>
          ))}
        </ol>
      </nav>
      {doc.sections.map((section) => (
        <section key={section.id} aria-labelledby={section.id}>
          <h2 id={section.id}>{section.head}</h2>
          {section.blocks.map((block, i) => (
            <Block key={i} block={block} lang={lang} />
          ))}
        </section>
      ))}
    </>
  )
}

function RiskText({ doc }: { doc: RiskPage }) {
  return (
    <>
      <h1>{doc.title}</h1>
      <p className="cw-lede">{doc.lede}</p>
      {doc.sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          <p>
            <Inline text={section.body} />
          </p>
        </section>
      ))}
    </>
  )
}

/** A text page: the risk page, the terms or the privacy notice. */
export function LegalPage({ t, kind }: { t: Dictionary; kind: 'privacy' | 'terms' | 'risk' }) {
  return (
    <>
      <SiteHeader t={t} page={`/${kind}`} />
      <main id="main" tabIndex={-1} className="cw-wrap cw-legal">
        <p className="cw-crumb">
          <Link href={PATHS[t.lang]} prefetch={false}>
            {t.brand}
          </Link>
        </p>
        {kind === 'risk' ? <RiskText doc={t.riskPage} /> : <LegalText doc={LEGAL[t.lang][kind]} lang={t.lang} />}
      </main>
      <SiteFooter t={t} />
    </>
  )
}
