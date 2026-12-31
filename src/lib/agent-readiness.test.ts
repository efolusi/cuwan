import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { GET as fullGET } from '@/app/llms-full.txt/route'
import { GET as skillsGET } from '@/app/.well-known/agent-skills/index.json/route'
import { CHECKED_COMMIT, copy, LOCALES, RELEASE_VERSION } from './copy'
import { toMarkdown, pageTitle } from './llms-full'
import { COMPARE } from './compare'
import { LEGAL } from './legal'
import { PAGE_KINDS } from './metadata'
import { SKILL_DESCRIPTION, SKILL_SHA256 } from './agent-skills'
import { SKILL_MD } from './skill-md'
import { GET as skillGET } from '@/app/.well-known/agent-skills/cuwan/SKILL.md/route'

/* /llms-full.txt and /.well-known/agent-skills/index.json (Meridian's agent-readiness standard, checks 8 and 10). */

describe('/llms-full.txt', () => {
  const res = fullGET()

  it('answers plain text', () => {
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('text/plain; charset=utf-8')
  })

  it('holds every page in both languages, under its title and address, with its text', async () => {
    const text = await res.text()
    for (const lang of LOCALES) {
      for (const kind of ['', ...PAGE_KINDS] as const) {
        expect(text).toContain(`# ${pageTitle(lang, kind)}\n`)
        expect(text).toContain(`URL: https://cuwan.efolusi.com/${lang}${kind ? `/${kind}` : ''}\n`)
      }
      expect(text).toContain(copy[lang].download.title)
      expect(text).toContain(copy[lang].docs.parts.install)
    }
    expect(text).toContain('Cuwan | ')
  })

  it('holds the headings and text of the pages, from the data they render', async () => {
    const text = await fullGET().text()
    for (const lang of LOCALES) {
      const t = copy[lang]
      for (const s of [t.home.title, t.home.lede, t.home.grid.points[0].body, t.home.faq.items[0].title, t.download.notice, t.download.ways.title, t.docs.first.title,
        t.pricing.licence.body, t.soon.hosted.name, t.riskPage.sections[0].title, t.home.guards.spot.body, t.riskPage.sections[5].body, t.riskPage.sections[10].body, COMPARE[lang].other.items[0].lead, COMPARE[lang].caption,
        LEGAL[lang].terms.sections[0].head, LEGAL[lang].privacy.title]) expect(text).toContain(s)
      expect(text).not.toContain(t.home.install.copy.done)
      // Link and button words are controls on the page, never text of their own.
      for (const word of [t.home.release.docs, t.home.release.cta, t.home.close.source, t.home.risk.cta, t.download.files.open, t.docs.first.bar, t.pricing.licence.cta, COMPARE[lang].source]) {
        expect(text).not.toContain(`\n${word}\n`)
      }
    }
  })

  it('turns titles into headings, strings into paragraphs and string lists into lists', () => {
    expect(toMarkdown({ title: 'Plans', lede: 'Two.', label: 'hidden', points: [{ title: 'Free', body: 'Yes.' }], list: ['a', 'b'] })).toEqual(
      ['## Plans', 'Two.', '### Free', 'Yes.', '- a\n- b'],
    )
  })
})

describe('/.well-known/agent-skills/index.json', () => {
  it('answers JSON with the skill of the release the site describes', async () => {
    const res = skillsGET()
    expect(res.headers.get('content-type')).toBe('application/json')
    const body = await res.json()
    expect(body.$schema).toBe('https://schemas.agentskills.io/discovery/0.2.0/schema.json')
    expect(body.skills).toEqual([
      {
        name: 'cuwan',
        type: 'skill-md',
        description: SKILL_DESCRIPTION,
        url: '/.well-known/agent-skills/cuwan/SKILL.md',
        digest: `sha256:${SKILL_SHA256}`,
      },
    ])
  })

  it('serves the skill file whose digest the index names', async () => {
    const res = skillGET()
    expect(res.headers.get('content-type')).toBe('text/markdown; charset=utf-8')
    const body = await res.text()
    expect(body).toBe(SKILL_MD)
    expect(createHash('sha256').update(body).digest('hex')).toBe(SKILL_SHA256)
    expect(SKILL_DESCRIPTION).toMatch(/^Local grid trading CLI/)
  })

  // CI checks out sgnd/cuwan at CHECKED_COMMIT, the commit of tag v<RELEASE_VERSION>, and sets CUWAN_CLI_DIR.
  const dir = process.env.CUWAN_CLI_DIR
  const file = dir ? join(dir, 'skills/cuwan/SKILL.md') : ''
  it.skipIf(!dir || !existsSync(file))(`matches skills/cuwan/SKILL.md of the command line at ${CHECKED_COMMIT}, tag v${RELEASE_VERSION}`, () => {
    const skill = readFileSync(file)
    expect(createHash('sha256').update(skill).digest('hex')).toBe(SKILL_SHA256)
    expect(skill.toString('utf8')).toBe(SKILL_MD)
  })
})
