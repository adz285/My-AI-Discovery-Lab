const {chromium}=require(process.env.PW_PATH||'playwright-core'), fs=require('fs'),assert=require('assert').strict,root='http://127.0.0.1:4296';
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
const paths=['/',...Array.from(fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/www.myaidiscoverylab.com(\/[^.<>]+\/)\<\/loc>/g),m=>m[1])];
assert.equal(paths.length,13)
const titles=new Set(),descs=new Set()
for(const width of [320,390,430,768,1024,1440]){
const p=await b.newPage({viewport:{width,height:844},isMobile:width<768,hasTouch:width<768,reducedMotion:'reduce'})
p.setDefaultTimeout(2800)
let errs=[],sent=0
p.on('pageerror',e=>errs.push(e.message))
await p.route('**/*',async r=>{
const req=r.request(),url=new URL(req.url())
if(req.url()==='https://formspree.io/f/xdaldprq'){
 const body=req.postDataBuffer().toString()
 assert(body.includes('name="email"')&&body.includes('New project enquiry')&&body.includes('AI integration')&&body.includes('test@example.org')&&body.includes('pricing')&&body.includes('sample message'))
 sent++
 return r.fulfill({status:sent===1?500:200,json:{ok:true},headers:{'access-control-allow-origin':'*'}})
}
if(url.origin!==root)return r.abort()
if(paths.includes(url.pathname))return r.fulfill({contentType:'text/html',body:fs.readFileSync('.'+url.pathname+'index.html','utf8')})
return r.continue()
})
for(const path of paths){
 await p.goto(root+path);await p.evaluate(()=>document.fonts.ready)
 const d=await p.evaluate(()=>({title:document.title,desc:document.querySelector('[name="description"]').content,canonical:document.querySelector('link[rel=canonical]').href,w:document.documentElement.scrollWidth,h1:document.querySelectorAll('h1').length,ld:JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent),links:document.querySelectorAll('.directory a').length,form:document.querySelector('form').action,svc:document.querySelector('#service').value}))
 titles.add(d.title);descs.add(d.desc)
 assert(d.w<=width+1&&d.links===12&&d.h1===1&&d.canonical==='https://www.myaidiscoverylab.com'+path&&d.form==='https://formspree.io/f/xdaldprq'&&(path==='/'||d.svc),JSON.stringify(d))
}
assert.equal(titles.size,13);assert.equal(descs.size,13)
await p.goto(root)
const click=s=>p.locator(s).click()
if(width<=1020){await click('#menu');await click('#navigation a:first-child');assert.equal(await p.getAttribute('#menu','aria-expanded'),'false')}
await click('.watch')
for(let i=0;i<4;i++){assert.equal(await p.locator('.steps button').nth(i).getAttribute('aria-pressed'),'true');if(i===3)await p.fill('#stage textarea','sample');await click('#advance')}
await click('[data-source="garage-demo"]');assert.equal(await p.inputValue('[name=industry]'),'Garages')
for(let i=0;i<8;i++){
await p.selectOption('#sector',{index:i});await click('.bundle .action')
assert.equal(await p.inputValue('[name=industry]'),await p.inputValue('#sector'))
}
assert.equal(await p.locator('.project:visible').count(),3);await click('#expand');assert.equal(await p.locator('.project:visible').count(),8)
for(const a of await p.locator('.project').all()){
 await a.click()
 for(const mode of ['Mobile','Desktop']){
 await p.getByRole('button',{name:mode,exact:true}).click()
 await p.locator('.canvas img').evaluate(img=>img.decode())
 }
 await p.keyboard.press('Escape')
}
for(const button of await p.locator('.filters button').all()){await button.click();assert(await p.locator('.project:visible').count()>0)}
await click('#expand')
assert(!await p.evaluate(()=>window.gtag))
await click('#settings');await click('#accept')
for(let i=0;i<3;i++){await p.locator('.quick a').nth(i).click();await click('#offer-'+i+' .action');assert.equal(await p.inputValue('#service'),['Website design','Business automation','AI integration'][i])}
await p.fill('[name=name]','Example');await p.fill('[name=email]','test@example.org');await p.fill('[name=message]','sample message')
await click('form button');await p.waitForSelector('form [role=status]:has-text("retry")')
assert.equal(await p.inputValue('[name=message]'),'sample message')
await p.evaluate(()=>{const f=document.querySelector('form');f.requestSubmit();f.requestSubmit()})
await p.waitForSelector('.received:visible');assert.equal(sent,2)
assert.equal(await p.evaluate(()=>window.dataLayer.filter(a=>a[1]==='generate_lead').length),1)
await click('.received a')
assert(await p.isVisible('form'))
if(width===390)for(const id of ['sample','checker','method','offers','report','proof','faq','scan']){
 await p.goto(root+'/#'+id);await p.waitForURL('**/checker.html#'+(id==='report'?'sample':id))
}
assert.deepEqual(errs,[])
console.log('PASS',width,paths.length)
await p.close()
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
