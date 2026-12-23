'use client'

import { useEffect } from 'react'

/** Plays the motion of one part again from its first frame, unless it is still running. */
export function replay(part: Element) {
  const animations = part.getAnimations({ subtree: true })
  if (animations.some((a) => a.playState === 'running')) return
  for (const a of animations) {
    a.cancel()
    a.play()
  }
}

/**
 * The moving parts of a page ([data-motion], [data-ladder]) run once, in 5 s at most, and rest on their finished
 * frame (globals.css). This plays a part again when the reader scrolls it into view, points at it or focuses it.
 * There is no button that starts or pauses motion. Under reduced motion the stylesheet runs no animation, so there
 * is nothing to play; without a script the page shows every finished frame.
 */
export function MotionReplay() {
  useEffect(() => {
    if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return
    const parts = [...document.querySelectorAll('[data-motion],[data-ladder]')]
    const seen = new WeakMap<Element, boolean>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Each time a part comes back into view, it plays again; the first time is its first play.
          if (entry.isIntersecting && seen.get(entry.target) === false) replay(entry.target)
          seen.set(entry.target, entry.isIntersecting)
        }
      },
      { threshold: 0.4 },
    )
    const again = (e: Event) => replay(e.currentTarget as Element)
    for (const part of parts) {
      // A part below the first screen has finished its run before the reader gets there: it plays on arrival.
      seen.set(part, part.getBoundingClientRect().top < innerHeight)
      observer.observe(part)
      part.addEventListener('pointerenter', again)
      part.addEventListener('focusin', again)
    }
    return () => {
      observer.disconnect()
      for (const part of parts) {
        part.removeEventListener('pointerenter', again)
        part.removeEventListener('focusin', again)
      }
    }
  }, [])
  return null
}
