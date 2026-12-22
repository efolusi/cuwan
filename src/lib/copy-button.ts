/** What the copy button of the install box shows: at rest, after a copy, after a refused copy. */
export type CopyState = 'idle' | 'done' | 'failed'

/** The words of the button and of its status region, in one language (copy.home.install.copy). */
export type CopyWords = { label: string; done: string; failed: string; doneStatus: string }

/** The word the button shows in a state. */
export function buttonWord(state: CopyState, t: CopyWords): string {
  return state === 'done' ? t.done : state === 'failed' ? t.failed : t.label
}

/** What the status region says in a state: nothing at rest. */
export function statusWord(state: CopyState, t: CopyWords): string {
  return state === 'done' ? t.doneStatus : state === 'failed' ? t.failed : ''
}

/** How long the button keeps "Copied" or "Copy failed" before it says "Copy" again. */
export const COPY_RESET_MS = 1600

/** What the copier needs from the page. A test passes its own, so the order of the calls can be read. */
export type CopyPorts = {
  /** Writes the text to the clipboard; a rejected promise is a refused copy. */
  write: (text: string) => Promise<void>
  /** Sets the word of the button. */
  show: (state: CopyState) => void
  /** Sets the status region a screen reader reads; 'idle' empties it. */
  announce: (state: CopyState) => void
  /** Runs a function on the next frame (requestAnimationFrame in the page). */
  nextFrame: (run: () => void) => void
  /** Runs a function later (setTimeout in the page), and cancels it (clearTimeout). */
  later: (run: () => void, ms: number) => unknown
  cancel: (handle: unknown) => void
}

/**
 * The behaviour of the copy button, apart from React, so it can be tested without a browser. Only a
 * resolved write counts as copied. The status region is emptied first and filled on the next frame,
 * so a second copy while "Copied" still shows is read out again: a region whose text does not change
 * says nothing.
 */
export function createCopier(ports: CopyPorts) {
  let reset: unknown
  return {
    copy(text: string): Promise<CopyState> {
      return ports.write(text).then(
        () => settle('done'),
        () => settle('failed'),
      )
    },
    dispose() {
      ports.cancel(reset)
    },
  }

  function settle(result: CopyState): CopyState {
    ports.show(result)
    ports.announce('idle')
    ports.nextFrame(() => ports.announce(result))
    ports.cancel(reset)
    reset = ports.later(() => {
      ports.show('idle')
      ports.announce('idle')
    }, COPY_RESET_MS)
    return result
  }
}
