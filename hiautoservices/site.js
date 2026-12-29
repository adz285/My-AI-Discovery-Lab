'use strict';
const $=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const paths={
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 arrow:'M3 12h18m-7-7 7 7-7 7',
 up:'M5 19 19 5M6 5h13v13',
 south:'M12 3v18m-7-7 7 7 7-7',
 phone:'M7.3 3H4a2 2 0 0 0-2 2C3 14 10 21 19 22a2 2 0 0 0 2-2v-3.5a2 2 0 0 0-1.5-2l-3.5-1-2.6 2.5a15 15 0 0 1-6-6L10 7.5l-1-3A2 2 0 0 0 7.3 3Z',
 down:'m6 9 6 6 6-6',
 menu:'M2 6h20M2 12h20M2 18h20',
 close:'M5 5l14 14M5 19 19 5',
 truck:'M2 12V5h12v12H8m-4 0H2v-2m12-7h5l3 5v4h-2m-4 0h-2m3-9v5h5M1 9h7m-7 3h5m2 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
 estimate:'M8 4H5v18h14V4h-3m-8-2h8v4H8ZM8.5 13l2.5 2.5 5-5',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2'
};
const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
all('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));

const menu=$('#menu'),browse=$('#browse'),dropdown=$('#list'),nav=$('#nav');
function expand(btn,active){
 btn.setAttribute('aria-expanded',String(active));
 if(btn===menu){
  nav.classList.toggle('opened',active);
  btn.innerHTML=icon(active?'close':'menu');
 }else dropdown.hidden=!active;
}
function collapse(){expand(menu,false);expand(browse,false)}
menu.onclick=()=>{
 const opening=!nav.classList.contains('opened');
 expand(menu,opening);
 if(opening)nav.querySelector('a').focus({preventScroll:true});
};
browse.onclick=()=>expand(browse,dropdown.hidden);
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 if(!dropdown.hidden){expand(browse,false);browse.focus()}
 else if(nav.classList.contains('opened')){collapse();menu.focus()}
});
document.addEventListener('click',e=>{
 if(!e.target.closest('.dropdown'))expand(browse,false);
 if(!e.composedPath().includes($('header'))||e.target.closest('a'))collapse();
});
document.querySelector('.skip').onclick=e=>{e.preventDefault();$('#main').focus()};
document.addEventListener('focusin',e=>{
 if(!e.target.closest('header')||e.target.closest('.dial'))collapse();
 else if(!e.target.closest('.dropdown'))expand(browse,false);
});

const folder='/hiautoservices/images/';
const captions={
 home:['The garage on Mosley Road','A car masked for paintwork','Preparing the rear panels','Washing the bodywork','An oil change'],
 'vehicle-body-shop':['Silver Mercedes in the spray booth','Bodywork preparation','Rear bumper damage','Refinished rear bumper','Spraying a car'],
 'servicing-repairs':['Dashboard instruments','An underbody inspection','Working on the brakes','Working beneath a vehicle','Fresh engine oil'],
 'valeting-service':['Applying car shampoo','Foam wash','Cleaning the bodywork','Rinsing the car','Polished finish'],
 'alloy-wheel-refurbishment':['Scratched wheel','Refinished wheel','Wheel before repair','Wheel after repair'],
 'paintless-dent-removal':['Dent before repair','Removing the dent','The repaired panel'],
 'stone-chip-repair':['Bonnet before repair','Bonnet after repair','Paint chips above the headlight','After repainting'],
 'scuffs-scratches-bumper-repairs':['Scratched door','Panel preparation','Repainted panel','Bumper before repair','Bumper after repair'],
 mot:['MOT testing sign','MOT inspection areas']
};
function gallery(root,id){
 const files=photos[id];
 const title=i=>captions[id]?.[i]||services[id][0];
 const src=i=>folder+files[i];
 const many=files.length>1;
 const thumbs=many?files.map((f,i)=>`<button aria-label="Show ${title(i)}" aria-pressed="${!i}"><img src="${src(i)}" alt=""></button>`).join(''):'';
 root.innerHTML=`<div class="gallery"><div class="frame"><img src="${src(0)}" alt="${title(0)}"></div><div class="thumbs">${thumbs}</div></div>`;
 const active=root.querySelector('.frame img');
 const btns=[...root.querySelectorAll('button')];
 btns.forEach((b,i)=>b.onclick=()=>{
  active.src=src(i);active.alt=title(i);
  btns.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
 });
}
gallery($('#workshop'),'home');

