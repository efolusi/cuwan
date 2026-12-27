import Link from 'next/link'
import { ALT, scene } from '@/art/scenes.js'
import { CONTACT_EMAIL, PATHS, RELEASE_URL, REPO_URL, type Dictionary, type PagePath } from '@/lib/copy'
import { BrandMark } from './BrandMark'
import { CopyButton } from './client/CopyButton'
import { MenuToggle } from './client/MenuToggle'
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

function NavLinks({ t, page }: { t: Dictionary; page: PagePath }) {
  const base = PATHS[t.lang]
  return navItems(t).map(([path, word]) => (
    <Link key={path} href={`${base}${path}`} prefetch={false} aria-current={path === page ? 'page' : undefined}>
      {word}
    </Link>
  ))
}

/** The four tools of the header, in order: the other language, the theme switch, GitHub and Download. */
function Tools({ t, page, place }: { t: Dictionary; page: PagePath; place: 'bar' | 'menu' }) {
  const other = `${PATHS[t.switchLang.lang]}${page}`
  const tools = (
    <>
      {/* The two languages are two root layouts, so a plain anchor: the click is a full page load. */}
      <a className="lang" href={other} hrefLang={t.switchLang.lang} lang={t.switchLang.lang} aria-label={t.switchLang.name} title={t.switchLang.label} data-tip={t.switchLang.label}>
        <Icon name="globe" size={20} />
        <span className="w">{t.switchLang.short}</span>
      </a>
      {/* Both icons and both names are in the markup; globals.css shows the pair of the theme <html> has before the
          first paint (data-theme, or the device's theme with no script), so the first frame is right. public/theme.js
          only switches data-theme. data-name is the tooltip, on hover and on keyboard focus. */}
      <button type="button" className="icon-btn theme-btn" data-theme-toggle>
        <span className="to-dark" data-name={t.nav.theme.toDark}>
          <Icon name="moon" size={20} className="i i-moon" />
          <span className="sr">{t.nav.theme.toDark}</span>
        </span>
        <span className="to-light" data-name={t.nav.theme.toLight}>
          <Icon name="sun" size={20} className="i i-sun" />
          <span className="sr">{t.nav.theme.toLight}</span>
        </span>
      </button>
      {/* The icon alone, in the theme switch's box. title shows its name on hover; data-tip on keyboard focus. */}
      <a className="icon-btn gh" href={REPO_URL} aria-label={t.nav.github} title={t.nav.github} data-tip={t.nav.github}>
        <Icon name="github" size={20} />
      </a>
    </>
  )
  const download = (
    <Link className="btn btn-primary dl" href={`${PATHS[t.lang]}/download`} prefetch={false} aria-current={page === '/download' ? 'page' : undefined}>
      <Icon name="download" size={20} />
      {t.nav.download}
    </Link>
  )
  if (place === 'menu') {
    return (
      <>
        <div className="mnav-dl">{download}</div>
        <div className="mnav-tools">{tools}</div>
      </>
    )
  }
  return (
    <div className="head-actions">
      {tools}
      {download}
    </div>
  )
}

/**
 * The header of every page: the brand, the four links of the main navigation (Product, Pricing, Compare, Docs; no
 * Download link), and the four tools: the other language (which keeps the page: /en/risk goes to /id/risk), the theme switch,
 * GitHub and the one Download button. Below 873 px (the open bar with four links needs 873 px in Indonesian and 825 px in
 * English, measured 2026-12-27; never below 860) the bar keeps the brand and the menu button; the menu holds the
 * links, then Download full width, then language, theme and GitHub in one row.
 */
export function SiteHeader({ t, page }: { t: Dictionary; page: PagePath }) {
  const base = PATHS[t.lang]
  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link className="logo" href={base} prefetch={false} aria-label={t.nav.home} title={t.nav.home}>
          <BrandMark size={32} boxed />
          {t.brand}
        </Link>
        <nav className="nav-links" aria-label={t.nav.label}>
          <NavLinks t={t} page={page} />
        </nav>
        <Tools t={t} page={page} place="bar" />
        <MenuToggle controls="mnav" open={t.nav.menu.open} close={t.nav.menu.close} closedIcon={<Icon name="menu" size={20} />} openIcon={<Icon name="x" size={20} />} />
      </div>
      <div className="mnav" id="mnav" hidden>
        <div className="wrap">
          <nav aria-label={t.nav.label}>
            <NavLinks t={t} page={page} />
          </nav>
          <Tools t={t} page={page} place="menu" />
        </div>
      </div>
    </header>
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
            <a href={RELEASE_URL}>{f.notes}</a>
          </nav>
          <nav className="foot-col" aria-label={f.docs}>
            <b>{f.docs}</b>
            <Link href={`${base}/docs`} prefetch={false}>
              {t.docs.title}
            </Link>
            <a href={`${REPO_URL}/blob/main/skills/cuwan/SKILL.md`}>{f.agents}</a>
            <a href={`${REPO_URL}/blob/main/SECURITY.md`}>{f.security}</a>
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
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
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
