import { COMPARE, PROJECTS, ROWS } from './compare'
import { copy, PATHS, type Locale } from './copy'
import { LEGAL } from './legal'
import { landingMetadata, pageMetadata, PAGE_KINDS } from './metadata'

/**
 * /llms-full.txt: the full text of every page in both languages, as Markdown. Built from the same data the pages
 * render (the dictionaries of copy.ts, the compare table and the legal documents), so it cannot drift from them.
 * Words only a screen reader hears or a button shows (labels, regions, copy states, the picture's text) stay out.
 */
const ORIGIN = 'https://cuwan.efolusi.com'

type Kind = '' | (typeof PAGE_KINDS)[number]

/** Keys whose words are no page text: names for screen readers, button states, the words of the pictures. */
const SKIP = new Set(['label', 'region', 'regions', 'copy', 'ladder', 'window', 'terminal', 'lang', 'cta'])
const HEADS = ['title', 'head', 'name', 'lead']

/**
 * The words of links and buttons, the bar and comments of a terminal and the line beside each command, by page and
 * path: the page shows them as controls or beside a command that the Markdown does not carry.
 */
const CONTROLS: Partial<Record<Kind, string[]>> = {
  '': ['release.docs', 'close.source', 'risk.cta'],
  download: ['files.open'],
  docs: ['first.bar', 'first.notes', 'more.notes', 'commands.about'],
  pricing: ['licence.cta'],
  compare: ['source'],
}

/** A copy of page data without the values at the given dotted paths. */
export function without<T>(value: T, paths: string[] = []): T {
  const copy = structuredClone(value) as Record<string, unknown>
  for (const path of paths) {
    const keys = path.split('.')
    const last = keys.pop() as string
    const parent = keys.reduce<Record<string, unknown> | undefined>((o, k) => o?.[k] as Record<string, unknown> | undefined, copy)
    if (parent) delete parent[last]
  }
  return copy as T
}

/** The Markdown of a block of page data: a title (or head or name) becomes a heading, strings become paragraphs. */
export function toMarkdown(value: unknown, depth = 2): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) {
    if (value.every((v) => typeof v === 'string')) return [value.map((v) => `- ${v}`).join('\n')]
    return value.flatMap((v) => toMarkdown(v, depth))
  }
  if (!value || typeof value !== 'object') return []
  const entries = Object.entries(value as Record<string, unknown>).filter(([k]) => !SKIP.has(k))
  if ('ul' in value) return toMarkdown((value as { ul: unknown }).ul, depth)
  const head = entries.find(([k, v]) => HEADS.includes(k) && typeof v === 'string')
  const rest = entries.filter((e) => e !== head)
  const out = head ? [`${'#'.repeat(Math.min(depth, 6))} ${head[1] as string}`] : []
  return [...out, ...rest.flatMap(([, v]) => toMarkdown(v, head ? depth + 1 : depth))]
}

function compareTable(lang: Locale): string {
  const c = COMPARE[lang]
  const rows = ROWS.map((r) => `| ${[r.label[lang], ...r.cells.map((cell) => cell.text[lang] + (cell.soon ? ` (${cell.soon[lang]})` : ''))].join(' | ')} |`)
  return [`### ${c.caption}`, c.from, [`| | ${PROJECTS.join(' | ')} |`, `|${' --- |'.repeat(PROJECTS.length + 1)}`, ...rows].join('\n'), c.note].join('\n\n')
}

function body(lang: Locale, kind: Kind): string[] {
  const t = copy[lang]
  switch (kind) {
    case '': return toMarkdown(without(t.home, CONTROLS['']), 1)
    case 'download': return toMarkdown(without(t.download, CONTROLS.download), 1)
    case 'docs': return toMarkdown(without(t.docs, CONTROLS.docs), 1)
    case 'pricing': return [...toMarkdown(without(t.pricing, CONTROLS.pricing), 1), ...toMarkdown(t.soon, 2)]
    case 'compare': {
      // caption, from and note stand with the table, under it.
      const c = without(COMPARE[lang], ['caption', 'from', 'note', ...(CONTROLS.compare ?? [])])
      return [...toMarkdown(c, 1), compareTable(lang)]
    }
    case 'risk': return [...toMarkdown(t.riskPage, 1), ...toMarkdown(t.riskCards, 2)]
    case 'privacy':
    case 'terms': {
      const d = LEGAL[lang][kind]
      return [`# ${d.title}`, d.metaLine, ...toMarkdown(d.intro), ...toMarkdown(d.sections, 2)]
    }
  }
}

/** The title a page carries in the browser, as /llms.txt names it. */
export function pageTitle(lang: Locale, kind: Kind): string {
  return kind === '' ? copy[lang].meta.title : `${pageMetadata(lang, kind).title as string} | Cuwan`
}

function page(lang: Locale, kind: Kind): string {
  const meta = kind === '' ? landingMetadata(lang) : pageMetadata(lang, kind)
  const head = [`# ${pageTitle(lang, kind)}`, `URL: ${ORIGIN}${PATHS[lang]}${kind ? `/${kind}` : ''}`, `> ${meta.description as string}`]
  // The page's own h1 comes one level down, under the address.
  return [...head, ...body(lang, kind).map((b) => (b.startsWith('#') ? `#${b}` : b))].join('\n\n')
}

export function llmsFullTxt(): string {
  const kinds: Kind[] = ['', ...PAGE_KINDS]
  return (['en', 'id'] as const).flatMap((lang) => kinds.map((kind) => page(lang, kind))).join('\n\n---\n\n') + '\n'
}