const quote=$('#quote'),enquiry=$('#enquiry'),modal=$('dialog');
const field=(form,key)=>form.elements.namedItem(key);
makes.forEach(v=>field(quote,'Make').add(new Option(v,v)));
requests.forEach(v=>field(quote,'Service').add(new Option(v,v)));
field(quote,'Service').value='Other';
field(quote,'Year').max=new Date().getFullYear()+1;
$('.close').onclick=()=>modal.close();
$('.copy').onclick=async()=>{
 try{
  await navigator.clipboard.writeText($('pre').textContent);
  $('dialog [role=status]').textContent='Message copied. Paste it into your email app.';
 }catch{
  const selection=getSelection(); selection.selectAllChildren($('pre'));
  $('dialog [role=status]').textContent='Use your device’s Copy command to copy the selected message.';
 }
};
for(const form of [quote,enquiry]){
 const isQuote=form===quote;
 form.insertAdjacentHTML('beforeend',`<div class="full"><p>* Required. ${isQuote?'':'Provide your email or phone number. '}Review your message here, then send it from your email app.</p><button type="submit" class="btn primary">Review ${isQuote?'quote request':'enquiry'} ${icon('arrow')}</button></div>`);
 form.oninput=()=>[...form.elements].forEach(el=>el.setCustomValidity(''));
 form.onsubmit=e=>{
  e.preventDefault();
  for(const el of form.elements){
   if(el.required&&!el.value.trim())el.setCustomValidity('Please complete this field.');
   if(el.type==='tel'&&el.value&&el.value.replace(/\D/g,'').length<7)el.setCustomValidity('Enter a valid telephone number.');
  }
  const values=new FormData(form);
  if(!isQuote){
   if(!values.get('Email')&&!values.get('Phone').trim())field(form,'Email').setCustomValidity('Enter an email address or a phone number.');
   else if(!values.get('Email')&&values.get('Contact preference')==='Email me')values.set('Contact preference','Any time');
  }
  if(!form.reportValidity())return;
  const subject=isQuote?'Quote request – '+values.get('Service'):'Garage enquiry';
  const text=['Hello H I Auto Services,','',...Array.from(values).filter(([,v])=>v.trim()).map(([k,v])=>k+': '+v.trim())].join('\n');
  $('pre').textContent=text;
  $('#draft').href='mailto:sales@hiautoservices.co.uk?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);
  $('dialog [role=status]').textContent=text.length>1000?'For long messages, use Copy message if your email app cuts off any details.':'';
  modal.showModal();
 };
}

const landing=$('#landing'), interior=$('#interior'),contact=$('#contact'),estimate=$('#get-a-quote');
function details(id){
 const [name,parent,copy,option]=services[id];
 const children=Object.keys(services).filter(k=>services[k][1]===id);
 const links=children.map(k=>`<a href="#${k}">${services[k][0]}${icon('up')}</a>`).join('');
 const listed=option!==undefined;
 const group=parent?`<a href="#${parent}">${services[parent][0]}</a> / `:'';
 const pic=id==='cars-for-sale'?'home':id;
 interior.innerHTML=`
  <div class="crumb"><a href="#home">Home</a> / ${group}${name}</div>
  <h1>${name}</h1>
  <div class="split">
   <div>${copy}
    ${copy.includes('£')&&listed?'<p class="note">Please confirm current prices with the garage before booking.</p>':''}
    <div class="subpages">${links}</div>
    <div class="actions"><a href="${listed?'#get-a-quote':'#contact'}" class="btn primary">${listed?'Get a quote':'Contact us'} ${icon('arrow')}</a>
    <a href="tel:+441618726160" class="text-link">${icon('phone')} 0161 872 6160</a></div>
   </div>
   <aside></aside>
  </div>`;
 if(photos[pic].length)gallery($('aside'),pic);
 else $('aside').remove();
 if(listed)$('#interior .primary').onclick=()=>{field(quote,'Service').value=requests[option]};
}
const homeTitle=document.title;
function route(){
 const hash=location.hash.slice(1);
 const isPage=Object.hasOwn(services,hash);
 const id=isPage||['contact','get-a-quote','services'].includes(hash)?hash:'home';
 const active=isPage?interior:id==='contact'?contact:id==='get-a-quote'?estimate:landing;
 [landing,interior,estimate,contact].forEach(el=>el.hidden=el!==active);
 if(isPage)details(id);
 if(active===contact){
  const map=$('iframe');
  if(!map.hasAttribute('src'))map.src=map.dataset.src;
 }
 document.title=active===landing?homeTitle:active.querySelector('h1').textContent+' | H I Auto Services';
 $('#classic').href='/hiautoservices/classic.html#'+(id==='services'?'home':id);
 all('nav a').forEach(a=>{
  if(a.hash==='#'+id)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 });
 browse.classList.toggle('selected',id==='services'||(isPage&&services[id][3]!==undefined));
 const focus=id==='services'?$('#services'):$('#main');
 if(hash)focus.focus({preventScroll:true});
 if(id==='services')focus.scrollIntoView();else window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
route();
