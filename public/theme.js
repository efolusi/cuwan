// The theme of every page: light or dark, nothing else. A first visit follows the device; a choice made
// with the switch in the header is kept in this browser. Loaded in <head>, so the page paints in its theme.
// It also marks <html> with `js` (the pictures run their motion only when a script can play it again on view,
// hover or focus) and, when the reader has not asked for less motion, with `m-enter` (the entrance of the first screen).
;(function () {
  var KEY = 'cuwan-theme'
  var root = document.documentElement

  function stored() {
    try {
      return localStorage.getItem(KEY)
    } catch {
      return null
    }
  }

  function keep(theme) {
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      // Storage is blocked (a private window, cleared site data): the choice lasts for this page only.
    }
  }

  function apply(theme) {
    root.setAttribute('data-theme', theme)
    var buttons = document.querySelectorAll('[data-theme-toggle]')
    for (var i = 0; i < buttons.length; i++) {
      // The switch names what a press does: on a light page it goes to dark, on a dark page to light.
      var b = buttons[i]
      var name = b.getAttribute(theme === 'dark' ? 'data-light' : 'data-dark')
      b.setAttribute('data-mode', theme)
      if (name) {
        b.setAttribute('aria-label', name)
        b.setAttribute('title', name)
        b.setAttribute('data-tip', name)
      }
    }
  }

  root.classList.add('js')
  if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) root.classList.add('m-enter')

  var choice = stored()
  var device = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  apply(choice === 'dark' || choice === 'light' ? choice : device)

  document.addEventListener('DOMContentLoaded', function () {
    var buttons = document.querySelectorAll('[data-theme-toggle]')
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
        // Every transition is off for the swap, so the colours do not smear, and back on after the next frame.
        root.classList.add('no-tr')
        apply(next)
        keep(next)
        void getComputedStyle(root).opacity
        requestAnimationFrame(function () {
          root.classList.remove('no-tr')
        })
      })
    }
    apply(root.getAttribute('data-theme'))
  })
})()
