// @ts-expect-error: the registry of Meridian's icons ships without types; it is a map of name to SVG markup.
import { SVGS } from '@efolusi/meridian/icons/_svg.js'

/**
 * Glyphs Meridian 2.19.0 does not have, drawn on its 24 px grid with its 2 px stroke.
 * A Meridian gap: when Meridian adds one, its glyph replaces the one here.
 */
const EXTRA: Record<string, string> = {
  'arrow-down': '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  'arrow-up': '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  'git-commit': '<circle cx="12" cy="12" r="3"/><line x1="3" x2="9" y1="12" y2="12"/><line x1="15" x2="21" y1="12" y2="12"/>',
}

/** The inner markup of a glyph: Meridian's, or one of EXTRA. A name that is neither fails the prerender. */
export function glyph(name: string): string {
  if (EXTRA[name]) return EXTRA[name]
  const svg = (SVGS as Record<string, string>)[name]
  if (!svg) throw new Error(`no icon "${name}" in Meridian or in Icon.tsx`)
  return svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s*\n\s*/g, '')
}

/** A glyph in the colour of the text around it, hidden from a screen reader: the words beside it say what it means. */
export function Icon({ name, size = 20, className = 'i' }: { name: string; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: glyph(name) }}
    />
  )
}

/** The names Meridian has, so a test can see which of EXTRA it has gained. */
export const MERIDIAN_ICONS: string[] = Object.keys(SVGS as Record<string, string>)
export const EXTRA_ICONS: string[] = Object.keys(EXTRA)
