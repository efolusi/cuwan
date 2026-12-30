import '@efolusi/meridian/marketing/SiteHeader.css'
import '@efolusi/meridian/site-header-folds/872.css'
import { SiteHeader as MeridianSiteHeader } from '@efolusi/meridian/marketing/SiteHeader.js'
import Link from 'next/link'
import { ALT, scene } from '@/art/scenes.js'
import { CONTACT_EMAIL, ISSUE_URL, PATHS, RELEASE_URL, REPO_URL, type Dictionary, type PagePath } from '@/lib/copy'
import { BrandMark } from './BrandMark'
import { CopyButton } from './client/CopyButton'
import { SiteLink } from './client/SiteLink'
import { Icon } from './Icon'
import { Inline, Words } from './Inline'

export type { PagePath }

/** The pages of the main navigation, in order, with the word of each. */
function navItems(t: Dictionary): Array<[PagePath, string]> {
  return [
    ['', t.nav.product],
    ['/pricing', t.nav.pricing],
    ['/compare', t.nav.compare],
    ['/docs', t.nav.docs],
  ]
}

/**
 * The header of every page: Meridian's SiteHeader. The brand, the four links of the main navigation (Product, Pricing,
 * Compare, Docs; no Download link) and the header tools as data: the other language (which keeps the page: /en/risk
 * goes to /id/risk), the theme button, GitHub and the one Download button. At 872 px and below (the open bar with
 * four links needs 873 px in Indonesian and 825 px in English, measured 2026-12-27) the bar keeps the brand and the
 * menu button; the menu holds the links, then Download full width, then language, theme and GitHub in one row.
 * Meridian draws the skip link and the one focus ring.
 */
export function SiteHeader({ t, page }: { t: Dictionary; page: PagePath }) {
  const base = PATHS[t.lang]
  const other = t.switchLang.lang
  return (
    <MeridianSiteHeader
      className="site-header"
      brand={
        // .logo: the wordmark's own face and size, the same as in the footer
        <span className="logo">
          <BrandMark size={32} boxed />
          {t.brand}
        </span>
      }
      brandHref={base}
      brandLabel={t.nav.home}
      links={navItems(t).map(([path, word]) => ({ label: word, href: `${base}${path}`, current: path === page }))}
      tools={{
        // The two languages are two root layouts, so Meridian's plain anchor fits: the click is a full page load.
        language: { code: other, href: `${PATHS[other]}${page}`, name: t.switchLang.label },
        github: REPO_URL,
        primary: { label: t.nav.download, href: `${base}/download` },
      }}
      fold={872}
      linkComponent={SiteLink}
      lang={t.lang}
      labels={{ menu: t.nav.menu.open, close: t.nav.menu.close, skip: t.skip, nav: t.nav.label, panel: t.nav.label }}
    />
  )
}

