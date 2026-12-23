'use client'

import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'

/**
 * The menu button of a phone: it shows and hides the panel named by `controls`, which the server renders
 * hidden. Escape closes the panel and gives the focus back to the button. Without JavaScript the button stays
 * hidden and the footer keeps every link, so there is no dead control.
 */
export function MenuToggle({ controls, label, children }: { controls: string; label: string; children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => setReady(true), [])
  useEffect(() => {
    const panel = document.getElementById(controls)
    if (panel) panel.hidden = !open
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, controls])

  return (
    <button
      ref={button}
      type="button"
      className="icon-btn menu-btn"
      aria-label={label}
      aria-expanded={open}
      aria-controls={controls}
      hidden={!ready}
      onClick={() => setOpen((o) => !o)}
    >
      {children}
    </button>
  )
}
