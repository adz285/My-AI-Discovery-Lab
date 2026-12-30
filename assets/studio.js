(() => {
  const find = selector => document.querySelector(selector);
  const cards = [...document.querySelectorAll('.project')];
  const name = card => card.querySelector('h3').textContent;
  const mobileImage = card => '/assets/work/' + card.dataset.id + '-mobile.jpg';

  const filters = find('.filters');
  filters.hidden = false;
  for (const filter of filters.children) {
    filter.onclick = () => {
      for (const button of filters.children) button.setAttribute('aria-pressed', button === filter);
      for (const card of cards) {
        card.hidden = filter !== filters.firstElementChild && card.dataset.category !== filter.textContent;
      }
      const count = cards.filter(card => !card.hidden).length;
      find('#matches').textContent = count + (count === 1 ? ' design' : ' designs') + ' shown';
    };
  }

  const feature = find('#feature');
  const slides = ['faber', 'garden', 'cabin', 'ajh'].map(id => cards.find(c => c.dataset.id === id));
  const dots = find('.pips');
  let current = 0;
  function selectSlide(index) {
    current = (index + slides.length) % slides.length;
    const card = slides[current];
    feature.href = card.href;
    feature.setAttribute('aria-label', card.getAttribute('aria-label'));
    find('#featured-name').textContent = name(card);
    find('.screen img').src = card.querySelector('img').src;
    find('.screen img').alt = name(card) + ' website on a laptop';
    find('.phone img').src = mobileImage(card).replace('work/', 'work/thumbs/');
    find('.phone > div').style.background = current === 0 ? '#111' : '#fffbf3';
    [...dots.children].forEach((dot, i) => dot.setAttribute('aria-pressed', i === current));
  }
  slides.forEach((card, i) => {
    const button = document.createElement('button');
    button.setAttribute('aria-label', 'Show ' + name(card));
    button.setAttribute('aria-pressed', i === current);
    button.onclick = () => selectSlide(i);
    dots.append(button);
  });
  find('#prev').onclick = () => selectSlide(current - 1);
  find('#next').onclick = () => selectSlide(current + 1);
  find('.controls').hidden = false;

  const dialog = find('#viewer');
  const canvas = find('.canvas');
  const image = canvas.querySelector('img');
  const modes = [...dialog.querySelectorAll('.switcher button')];
  let active;
  function setMode(mobile) {
    modes.forEach((button, i) => button.setAttribute('aria-pressed', Boolean(i) === mobile));
    canvas.classList.toggle('mobile', mobile);
    image.src = mobile ? mobileImage(active) : active.href;
    image.alt = name(active) + (mobile ? ' mobile' : ' desktop') + ' design concept';
    canvas.scrollTo(0, 0);
  }
  function preview(event, card) {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    active = card;
    find('#project-title').textContent = name(card);
    find('.detail p').textContent = 'Design concept · ' + card.dataset.about;
    canvas.style.background = card.querySelector('.preview').style.getPropertyValue('--paper');
    setMode(matchMedia('(max-width:760px)').matches);
    dialog.showModal();
    find('.close').focus({preventScroll:true});
  }
  for (const card of cards) card.onclick = e => preview(e, card);
  feature.onclick = e => preview(e, slides[current]);
  modes.forEach((button, i) => button.onclick = () => setMode(i === 1));
  find('.close').onclick = find('.detail a').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  };

  for (const link of document.querySelectorAll('[data-service]')) {
    link.onclick = () => { find('#service').value = link.dataset.service; };
  }
  find('.received a').onclick = event => {
    event.preventDefault();
    find('.received').hidden = true;
    find('form.request').hidden = false;
    find('input[name=name]').focus();
  };
})();