export function SiteFooter({ t }: { t: Dictionary }) {
  const base = PATHS[t.lang]
  const f = t.footer
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-top">
          <div className="foot-brand">
            <Link className="logo" href={base} prefetch={false}>
              <BrandMark size={30} />
              {t.brand}
            </Link>
            <p className="t-small">{f.tagline}</p>
          </div>
          <nav className="foot-col" aria-label={f.product}>
            <b>{f.product}</b>
            <Link href={base} prefetch={false}>
              {f.overview}
            </Link>
            <Link href={`${base}/pricing`} prefetch={false}>
              {t.nav.pricing}
            </Link>
            <Link href={`${base}/compare`} prefetch={false}>
              {t.nav.compare}
            </Link>
            <Link href={`${base}/download`} prefetch={false}>
              {t.nav.download}
            </Link>
            <a href={RELEASE_URL}>
              {f.notes}
              <InEnglish t={t} />
            </a>
          </nav>
          <nav className="foot-col" aria-label={f.docs}>
            <b>{f.docs}</b>
            <Link href={`${base}/docs`} prefetch={false}>
              {t.docs.title}
            </Link>
            <a href={`${REPO_URL}/blob/main/skills/cuwan/SKILL.md`}>
              {f.agents}
              <InEnglish t={t} />
            </a>
            <a href={`${REPO_URL}/blob/main/SECURITY.md`}>
              {f.security}
              <InEnglish t={t} />
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`}>
              {t.help.mail}: {CONTACT_EMAIL}
            </a>
            <a href={ISSUE_URL}>
              {t.help.issue}
              <InEnglish t={t} />
            </a>
          </nav>
          <nav className="foot-col" aria-label={f.trust}>
            <b>{f.trust}</b>
            <Link href={`${base}/risk`} prefetch={false}>
              {t.riskPage.title}
            </Link>
            <Link href={`${base}/terms`} prefetch={false}>
              {t.nav.terms}
            </Link>
            <Link href={`${base}/privacy`} prefetch={false}>
              {t.nav.privacy}
            </Link>
          </nav>
          <nav className="foot-col" aria-label="Efolusi">
            <b>Efolusi</b>
            <a href="https://efolusi.com">efolusi.com</a>
            <a href="https://komando.efolusi.com">Komando</a>
          </nav>
        </div>
        <div className="foot-bottom">
          <p className="t-small">{f.note}</p>
          <a className="btn btn-m btn-secondary" href={REPO_URL}>
            <Icon name="star" size={16} />
            {f.star}
          </a>
        </div>
      </div>
    </footer>
  )
}

/** One command in a dark box, with its copy button. The line scrolls sideways inside the box, never the page. */
export function Quiet({ t, command, label, region }: { t: Dictionary; command: string; label?: string; region: keyof Dictionary['home']['install']['regions'] }) {
  return (
    <div className="quiet">
      <span className="p" aria-hidden="true">
        $
      </span>
      {/* The command shows whole at every width: it wraps at a space or after a slash of an address, never inside
          a flag, and the box grows. Nothing scrolls, so it takes no keyboard stop; the button copies it as typed. */}
      <code role="region" aria-label={t.home.install.regions[region]}>
        <Words line={command} />
      </code>
      <CopyButton
        text={command}
        t={t.home.install.copy}
        label={label ?? t.home.install.copy.label}
        idle={<Icon name="copy" size={16} className="i idle" />}
        done={<Icon name="check" size={16} className="i done" />}
      />
    </div>
  )
}

/** After a link on an Indonesian page that leads to a page in English: says so. Nothing on an English page. */
export function InEnglish({ t }: { t: Dictionary }) {
  return t.inEnglish ? <span className="in-en"> ({t.inEnglish})</span> : null
}

export function SoonBadge({ t }: { t: Dictionary }) {
  return (
    <span className="badge badge-soon">
      <Icon name="clock" size={12} />
      {t.badge.soon}
    </span>
  )
}

export function ReadyBadge({ word }: { word: string }) {
  return (
    <span className="badge badge-ready">
      <Icon name="circle-check" size={12} />
      {word}
    </span>
  )
}

/** A line that names where a fact comes from in the released command line. */
export function SourceLine({ text }: { text: string }) {
  return (
    <p className="release-mark">
      <Icon name="git-commit" size={14} />
      <span>
        <Inline text={text} />
      </span>
    </p>
  )
}

type SceneName = keyof typeof ALT

/**
 * A picture of src/art/scenes.js, drawn while the page is prerendered: the desktop drawing, and the phone drawing
 * with larger labels, which the stylesheet swaps at 600 px. The phone drawing is the same picture, so a screen
 * reader hears only the first.
 */
export function Art({ name, lang, className = 'pic' }: { name: SceneName; lang: Dictionary['lang']; className?: string }) {
  const desk = scene(name, { v: 'd', lang, alt: ALT[name][lang] }).svg
  const phone = scene(name, { v: 'p', lang, alt: ALT[name][lang] }).svg.replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"')
  return (
    <div className={className}>
      <div className="d" dangerouslySetInnerHTML={{ __html: desk }} />
      <div className="p" dangerouslySetInnerHTML={{ __html: phone }} />
    </div>
  )
}
