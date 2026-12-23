'use client'

import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { buttonWord, createCopier, statusWord, type CopyState, type CopyWords } from '@/lib/copy-button'

/**
 * The copy button of a command box, in the page's language. The behaviour is in src/lib/copy-button.ts.
 * It renders hidden and shows itself once the page's script runs: without JavaScript it could not copy,
 * and the site has no dead control. The two glyphs (copy, check) come from the server as children, so this
 * file draws nothing of its own; their cross-fade is in globals.css (.cpy).
 */
export function CopyButton({ text, t, label, idle, done }: { text: string; t: CopyWords; label: string; idle: ReactNode; done: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [state, setState] = useState<CopyState>('idle')
  const [status, setStatus] = useState<CopyState>('idle')
  const copier = useRef<ReturnType<typeof createCopier> | null>(null)

  useEffect(() => {
    const own = createCopier({
      write: (value) => (navigator.clipboard ? navigator.clipboard.writeText(value) : Promise.reject(new Error('no clipboard'))),
      show: setState,
      announce: setStatus,
      nextFrame: (run) => requestAnimationFrame(run),
      later: (run, ms) => setTimeout(run, ms),
      cancel: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
    })
    copier.current = own
    setReady(true)
    return () => own.dispose()
  }, [])

  return (
    <>
      <button
        type="button"
        className="cpy"
        aria-label={label}
        hidden={!ready}
        data-copy-state={state}
        onClick={() => copier.current?.copy(text)}
      >
        <span className="ic">
          {idle}
          {done}
        </span>
        <span className="w">{buttonWord(state, t)}</span>
      </button>
      {/* Always in the page, so a screen reader hears the change in it. */}
      <span className="sr" role="status">
        {statusWord(status, t)}
      </span>
    </>
  )
}
