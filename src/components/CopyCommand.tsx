'use client'

import '@efolusi/meridian/forms/Button.css'
import { Button } from '@efolusi/meridian/forms/Button.js'
import { checkGlyph } from '@efolusi/meridian/icons/check.js'
import { circleAlertGlyph } from '@efolusi/meridian/icons/circle-alert.js'
import { copyGlyph } from '@efolusi/meridian/icons/copy.js'
import type { IconGlyph } from '@efolusi/meridian/icons/Icon.js'
import { useEffect, useRef, useState } from 'react'
import { buttonWord, createCopier, statusWord, type CopyState } from '@/lib/copy-button'
import type { Dictionary } from '@/lib/copy'

// Glyphs, not names: a name draws only under Meridian's <IconNames>, which brings every icon into the page.
const ICON: Record<CopyState, IconGlyph> = { idle: copyGlyph, done: checkGlyph, failed: circleAlertGlyph }

/**
 * The copy button of the install box, in the page's language. Meridian's CodeBlock and CopyField copy
 * the same way, but their words are English only, so this is Meridian's Button with the site's words.
 * The behaviour is in src/lib/copy-button.ts. It renders hidden and shows itself once the page's script
 * runs: without JavaScript it could not copy, and the site has no dead control.
 */
export function CopyCommand({ text, t }: { text: string; t: Dictionary['home']['install']['copy'] }) {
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
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="cw-copy"
        iconLeft={ICON[state]}
        onClick={() => copier.current?.copy(text)}
        hidden={!ready}
        data-copy-state={state}
      >
        {buttonWord(state, t)}
      </Button>
      {/* Always in the page, so a screen reader hears the change in it. */}
      <span className="cw-sr" role="status">
        {statusWord(status, t)}
      </span>
    </>
  )
}
