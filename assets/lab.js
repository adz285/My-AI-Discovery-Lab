import {inspect} from './product.js';
import {assess,verdict} from './brief.js';
const $ = id=>document.getElementById(id);
function el(tag,content,cls) {
  const n=document.createElement(tag);
  if (content!=null) n.textContent=content;
  if (cls) n.className=cls;
  return n;
}
let listings=[], tests=[], generation=0;

function sample(name,price,material) {
  const product={'@type':'ProductGroup',name,brand:'Ridgeline',color:'Orange',material,
    hasVariant:[8,9,10].map(size=>({
      '@type':'Product',size:'UK '+size,sku:name.slice(-2)+'-OR-'+size,
      image:'https://example.org/shoe.webp',
      offers:{'@type':'Offer',price,priceCurrency:'GBP',url:'https://example.org/'+name.slice(-2)+'/'+size,
        availability:'https://schema.org/'+(size===9?'OutOfStock':'InStock')}
    }))};
  return {...inspect([JSON.stringify(product)]),index:0,source:'Fictional example',demo:true};
}

function sourceData(raw) {
  const trimmed=raw.trim();
  if (!trimmed || trimmed.length>8000000) throw Error('Choose an HTML or JSON file up to 8 MB, or paste product JSON-LD.');
  // Read only script text. Never insert the supplied HTML into the document.
  const blocks=trimmed.startsWith('<') ? [...trimmed.matchAll(/<script\b([^>]*)>([^]*?)<\/script\s*>/ig)]
    .filter(m=>/\btype\s*=\s*["']?application\/ld\+json\b/i.test(m[1])).map(m=>m[2]) : [trimmed];
  return inspect(blocks);
}

async function fromUrl(input) {
  const raw=input.value.trim();
  let url;
  try {
    url=new URL(/^[a-z][\w+.-]*:/i.test(raw)?raw:'https://'+raw);
    if (url.protocol!=='https:' || !url.hostname.includes('.') || url.username || url.password || url.port) throw Error();
  } catch {throw Error('Enter a public HTTPS product URL, for example https://shop.example.com/products/shoe.');}
  url.hash='';
  input.value=url.href;
  let response,data;
  try {
    response=await fetch('/api/check',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({url:url.href}),signal:AbortSignal.timeout(16000)});
    data=await response.json();
  } catch {throw Error('The URL check is unavailable. Try again or use a saved page.');}
  if (!response.ok) throw Error(data.error || 'Could not read this page. Try a saved file.');
  return {...data,source:url.href};
}

async function load(slot,mode) {
  const seq=++generation;
  const notice=slot?$('compareNote'):$('notice');
  const button=slot?$('second').querySelector('button'):$('go');
  notice.textContent='Reading product data…';
  button.disabled=true;
  try {
    let data;
    if (mode==='url') data=await fromUrl(slot?$('other'):$('url'));
    else {
      const file=$(slot?'secondFile':'file').files[0];
      if (file?.size>8000000) throw Error('Please choose a file smaller than 8 MB.');
      data={...sourceData(file?await file.text():$('paste').value),source:file?.name||'Pasted JSON-LD'};
    }
    if (generation!==seq) return;
    data.index=0;
    if (!data.rows.length && (slot || data.invalid || mode==='local')) throw Error(data.invalid?
      'Couldn’t parse the product JSON-LD. Check for missing quotes, brackets or extra commas.':
      'No Product or ProductGroup JSON-LD found. Try a different product page or its JSON-LD.');
    if (slot) listings[1]=data;
    else {
      listings=[data];
      $('category').value='';
      $('wants').value=$('budget').value='';
      $('stock').checked=true;
    }
    show();
  } catch (e) {
    if (generation!==seq) return;
    notice.textContent=e.message;
    if (!slot) { $('report').hidden=true; setSource(true); }
  } finally {button.disabled=false;}
}

function setSource(open) {
  $('import').hidden=!open;
  $('source').setAttribute('aria-expanded',String(open));
}
$('source').onclick=()=>setSource($('import').hidden);
$('scan').onsubmit=e=>{e.preventDefault();load(0,'url');};
$('second').onsubmit=e=>{e.preventDefault();load(1,'url');};
$('file').onchange=()=>{if ($('file').files.length) $('paste').value='';};
$('paste').oninput=()=>{$('file').value='';};
$('analyse').onclick=()=>load(0,'local');
$('secondFile').onchange=()=>{if ($('secondFile').files.length) load(1,'local');};
$('example').onclick=$('demo').onclick=()=>{
  generation++;
  listings=[sample('Trail 01',119),sample('Trail 02',115,'Mesh')];
  $('category').value='trail running shoes';
  $('wants').value='orange, mesh';
  $('budget').value=120;
  $('stock').checked=true;
  show();
};
$('add').onclick=()=>{
  if (listings.length===2) {listings.pop();show();return;}
  $('compare').hidden=!$('compare').hidden;
  $('add').textContent=$('compare').hidden?'+ Compare another listing':'Cancel comparison';
  if (!$('compare').hidden) $('other').focus();
  else generation++;
};
$('restart').onclick=()=>{
  generation++;
  $('report').hidden=true;
  $('url').value=$('paste').value=$('file').value=$('other').value=$('notice').textContent='';
  $('url').focus();
};
$('print').onclick=()=>window.print();
$('brief').oninput=render;

function current(entry) {return entry.rows[entry.index];}
function promptText() {
  const category=$('category').value.trim() || '[product category]';
  const value=$('budget').value;
  const currency=current(listings[0])?.currency;
  const price=value && currency?' costing up to '+currency+' '+value:'';
  const stock=$('stock').checked?' currently in stock':'';
  const details=$('wants').value.trim();
  return 'Search the web for three options in the category “'+category+'”'+stock+price+'. '+
    (details?'My must-haves are '+details+'. ':'')+
    'For each, link directly to the specific option and quote its current price and availability. Show which requirements the product page confirms. Flag anything you cannot verify and leave out options that miss a requirement.';
}
function updatePrompt() {
  $('prompt').value=promptText();
  $('copyStatus').textContent='';
}
$('category').oninput=updatePrompt;
$('copy').onclick=async()=>{
  if (!$('category').value.trim()) {
    $('copyStatus').textContent='Enter a product category first.';
    $('category').focus();
    return;
  }
  try {
    await navigator.clipboard.writeText(promptText());
    $('copyStatus').textContent='Copied. Paste into a fresh chat to test the brief.';
  } catch {
    $('prompt').select();
    $('copyStatus').textContent='Copy the selected prompt from the box above.';
  }
};
function show() {
  $('notice').textContent=$('compareNote').textContent=$('secondFile').value='';
  $('compare').hidden=true;
  setSource(false);
  $('report').hidden=false;
  const empty=!listings[0].rows.length;
  $('kind').textContent=listings.some(l=>l.demo)?'Sample data · fictional products':'Product report';
  if (listings.every(l=>l.demo)) {
    const share=el('button','Copy demo link','plain');
    share.onclick=async()=>{
      const url=location.origin+'/#sample';
      try { await navigator.clipboard.writeText(url);share.textContent='Demo link copied'; }
      catch {share.replaceWith(el('span',url));}
    };
    $('kind').append(share);
  } else if (location.hash==='#sample') history.replaceState(null,'',location.pathname+location.search);
  $('reportTitle').textContent=empty?'No product data found':'Would it make the shortlist?';
  $('context').textContent=empty?'We found no Product or ProductGroup in the initial JSON-LD. The shop may add it after loading or use a different format. Try a saved page under “Use page source”.':
    'Choose an offer and edit the brief. Try changing the price limit or adding a feature such as waterproof.';
  $('blind').hidden=$('brief').hidden=$('add').hidden=empty;
  $('results').replaceChildren();
  $('add').textContent=listings.length===2?'Remove listing B':'+ Compare another listing';
  render();
  $('report').focus({preventScroll:true});
  $('report').scrollIntoView();
  window.gtag?.('event','product_check',{mode:listings[0].demo?'demo':listings.length===2?'comparison':'single'});
}
function fact(label,value,cls) {
  const line=el('div',null,'fact');
  line.append(el('span',label),el('span',value,cls));
  return line;
}

function render() {
  updatePrompt();
  const currency=current(listings[0])?.currency || '';
  $('currency').textContent=currency;
  const brief={stock:$('stock').checked,budget:$('budget').value,currency,wants:$('wants').value};
  const cards=[];
  tests=[];
  listings.forEach((entry,i)=>{
    const row=current(entry), letter=i?'B':'A';
    const card=el('div',null,'panel result');
    cards.push(card);
    card.append(el('div','Listing '+letter,'eyebrow'),el('h3',row?.name||'Unnamed product'),el('p',entry.source,'small'));
    const warnings=[];
    if (entry.invalid) warnings.push(entry.invalid+' unreadable JSON-LD block(s). Validate the syntax.');
    if (entry.truncated) warnings.push('Partial scan. Paste a smaller product block to check omitted records.');
    if (!row) {
      warnings.push('Check the URL and page source. If no product markup exists, publish a Product with a verified name, image and Offer, then retest.');
      card.append(el('p',warnings.join(' ')));
      tests.push({fixes:warnings,result:[],facts:[]});return;
    }
    if (entry.rows.length>1) {
      const label=el('label','Product / offer ('+entry.rows.length+')');
      const select=el('select');
      select.id='option'+letter;
      entry.rows.forEach((r,n)=>{
        const caption=[n+1,r.sku||r.name,r.attributes,r.currency,r.price,r.stock].filter(Boolean).join(' · ');
        select.add(new Option(caption,String(n),false,entry.index===n));
      });
      select.onchange=()=>{entry.index=Number(select.value);render();$(select.id).focus({preventScroll:true});};
      label.append(select);card.append(label);
    }
    const test=assess(row,entry.rows,brief);
    test.fixes.unshift(...warnings);
    tests.push(test);
    const status=test.failed?'Requirement missed':test.qualified?'Checks matched':'Unconfirmed';
    if (test.result.length) card.append(el('p',status+' · '+test.count+'/'+test.result.length,'score '+(test.failed?'no':test.qualified?'yes':'unknown')));
    for (const r of test.result) card.append(fact(r.question,({yes:'✓ ',no:'× ',unknown:'? '})[r.state]+r.reason,r.state));
    const detail=el('details');
    detail.open=$('detail'+letter)?.open ?? (listings.length===1);
    detail.id='detail'+letter;
    detail.append(el('summary','Published fields · '+test.facts.filter(f=>f[1]).length+'/8'));
    for (const [name,value] of test.facts) detail.append(fact(name,value||'Missing',value?'':'unknown'));
    card.append(detail);
    const fixes=el('div');
    fixes.append(el('h3','What to fix'));
    const ul=el('ul');
    for (const fix of test.fixes) ul.append(el('li',fix));
    if (!test.fixes.length) ul.append(el('li','All eight fields are present. Verify the price and stock on the storefront. Only change a genuine mismatch if the offer itself changes.'));
    fixes.append(ul);card.append(fixes);
    if (!i) card.append(editor(entry,row,brief,test));
  });
  $('verdict').textContent=!listings[0].rows.length?'':brief.stock && !brief.wants.trim() && !brief.budget?
    'Checking stock only. Add your budget and must-haves above to test a shopping decision.':verdict(tests);
  $('results').replaceChildren(...cards);
}

function editor(entry,row,brief,test) {
  const box=el('div',null,'editor');
  const field=el('select'), value=el('input');
  field.id='editField';
  value.id='editValue';
  field.setAttribute('aria-label','Product property to preview');
  value.setAttribute('aria-label','Proposed value for listing A');
  for (const [key,name] of Object.entries({material:'Material',size:'Size',color:'Colour',pattern:'Pattern',brand:'Brand'})) {
    field.add(new Option(name,key));
  }
  const draft=entry.draft ??= {};
  field.value=draft[entry.index]?.key||'material';
  value.maxLength=90;
  value.value=draft[entry.index]?.value||'';
  value.placeholder=entry.demo?'Try mesh':'Enter a verified value';
  const result=el('div'),code=el('pre');
  result.setAttribute('aria-live','polite');
  function preview() {
    const key=field.value, v=value.value.trim();
    draft[entry.index]={key,value:v};
    result.hidden=code.hidden=!v;
    delete test.preview;
    if (!v) return;
    const updated={...row};
    if (key==='brand') updated.brand=v;
    else updated.attributes=[...row.attributes.split(', ').filter(a=>a && !a.startsWith(key+' = ')),key+' = '+v].join(', ');
    const after=assess(updated,entry.rows,brief);
    const coverage=t=>t.facts.filter(f=>f[1]).length;
    const change=test.result.length ? 'Brief matches: '+test.count+' → '+after.count+' of '+test.result.length+'. ' : '';
    result.textContent=change+'Fields present: '+coverage(test)+' → '+coverage(after)+' of 8.';
    code.textContent=JSON.stringify({[key]:key==='brand'?{'@type':'Brand',name:v}:v},null,2).replaceAll('<','\\u003c');
    test.preview=['Proposed Product fields (preview only)',result.textContent,code.textContent].join('\n');
  }
  field.onchange=()=>{value.value='';preview();value.focus();};
  value.oninput=preview;
  const controls=el('div',null,'editInputs');
  controls.append(field,value);
  box.append(el('h3','Try a fix on listing A'),el('p','Preview a verified detail before you publish. The snippet belongs inside the existing Product. Your shop stays unchanged.','small'),controls,result,code);
  preview();
  return box;
}

$('download').onclick=()=>{
  const lines=['My AI Discovery Lab | '+new Date().toISOString(),$('kind').textContent,$('verdict').textContent,
    'Based on JSON-LD only. Text matches are mentions, not proof of a claim.'];
  tests.forEach((t,i)=>{
    lines.push('',i?'LISTING B':'LISTING A',listings[i].source, ...t.result.map(r=>r.question+' — '+r.state+' ('+r.reason+')'),
      '',...t.facts.map(([k,v])=>k+' — '+(v||'Missing')),'','Next steps',
      ...t.fixes.map(f=>'[ ] '+f),'[ ] Check the selected offer against the storefront and retest after publishing.',t.preview||'');
  });
  if (!$('blind').hidden) lines.push('','Unbranded search prompt',promptText());
  lines.push('','https://www.myaidiscoverylab.com/');
  const a=el('a');
  a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
  a.download='product-discovery-'+new Date().toISOString().slice(0,10)+'.txt';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
};

function openExample() {
  if (location.hash==='#sample') $('demo').click();
}
window.addEventListener('hashchange',openExample);
window.addEventListener('load',openExample,{once:true});
