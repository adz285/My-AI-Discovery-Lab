const byId = id => document.getElementById(id);
const menu = byId('menu');
menu.onclick = () => menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'));
byId('navigation').onclick = () => menu.setAttribute('aria-expanded','false');
document.addEventListener('keydown',e=>{
  if (e.key==='Escape' && menu.getAttribute('aria-expanded')==='true') {
    menu.setAttribute('aria-expanded','false');
    menu.focus();
  }
});

const key = 'aidl_cookie_consent_v1';
const ga = 'G-7QQ93HP5N6';
const campaignKey='aidl_campaign_v1';
const campaignFields={utm_source:'campaign_source',utm_medium:'campaign_medium',utm_campaign:'campaign_name',utm_content:'campaign_content'};
let campaign={};
function readCampaign() {
  const query=new URLSearchParams(location.search);
  const tagged=Object.keys(campaignFields).some(name=>query.has(name));
  let previous={};
  try {previous=JSON.parse(sessionStorage.getItem(campaignKey)) || {};} catch {}
  const tags={};
  for(const name of Object.keys(campaignFields)){
    const value=tagged?query.get(name):previous[name];
    if(typeof value==='string' && /^[a-z][a-z0-9_-]{0,63}$/i.test(value)) tags[name]=value;
  }
  try {sessionStorage.setItem(campaignKey,JSON.stringify(tags));} catch {}
  return tags;
}
function enable() {
  if (window.previewOnly || window.gtag) return;
  window['ga-disable-'+ga]=false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){window.dataLayer.push(arguments)};
  window.gtag('js',new Date());
  const options = {page_location:location.origin+location.pathname,allow_google_signals:false,allow_ad_personalization_signals:false};
  if (document.referrer) options.page_referrer = new URL(document.referrer).origin;
  campaign=readCampaign();
  for (const [name,value] of Object.entries(campaign)) options[campaignFields[name]]=value;
  window.gtag('config',ga,options);
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id='+ga;
  document.head.append(script);
}
let choice;
try {choice=localStorage.getItem(key);} catch {}
const notice=document.createElement('aside');
if (choice==='accepted') enable();
else if (choice!=='declined' && !window.previewOnly) {
  notice.id='analytics-choice';
  notice.setAttribute('aria-label','Analytics cookies');
  notice.innerHTML='<span>Allow Google Analytics cookies to measure visits and enquiries? <a href="/privacy.html">Privacy</a></span><div><button type="button" data-choice="decline">Decline</button><button type="button" data-choice="accept">Accept</button></div>';
  notice.onclick=e=>{if(e.target.dataset.choice) choose(e.target.dataset.choice)};
  document.body.prepend(notice);
}
byId('settings').onclick = ()=>byId('cookies').showModal();
for (const id of ['accept','decline']) byId(id).onclick = ()=>choose(id);
function choose(id) {
  const accept=id==='accept';
  choice=accept?'accepted':'declined';
  try {localStorage.setItem(key,choice);} catch {}
  notice.remove();
  byId('cookies').close();
  if (accept) return enable();
  campaign={};
  try {sessionStorage.removeItem(campaignKey);} catch {}
  window['ga-disable-'+ga]=true;
  for(const name of ['_ga','_ga_'+ga.slice(2)]) {
    for(const domain of ['', '; Domain=myaidiscoverylab.com']) document.cookie=name+'=; Max-Age=0; Path=/'+domain;
  }
  if (window.gtag) location.reload();
}
window.addEventListener('storage',e=>{
  if(e.key===key && e.newValue!=='accepted' && choice==='accepted') {
    try {sessionStorage.removeItem(campaignKey);} catch {}
    location.reload();
  }
});
document.addEventListener('click',e=>{
  if(e.target.closest('a[href^="mailto:"]')) window.gtag?.('event','email_click');
});

const form = document.querySelector('form.request');
if (form) {
  for (const input of form.querySelectorAll('[inputmode=url]')) {
    input.addEventListener('input',()=>input.setCustomValidity(''));
  }
  form.onsubmit = async event=>{
    event.preventDefault();
    const status = form.querySelector('[role=status]');
    for (const input of form.querySelectorAll('[inputmode=url]')) {
      try {
        const v = input.value.trim();
        const url = new URL(/^https?:\/\//i.test(v)?v:'https://'+v);
        if (!url.hostname.includes('.') || url.password || url.username) throw Error();
        input.value = url.href;
      } catch {
        input.setCustomValidity('Please enter a website address such as https://shop.example.com.');
        input.reportValidity();
        return;
      }
    }
    const button = form.querySelector('button');
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const payload=new FormData(form);
      if(choice==='accepted') for(const [name,value] of Object.entries(campaign)) payload.set(name,value);
      const response = await fetch(form.action,{method:'POST',body:payload,headers:{Accept:'application/json'},signal:AbortSignal.timeout(15000)});
      if (!response.ok) throw Error();
      const result = await response.json();
      if (result.errors || result.ok===false) throw Error();
      if (form.dataset.receipt) {
        const receipt = document.querySelector(form.dataset.receipt);
        const service=form.elements.project?.selectedOptions[0]?.textContent;
        form.reset();
        status.textContent = '';
        button.disabled = false;
        form.hidden = true;
        receipt.hidden = false;
        receipt.focus();
        if (form.elements.entry && window.gtag) window.gtag('event','generate_lead',{service_name:service});
      } else {
        location.assign(form.dataset.next);
      }
    } catch {
      status.textContent = 'We couldn’t confirm delivery. Please retry or contact audit@myaidiscoverylab.com. Your details are still here.';
      button.disabled = false;
    }
  };
}
