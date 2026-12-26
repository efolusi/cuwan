'use client'

import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'

/**
 * The menu button of a phone: it shows and hides the panel named by `controls`, which the server renders
 * hidden. Escape closes the panel and gives the focus back to the button. Its name says what a press does
 * (open or close) and its icon shows what a press does (the menu icon, an X while open). Opening moves the focus
 * to the first link; its ring shows only after a keyboard open (:focus-visible). Before the script runs, a press does nothing yet; the footer keeps every link.
 */
export function MenuToggle({ controls, open: openLabel, close: closeLabel, closedIcon, openIcon }: { controls: string; open: string; close: string; closedIcon: ReactNode; openIcon: ReactNode }) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const panel = document.getElementById(controls)
    if (panel) panel.hidden = !open
    if (!open) return
    panel?.querySelector<HTMLElement>('a')?.focus()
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
      aria-label={open ? closeLabel : openLabel}
      aria-expanded={open}
      aria-controls={controls}
      onClick={() => setOpen((o) => !o)}
    >
      <span className="when-closed">{closedIcon}</span>
      <span className="when-open">{openIcon}</span>
    </button>
  )
}
