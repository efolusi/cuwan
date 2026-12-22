import { describe, expect, it } from 'vitest'
import { copy, LOCALES } from '@/lib/copy'
import { buttonWord, COPY_RESET_MS, createCopier, statusWord, type CopyState } from '@/lib/copy-button'

/**
 * The copy button driven the way the page drives it, with a clipboard, frames and timers of the test's
 * own: what the button and the status region show after each step is read back as the page shows it.
 * The unit suite has no DOM; the walk clicks the real button in Chromium (see the walk record).
 */
function page(lang: (typeof LOCALES)[number], write: (text: string) => Promise<void>) {
  const t = copy[lang].home.install.copy
  const frames: Array<() => void> = []
  const timers = new Map<number, () => void>()
  let next = 0
  const view = { button: buttonWord('idle', t), status: '', heard: [] as string[] }
  const copier = createCopier({
    write,
    show: (state: CopyState) => (view.button = buttonWord(state, t)),
    announce: (state: CopyState) => {
      view.status = statusWord(state, t)
      view.heard.push(view.status)
    },
    nextFrame: (run) => frames.push(run),
    later: (run, ms) => {
      expect(ms).toBe(COPY_RESET_MS)
      timers.set(++next, run)
      return next
    },
    cancel: (handle) => timers.delete(handle as number),
  })
  return {
    view,
    copy: (text: string) => copier.copy(text),
    frame: () => frames.splice(0).forEach((run) => run()),
    time: () => [...timers.values()].forEach((run) => run()),
    timers,
  }
}

describe.each(LOCALES)('the copy button (%s)', (lang) => {
  const t = copy[lang].home.install.copy

  it('copies the command as given and says so', async () => {
    const written: string[] = []
    const p = page(lang, async (text) => void written.push(text))
    expect(await p.copy('curl x | sh')).toBe('done')
    p.frame()
    expect(written).toEqual(['curl x | sh'])
    expect(p.view.button).toBe(t.done)
    expect(p.view.status).toBe(t.doneStatus)
  })

  it('says the copy failed when the browser refuses the write, never that it copied', async () => {
    const p = page(lang, () => Promise.reject(new Error('refused')))
    expect(await p.copy('curl x | sh')).toBe('failed')
    p.frame()
    expect(p.view.button).toBe(lang === 'en' ? 'Copy failed' : 'Gagal menyalin')
    expect(p.view.status).toBe(p.view.button)
    expect(p.view.heard).not.toContain(t.doneStatus)
  })

  it('announces a second copy again: the status is emptied, then set on the next frame', async () => {
    const p = page(lang, async () => {})
    await p.copy('a')
    p.frame()
    await p.copy('a')
    // Before the frame the region is empty, so the same words set after it are a change a reader hears.
    expect(p.view.status).toBe('')
    p.frame()
    expect(p.view.status).toBe(t.doneStatus)
    expect(p.view.heard).toEqual(['', t.doneStatus, '', t.doneStatus])
  })

  it('goes back to rest after the delay, with one timer however often it is clicked', async () => {
    const p = page(lang, async () => {})
    await p.copy('a')
    await p.copy('a')
    expect(p.timers.size).toBe(1)
    p.frame()
    p.time()
    expect(p.view.button).toBe(t.label)
    expect(p.view.status).toBe('')
  })
})
