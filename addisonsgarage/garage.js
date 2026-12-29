const services = {
  mot: {
    title: 'MOT',
    prompts: ['Your MOT due date, if known', 'Any work to discuss alongside the MOT']
  },
  service: {
    title: 'Servicing',
    prompts: ['Your current mileage', 'When the car was last serviced, if known']
  },
  repair: {
    title: 'Repairs',
    prompts: ['What needs attention', 'When you first noticed the problem']
  },
  diagnostic: {
    title: 'Diagnostics',
    prompts: ['Any warning lights or dashboard messages', 'When the issue occurs and how often']
  }
};

const choices = document.querySelectorAll('.picker input');
const items = document.querySelector('#items');
const count = document.querySelector('#count');
const heading = document.querySelector('#checklist-title');
const ticked = new Set();

function updateCount() {
  const ready = items.querySelectorAll(':checked').length;
  count.textContent = ready + ' of ' + items.children.length + ' ready';
}

function showChecklist(service) {
  const { title, prompts } = services[service];
  heading.textContent = title + ' checklist';
  const list = ['Your registration, make and model', ...prompts, 'Dates that would suit you'];
  items.replaceChildren();
  for (const prompt of list) {
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = ticked.has(prompt);
    box.addEventListener('change', () => {
      if (box.checked) ticked.add(prompt);
      else ticked.delete(prompt);
      updateCount();
    });
    label.append(box, prompt);
    items.append(label);
  }
  updateCount();
}

for (const choice of choices) {
  choice.addEventListener('change', () => showChecklist(choice.value));
}
for (const link of document.querySelectorAll('[data-service]')) {
  link.addEventListener('click', () => {
    const selection = link.dataset.service;
    document.querySelector('.picker input[value="' + selection + '"]').checked = true;
    showChecklist(selection);
  });
}
showChecklist(document.querySelector('.picker input:checked').value);

const toggle = document.querySelector('.toggle');
const nav = document.querySelector('#navigation');
const header = document.querySelector('.masthead');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
  toggle.querySelector('path').setAttribute('d', open
    ? 'M4 4l16 16M20 4 4 20'
    : 'M2 5h20M2 12h20M2 19h20');
}
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', (event) => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));
