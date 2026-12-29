const toggle = document.querySelector('.toggle')
const nav = document.querySelector('#navigation')
const header = document.querySelector('.header')
const compact = window.matchMedia('(max-width: 760px)')

function showMenu(open) {
  nav.hidden = compact.matches && !open
  toggle.setAttribute('aria-expanded', String(open))
}

function setLayout() {
  if (compact.matches) toggle.after(nav)
  else header.querySelector(".header-phone").before(nav)
  toggle.hidden = !compact.matches
  showMenu(false)
}

toggle.addEventListener('click', () => {
  showMenu(nav.hidden)
  if (!nav.hidden) nav.querySelector('a').focus({ preventScroll: true })
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compact.matches && !nav.hidden) {
    showMenu(false)
    toggle.focus()
  }
})
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) showMenu(false)
})
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) showMenu(false)
})
compact.addEventListener('change', setLayout)
setLayout()

