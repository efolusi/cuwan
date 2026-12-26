import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import EnglishLayout, { metadata as englishMetadata } from '@/app/en/layout'
import IndonesianLayout, { metadata as indonesianMetadata } from '@/app/id/layout'
import { copy } from '@/lib/copy'

// The site has two root layouts, one per language, so every page is prerendered with the right
// <html lang> and none needs a request to find it out. A page belongs to a layout by its folder.
const render = (Layout: typeof EnglishLayout) =>
  renderToStaticMarkup(createElement(Layout, null, createElement('main', { id: 'main' }, 'x')))

describe('the root layouts', () => {
  it('write lang=en for the English layout', () => {
    expect(render(EnglishLayout)).toMatch(/^<html lang="en"[ >]/)
  })

  it('write lang=id for the Indonesian layout', () => {
    expect(render(IndonesianLayout)).toMatch(/^<html lang="id"[ >]/)
  })

  it('turn off the fade Meridian gives a change of page, so a link opens the page at once', () => {
    // Meridian 2.12 fades every same-origin page change (`@view-transition`); the site never had it.
    expect(render(EnglishLayout)).toMatch(/^<html [^>]*data-page-transition="off"/)
    expect(render(IndonesianLayout)).toMatch(/^<html [^>]*data-page-transition="off"/)
  })

  it('start the body with the skip link to the main content, in the language of the page', () => {
    expect(render(EnglishLayout)).toMatch(new RegExp(`<body[^>]*><a class="skip" href="#main">${copy.en.skip}</a>`))
    expect(render(IndonesianLayout)).toMatch(new RegExp(`<body[^>]*><a class="skip" href="#main">${copy.id.skip}</a>`))
  })

  it('describe the site in the language of the layout', () => {
    expect(englishMetadata.description).toBe(copy.en.meta.description)
    expect(indonesianMetadata.description).toBe(copy.id.meta.description)
  })
})

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? sources(full) : /\.(ts|tsx)$/.test(name) && !/\.test\./.test(name) ? [full] : []
  })
}

describe('prerendering', () => {
  it('no page, layout or component reads the request, so no page is rendered on demand', () => {
    // Reading headers() or cookies() makes every page below it dynamic. The middleware may read them.
    const hits = [...sources('src/app'), ...sources('src/components'), ...sources('src/lib')].filter((file) =>
      /next\/headers/.test(readFileSync(file, 'utf8')),
    )
    expect(hits).toEqual([])
  })

  it('has no root page above the two layouts: `/` is answered by the middleware', () => {
    expect(() => readFileSync('src/app/page.tsx', 'utf8')).toThrow()
    expect(() => readFileSync('src/app/layout.tsx', 'utf8')).toThrow()
  })

  it('turns on globalNotFound and ships the 404 document it needs', () => {
    // Without the flag a path that matches no route gets Next's bare 404, with no <html lang> and no branding.
    expect(readFileSync('next.config.ts', 'utf8')).toMatch(/globalNotFound:\s*true/)
    const notFound = readFileSync('src/app/global-not-found.tsx', 'utf8')
    expect(notFound).toContain('<RootDocument lang="en">')
  })
})
