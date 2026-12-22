'use client'

import { Button } from '@efolusi/meridian/forms/Button'
import { useEffect, useRef, useState } from 'react'
import type { Dictionary } from '@/lib/copy'

type State = 'idle' | 'done' | 'failed'

const ICON: Record<State, string> = { idle: 'copy', done: 'check', failed: 'circle-alert' }

/**
 * The copy button of the install box, in the page's language. Meridian's CodeBlock and CopyField copy
 * the same way (only a resolved clipboard write counts as copied, the label returns after 1.6 s, a
 * status region says what happened) but their words are English only, so this is Meridian's Button
 * with the site's words. It renders hidden and shows itself once the page's script runs: without
 * JavaScript it could not copy, and the site has no dead control.
 */
export function CopyCommand({ text, t }: { text: string; t: Dictionary['home']['install']['copy'] }) {
  const [ready, setReady] = useState(false)
  const [state, setState] = useState<State>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    setReady(true)
    return () => clearTimeout(timer.current)
  }, [])

  const copy = () => {
    const write = navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject(new Error('no clipboard'))
    const settle = (result: State) => {
      setState(result)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setState('idle'), 1600)
    }
    write.then(
      () => settle('done'),
      () => settle('failed'),
    )
  }

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="cw-copy"
        iconLeft={ICON[state]}
        onClick={copy}
        hidden={!ready}
        data-copy-state={state}
      >
        {state === 'done' ? t.done : state === 'failed' ? t.failed : t.label}
      </Button>
      {/* Always in the page, so a screen reader hears the change in it. */}
      <span className="cw-sr" role="status">
        {state === 'done' ? t.doneStatus : state === 'failed' ? t.failed : ''}
      </span>
    </>
  )
}
