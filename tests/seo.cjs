const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require(process.env.PW_PATH||'playwright-core')
const live='https://www.myaidiscoverylab.com',root=process.env.SEO_ROOT||'http://127.0.0.1:4289'
;(async()=>{
const urls=[...(await (await fetch(root+'/sitemap.xml')).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1].slice(live.length))
assert(urls.includes('/lancashire.html'))
const b=await chromium.launch({channel:'chrome'})
try{
const errors=[],refs=new Set(),ids={},titles=new Set(),descs=new Set()
for(const width of [360,1440]){
const jobs=urls.slice()
await Promise.all(Array.from({length:3},async()=>{
const p=await b.newPage({viewport:{width,height:840},reducedMotion:'reduce'})
p.on('pageerror',e=>errors.push(e.message))
await p.route('**/*',r=>r.request().url().startsWith(root+'/')?r.continue():r.abort())
while(jobs.length){
const path=jobs.shift(),res=await p.goto(root+path)
assert.equal(res.status(),200,path)
assert.equal(res.url(),root+path)
assert(!/noindex/i.test(res.headers()['x-robots-tag']||''))
const d=await p.evaluate(()=>({
title:document.title,desc:document.querySelector('meta[name=description]')?.content,
canonical:document.querySelector('link[rel=canonical]')?.href,robots:document.querySelector('meta[name=robots]')?.content,
schemas:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent).name),
h:document.querySelectorAll('h1').length,w:document.documentElement.scrollWidth,
ids:[...document.querySelectorAll('[id]')].map(e=>e.id),refs:[...document.links].filter(e=>e.origin===location.origin).map(e=>e.pathname+e.hash)
}))
if(!d.title||!d.desc||d.canonical!==live+path||d.h!==1||d.w>width+1||/noindex/i.test(d.robots))errors.push([path,d.title,d.desc,d.canonical,d.h,d.w])
titles.add(d.title);descs.add(d.desc);ids[path]=d.ids;d.refs.forEach(x=>refs.add(x))
}
await p.close()
}))
}
for(const ref of refs){
const [path,id]=ref.split('#')
if(!ids[path]){if(!(await fetch(root+path,{method:'HEAD'})).ok)errors.push(ref)}
else if(id&&!ids[path].includes(id))errors.push(ref)
}
console.log(urls.length,titles.size,descs.size,refs.size,errors)
assert.deepEqual(errors,[]);assert.equal(titles.size,urls.length);assert.equal(descs.size,urls.length)
for(const choice of ['decline','accept','withdraw']){
const p=await b.newPage()
let posts=[],tags=0
await p.route('**/*',r=>{
const req=r.request()
if(req.url().startsWith(root+'/'))return r.continue()
if(req.url().includes('googletagmanager.com'))tags++
if(req.url().startsWith('https://formspree.io/')){
posts.push(req.postDataBuffer().toString())
return r.fulfill({status:posts.length===1?500:200,json:{ok:true},headers:{'access-control-allow-origin':'*'}})
}
return r.abort()
})
await p.goto(root+'/lancashire.html?utm_source=linkedin&utm_campaign=north_west&utm_medium=social&utm_content=guide')
assert.equal(tags,0)
await p.click('[data-choice='+(choice==='decline'?'decline':'accept')+']')
await p.click('a[href="/website-design/"]')
if(choice==='withdraw'){await p.click('#settings');await Promise.all([p.waitForNavigation(),p.click('#decline')])}
const leads=()=>p.evaluate(()=>window.dataLayer?.filter(x=>x[1]==='generate_lead').length||0)
await p.fill('[name=name]','Example');await p.fill('[name=email]','test@example.org');await p.fill('[name=message]','sample message')
await p.click('form button');await p.waitForSelector('form [role=status]:has-text("retry")')
assert.equal(await leads(),0);await p.click('form button');await p.waitForSelector('.received:visible')
assert.equal(await leads(),Number(choice==='accept'))
assert.equal(posts.length,2)
for(const body of posts)assert.equal((body.match(/name="utm_/g)||[]).length,choice==='accept'?4:0)
assert.equal(tags>0,choice!=='decline')
console.log('PASS',choice)
await p.close()
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
