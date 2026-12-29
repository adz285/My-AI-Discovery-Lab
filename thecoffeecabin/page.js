const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('nav');
const header = document.querySelector('header');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('expanded', open);
}

toggle.addEventListener('click', () => setMenu(!nav.classList.contains('expanded')));
header.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('expanded')) {
    setMenu(false);
    toggle.focus();
  }
});
matchMedia('(max-width: 960px)').addEventListener('change', () => setMenu(false));

for (const button of document.querySelectorAll('[aria-haspopup="dialog"]')) {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click', () => {
    if (nav.classList.contains('expanded')) {
      setMenu(false);
      toggle.focus();
    } else {
      button.focus({preventScroll: true});
    }
    panel.showModal();
  });
}

for (const panel of document.querySelectorAll('dialog')) {
  panel.addEventListener('click', event => {
    if (event.target !== panel) return;
    const bounds = panel.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) panel.close();
  });
}
