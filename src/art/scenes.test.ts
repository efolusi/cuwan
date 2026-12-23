import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/lib/copy'
import { ALT, LABEL_PHONE, SCENES, scene } from './scenes.js'

/*
 * The pictures are drawn by src/art/scenes.js while the pages are prerendered. These tests hold the rules of an
 * isometric link (the comment at the top of that file) on every picture, in both languages and both sizes, and
 * the size of a label on a phone. They help; the eye at 2x decides.
 */
const ALL = SCENES.flatMap((name) => (['d', 'p'] as const).flatMap((v) => LOCALES.map((lang) => ({ name, v, lang }))))
const draw = ({ name, v, lang }: { name: string; v: 'd' | 'p'; lang: 'en' | 'id' }) =>
  scene(name, { v, lang, alt: ALT[name as keyof typeof ALT][lang] })

/** Every straight run of a path's d attribute, as [x1, y1, x2, y2]. */
function segments(d: string): number[][] {
  const out: number[][] = []
  let start: number[] | null = null
  let last: number[] | null = null
  for (const [, cmd, nums] of d.matchAll(/([MLZ])([^MLZ]*)/g)) {
    if (cmd === 'Z') {
      if (last && start) out.push([...last, ...start])
      last = start
      continue
    }
    const p = nums.trim().split(/[\s,]+/).map(Number)
    if (cmd === 'M') start = last = p
    else {
      out.push([...(last as number[]), ...p])
      last = p
    }
  }
  return out
}

describe.each(ALL)('the picture $name ($v, $lang)', (key) => {
  const { svg, faults } = draw(key)

  it('keeps every link and label rule: the generator finds no fault', () => {
    expect(faults).toEqual([])
  })

  it('draws every edge and link along a ground axis (30 degrees) or upright (90 degrees)', () => {
    // A face or a mark may lean as its part does; an edge, a link or a leader that runs off the axes is a drawing fault.
    const paths = [...svg.matchAll(/<path class="(edge[^"]*|iso-link[^"]*|iso-link-bed|iso-mast)" d="([^"]+)"/g)]
    expect(paths.length).toBeGreaterThan(0)
    for (const [, cls, d] of paths) {
      for (const [x1, y1, x2, y2] of segments(d)) {
        if (Math.hypot(x2 - x1, y2 - y1) < 2) continue
        const deg = (Math.atan2(Math.abs(y2 - y1), Math.abs(x2 - x1)) * 180) / Math.PI
        expect(Math.abs(deg - 30) < 1.5 || Math.abs(deg - 90) < 1.5, `${cls} ${x1},${y1} to ${x2},${y2}: ${deg.toFixed(1)} degrees`).toBe(true)
      }
    }
  })

  it('paints every link before every part, so each part hides it', () => {
    const firstPart = svg.indexOf('<g class="part')
    const lastLink = svg.lastIndexOf('class="iso-link')
    if (lastLink >= 0) expect(lastLink).toBeLessThan(firstPart)
  })

  it('names the picture for a screen reader in its own language', () => {
    expect(svg).toMatch(new RegExp(`role="img" aria-label="${ALT[key.name as keyof typeof ALT][key.lang].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`))
  })
})

describe('a label on a phone', () => {
  // At 390 px the picture is drawn in a column of 390 - 2 x 16 (page) - 2 x 12 (its stage) = 334 px.
  const column = 390 - 2 * 16 - 2 * 12

  it.each(ALL.filter((k) => k.v === 'p'))('$name ($lang) draws its labels at 11 px or more', (key) => {
    const { viewWidth } = draw(key)
    expect((LABEL_PHONE * column) / viewWidth).toBeGreaterThanOrEqual(11)
  })
})

describe('the generator, which must be able to fail', () => {
  it('reports a link that shows fewer than four dashes', () => {
    // The download picture with its two machines pulled right up to the release: the links have no clear stretch.
    const tight = scene('download', { v: 'd', lang: 'en', alt: '', squeeze: 120 })
    expect(tight.faults.some((f: string) => /shows \d+ units, under 48/.test(f))).toBe(true)
  })
})
