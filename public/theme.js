// The theme of every page: light or dark, nothing else. A first visit follows the device; a choice made
// with the switch in the header is kept in this browser. Loaded in <head>, so the page paints in its theme.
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
    for (var i = 0; i < buttons.length; i++) buttons[i].setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false')
  }

  var choice = stored()
  var device = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  apply(choice === 'dark' || choice === 'light' ? choice : device)

  document.addEventListener('DOMContentLoaded', function () {
    var buttons = document.querySelectorAll('[data-theme-toggle]')
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].hidden = false
      buttons[i].addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
        apply(next)
        keep(next)
      })
    }
    apply(root.getAttribute('data-theme'))
  })
})()
