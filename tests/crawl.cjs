const {chromium}=require(process.env.PW_PATH||'playwright-core'),fs=require('fs'),root='http://127.0.0.1:4296',v=require('../vercel.json')
const staticPages=fs.readdirSync('.',{recursive:true}).filter(f=>!f.includes('node_modules')&&f.endsWith('.html')).map(f=>'/'+f.replaceAll('\\','/').replace(/index.html$/,''))
const pages=[...staticPages,...v.rewrites.map(x=>x.source)]
const errors=[],external=new Set(),results=[],refs=[],ids={},assets=new Set()
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
for(const width of [390,1440]){
const jobs=[...pages]
await Promise.all(Array.from({length:4},async()=>{
const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce',isMobile:width<500,hasTouch:width<500})
let key
p.on('pageerror',e=>errors.push([key,e.message.slice(0,100)]))
p.on('response',r=>{if(r.status()>=400)errors.push([key,r.url(),r.status()])})
await p.route('**/*',r=>r.request().url().startsWith(root+'/')?r.continue():r.abort())
while(jobs.length){
key=jobs.shift()
try{
const response=await p.goto(root+key,{timeout:10000})
const d=await p.evaluate(async()=>{
const imgs=Array.from(document.images).filter(i=>i.src);for(let i of imgs)i.loading='eager'
await Promise.all(imgs.map(i=>i.decode().catch(()=>{})))
await document.fonts.ready
return {img:imgs.length,bad:imgs.filter(i=>!i.naturalWidth).map(i=>i.src.slice(0,100)),wide:document.documentElement.scrollWidth-innerWidth,title:document.title,name:/\badeel\b/i.test(document.title+' '+document.body.innerText),links:Array.from(document.links,a=>a.href),ids:Array.from(document.querySelectorAll('[id]'),e=>e.id),h1:document.querySelectorAll('h1').length}
})
const {links,ids:targets,...info}=d
if(key.startsWith('/hiautoservices/')){
 for(const tag of new Set(links.filter(l=>l.startsWith(root+key+'#')).map(l=>new URL(l).hash).filter(Boolean))){
  if(targets.includes(tag.slice(1)))continue
  await p.evaluate(tag=>location.hash=tag,tag)
  await p.waitForFunction(({tag,classic})=>document.querySelector(classic?'#view':'#classic')?.hash===tag&&document.querySelector(classic?'#content':'#main')?.innerText.trim().length,{tag,classic:key.includes('classic')},{timeout:2000})
 }
}
if(d.bad.length||d.wide>1||d.name||!d.title||response.status()!=200)errors.push([key,width,info])
ids[key]=targets
if(width===390)for(const link of links){
const u=new URL(link)
if(![root,'https://www.myaidiscoverylab.com','https://myaidiscoverylab.com'].includes(u.origin)){external.add(link);continue}
const target=pages.includes(u.pathname)?u.pathname:u.pathname.replace(/index.html$/,'')
if(u.hash.length>1)refs.push([key,target,decodeURIComponent(u.hash.slice(1))])
if(!pages.includes(target))assets.add(u.pathname+u.search)
}
results.push({key,width,...info})
}catch(e){errors.push([key,e.message.slice(0,120)])}
}
await p.close()
}))
}
for(const [page,path,id] of refs)if(!ids[path]?.includes(id)&&!page.startsWith('/hiautoservices/')&&!(path==='/'&&/^(sample|checker|method|offers|report|proof|faq|scan)$/.test(id)))errors.push([page,path,id])
for(const url of [...assets,...v.redirects.map(r=>r.source)])if(!(await fetch(root+url)).ok)errors.push(['asset',url])
console.log({pages:pages.length,renders:results.length,images:results.reduce((s,x)=>s+x.img,0),anchors:refs.length,assets:assets.size,external:external.size,errors:errors.length,examples:errors.slice(0,8)})
if(process.env.AUDIT_PATH)fs.writeFileSync(process.env.AUDIT_PATH,JSON.stringify({results,errors,external:[...external]},null,2))
if(errors.length)process.exitCode=1
}finally{await b.close()}
})()
