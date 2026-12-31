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
function enable() {
  const ga = 'G-7QQ93HP5N6';
  if (window.previewOnly || window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){window.dataLayer.push(arguments)};
  window.gtag('js',new Date());
  window.gtag('config',ga,{page_location: location.origin+location.pathname});
  for (const url of ['https://www.googletagmanager.com/gtag/js?id='+ga,
                     'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7230693944040551']) {
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = url;
    document.head.append(script);
  }
}
try { if (localStorage.getItem(key)==='accepted') enable(); } catch {}
byId('settings').onclick = ()=>byId('cookies').showModal();
for (const id of ['accept','decline']) byId(id).onclick = ()=>{
  try {localStorage.setItem(key,id==='accept'?'accepted':'declined');} catch {}
  byId('cookies').close();
  if (id==='accept') enable();
  else if (window.gtag) location.reload();
};

const form = document.querySelector('form.request');
if (form) {
  const params = new URLSearchParams(location.search);
  for (const name of ['utm_source','utm_medium','utm_campaign']) {
    if (!params.has(name)) continue;
    const field = document.createElement('input');
    field.type = 'hidden'; field.name = name; field.value = params.get(name).slice(0,100);
    form.append(field);
  }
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
      const response = await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'},signal:AbortSignal.timeout(15000)});
      if (!response.ok) throw Error();
      const result = await response.json();
      if (result.errors || result.ok===false) throw Error();
      if (form.dataset.receipt) {
        const receipt = document.querySelector(form.dataset.receipt);
        form.reset();
        status.textContent = '';
        button.disabled = false;
        form.hidden = true;
        receipt.hidden = false;
        receipt.focus();
        if (form.elements.entry && window.gtag) window.gtag('event','generate_lead');
      } else {
        location.assign(form.dataset.next);
      }
    } catch {
      status.textContent = 'We couldn’t confirm delivery. Please retry or contact audit@myaidiscoverylab.com. Your details are still here.';
      button.disabled = false;
    }
  };
}
