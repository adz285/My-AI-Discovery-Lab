function track(event,item){
  window.gtag?.('event',event,['select_offer','quote_start'].includes(event)?{service_name:item||'Undecided'}:{item});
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
      a.dataset.source==='industry'?sector.value:a.dataset.source==='garage-demo'?'Garages':a.dataset.source==='shop-demo'?'Online shops':'');
  }
  const steps=[...document.querySelectorAll('.steps button')];
  const garage=[
    ['New website enquiry','“My brakes squeak. Can I bring the car in on Friday?”','Service request · Friday preferred','Log enquiry'],
    ['Request added to the job list','The service desk gets an alert. A repeat submission flags this request for review instead of adding another job.','Job 024 · Awaiting vehicle details','Prepare a reply'],
    ['Draft ready for review','“Could you share the model of your car and your preferred time on Friday?”','AI draft · Not sent','Review draft'],
    ['Calendar needs attention','The diary check failed. Edit the reply before a member of staff checks availability.','No booking confirmed','Start again']
  ];
  const shop=[
    ['Order 1042 · Paid','One navy jacket, size M. The buyer asks, “Will it arrive by Tuesday?”','Friday · 9.42pm','Route order'],
    ['One jacket reserved','The order ID and exact size reach the packing list. Only one jacket remains, so the stock lead gets an alert.','Dispatch queue · 1 item','Draft a reply'],
    ['Ready for a human check','“We’ve received your order. We’ll check whether Tuesday delivery is available before confirming a date.”','AI draft · Not sent','Check delivery'],
    ['Delivery date unconfirmed','The carrier hasn’t confirmed Tuesday. Edit the draft and leave it for the dispatch team.','Staff review needed · Not sent','Start again']
  ];
  const enquiry=[
    ['A new quote request','“Could you give me a price and let me know how soon we could start?”','Website form · 1 new message','Assign enquiry'],
    ['Added to the quote list','A new row holds the request and contact details. The colleague handling quotes receives an alert.','Assigned · Waiting for details','Prepare a reply'],
    ['A draft for your team','“Thanks for getting in touch. Could you tell us what you need and when you’d like to start? We’ll check availability and send a price.”','AI draft · Not sent','Review wording'],
    ['Your team has the final say','Edit the draft below. The request stays open until someone has checked the details and followed up.','Awaiting approval · Not sent','Start again']
  ];
  let demo=enquiry;
  const initialTitle=find('.example h2').innerHTML;
  const initialBody=find('.example p').textContent;
  find('#exampleType').onchange=e=>{
    const retail=e.target.value==='shop';
    const general=e.target.value==='enquiry';
    demo=general?enquiry:retail?shop:garage;
    find('.example h2').innerHTML=general?initialTitle:retail?'It’s 9.42pm.<br><span>You’ve just made a sale.</span>':'A driver needs <span>a brake check.</span>';
    find('.example p').textContent=general?initialBody:retail?'Follow the order from checkout to dispatch. See how AI helps with a delivery question.':'Follow the request into a job list and see how your team can avoid promising an unavailable slot.';
    const action=find('.example [data-source]');
    action.dataset.service=retail?'Ecommerce automation':'Tailored package';
    action.dataset.source=e.target.value+'-demo';
    steps[0].textContent=retail?'Order':'Website';
    stage(0);
  };
  function stage(n){
    const [title,body,state,action]=demo[n];
    steps.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
    find('#stage').innerHTML='<h3>'+title+'</h3><p>'+body+'</p>'+(n===3?'<textarea aria-label="Edit example reply" rows="3">'+demo[2][1].slice(1,-1)+'</textarea>':'')+'<b>'+state+'</b>';
    find('#advance').textContent=action+' →';
    find('#advance').onclick=()=>stage((n+1)%4);
    if(n!==0)track('demo_step',find('#exampleType').value+'-'+(n+1));
  }
  steps.forEach((b,i)=>b.onclick=()=>stage(i));
  stage(0);
})();
