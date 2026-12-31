function track(event,item){
  window.gtag?.('event',event,{item});
}
const formEl=document.querySelector('form.request');
const pick=formEl.elements.project;
function selectQuote(service,source,industry=''){
  pick.value=service;
  formEl.elements.entry.value=source;
  if(industry || [...document.querySelectorAll('#sector option')].some(o=>o.value===formEl.elements.industry.value)){
    formEl.elements.industry.value=industry;
  }
  formEl.querySelector('.extra').open=!!formEl.elements.industry.value;
  track('select_offer',service);
}
formEl.addEventListener('focusin',()=>track('quote_start',pick.value),{once:true});
pick.onchange=()=>track('select_offer',pick.value);
document.querySelector('.received a').onclick=e=>{
  e.preventDefault();
  document.querySelector('.received').hidden=true;
  formEl.hidden=false;
  formEl.elements.namedItem('name').focus();
};
document.querySelectorAll('a[href="#contact"]').forEach(a=>a.addEventListener('click',()=>{
  if(formEl.hidden)document.querySelector('.received a').click();
}));
(() => {
  const find = selector => document.querySelector(selector);
  const cards = [...document.querySelectorAll('.project')];
  const name = card => card.querySelector('h3').textContent;
  const mobileImage = card => '/assets/work/' + card.dataset.id + '-mobile.jpg';

  if(!cards.length)return;
  const filters = find('.filters');
  const expand=find('#expand');
  function showAll(all){
    filters.hidden=!all;
    expand.setAttribute('aria-expanded',all);
    expand.textContent=all?'Show fewer designs':'View all work (8)';
    filters.firstElementChild.click();
    cards.slice(3).forEach(c=>c.hidden=!all);
    if(!all)find('#matches').textContent='3 designs shown';
  }
  expand.onclick=()=>{
    showAll(filters.hidden);
    find('#work').scrollIntoView();
  };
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
    track('view_concept',card.dataset.id);
    find('#project-title').textContent = name(card);
    find('.detail p').textContent = 'Design concept · ' + card.dataset.about;
    canvas.style.background = card.querySelector('.preview').style.getPropertyValue('--paper');
    setMode(matchMedia('(max-width:760px)').matches);
    dialog.showModal();
    find('.close').focus({preventScroll:true});
  }
  for (const card of cards) card.onclick = e => preview(e, card);
  showAll(false);
  modes.forEach((button, i) => button.onclick = () => setMode(i === 1));
  find('.close').onclick = () => dialog.close();
  find('.detail a').onclick=()=>{selectQuote('Website design','concept-'+active.dataset.id);dialog.close()};
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  };


  const sector=find('#sector');
  const examples=[
    'Show products online, route orders to your team and flag low stock.',
    'Capture service requests and draft replies for your service desk.',
    'Show recent jobs, record quote requests and remind the owner to follow up.',
    'Link treatments to your booking calendar and set up reminders.',
    'Publish your menu and forward reservation requests for staff to confirm.',
    'Collect onboarding details and alert a colleague when a file is ready.',
    'Connect orders to fulfilment and flag delivery exceptions.',
    'Tell us where work gets stuck. We’ll suggest a starting point and quote for the tools you need.'
  ];
  sector.onchange=()=>{find('#scenario').textContent=examples[sector.selectedIndex]};
  sector.onchange();
  for(const a of document.querySelectorAll('[data-service]')){
    a.onclick=()=>selectQuote(a.dataset.service,a.dataset.source,
      a.dataset.source==='industry'?sector.value:a.dataset.source==='garage-demo'?'Garages':'');
  }
  const steps=[...document.querySelectorAll('.steps button')];
  const demo=[
    ['New website enquiry','“My brakes squeak. Can I bring the car in on Friday?”','Service request · Friday preferred','Log enquiry'],
    ['Request added to the job list','The service desk gets an alert. A repeat submission flags this request for review instead of adding another job.','Job 024 · Awaiting vehicle details','Prepare a reply'],
    ['Draft ready for review','“Could you share the model of your car and your preferred time on Friday?”','AI draft · Not sent','Review draft'],
    ['Calendar needs attention','The diary check failed. Edit the reply before a member of staff checks availability.','No booking confirmed','Start again']
  ];
  function stage(n){
    const [title,body,state,action]=demo[n];
    steps.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
    find('#stage').innerHTML='<h3>'+title+'</h3><p>'+body+'</p>'+(n===3?'<textarea aria-label="Edit example reply" rows="3">Could you share the model and a time on Friday? We’ll check the diary and get back to you.</textarea>':'')+'<b>'+state+'</b>';
    find('#advance').textContent=action+' →';
    find('#advance').onclick=()=>stage((n+1)%4);
    if(n!==0)track('demo_step',String(n+1));
  }
  steps.forEach((b,i)=>b.onclick=()=>stage(i));
  stage(0);
})();
