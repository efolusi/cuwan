// The theme of every page before the body paints: light or dark, nothing else. It reads Meridian's theme contract, the
// one the theme button in the header (Meridian's ThemeToggle) writes: the choice in this browser under KEY, then the
// COOKIE that every Efolusi site shares, then the device. It stores nothing; the button does, when a reader presses it.
// It also marks <html> with `js` (the pictures run their motion only when a script can play it again on view,
// hover or focus) and, when the reader has not asked for less motion, with `m-enter` (the entrance of the first screen).
;(function () {
  var KEY = 'efolusi-theme'
  var COOKIE = 'efolusi_theme'
  var root = document.documentElement

  function stored() {
    try {
      return localStorage.getItem(KEY)
    } catch {
      return null
    }
  }

  root.classList.add('js')
  if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) root.classList.add('m-enter')

  var choice = stored()
  if (choice !== 'dark' && choice !== 'light') {
    var shared = new RegExp('(?:^|;\\s*)' + COOKIE + '=(dark|light)(?:;|$)').exec(document.cookie)
    choice = shared ? shared[1] : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  root.setAttribute('data-theme', choice)
})()
