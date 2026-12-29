'use strict';
function interactive(s,full){
 let ls=s.lessons.filter(l=>full||l.free);
 let sections=ls.map((l,i)=>'<section '+(i?'hidden':'')+'><small>'+two(i+1)+' / '+two(ls.length)+' &nbsp; · &nbsp; '+clock(l.start)+' – '+clock(l.end)+'</small><h2>'+esc(l.title)+'</h2><p>'+esc(l.text)+'</p><h3>'+esc(l.q)+'</h3>'+choices(l,i).map(t=>'<button class="opt" data-solution="'+(t===l.right)+'">'+esc(t)+'</button>').join('')+'<p role="status"></p><div hidden><label>'+esc(l.task)+'<textarea rows="5" placeholder="Make a note of your answer"></textarea></label><button class="advance">'+(i===ls.length-1?'Finish':'Next lesson →')+'</button></div></section>').join('');
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(s.name)+'</title><style>body{margin:auto;padding:6vw;max-width:740px;background:#f4f6f2;color:#123833;font:17px/1.5 system-ui}section,article{padding:6%;background:white;border-radius:18px}header{background:#113e3e;color:white;border-radius:18px;padding:5%;margin-bottom:18px}h1,h2{margin:.4em 0;line-height:1.17;letter-spacing:-.03em}button,textarea{display:block;padding:14px;font:inherit;text-align:left;width:100%;box-sizing:border-box;border-radius:8px;border:1px solid #adbfbe;margin:12px 0;background:white;color:inherit}button{cursor:pointer}button:hover,button[aria-pressed=true]{background:#daf4ec}button.advance,button.print{background:#125949;color:white}small{letter-spacing:.07em}article p{white-space:pre-wrap}*{overflow-wrap:anywhere}@media print{button{display:none}}</style><header><small>COURSE STUDIO &nbsp; / &nbsp; '+(full?'WORKSHOP':'FREE INTRODUCTION')+'</small><h1>'+esc(s.name)+'</h1>'+esc(s.audience)+'</header><main>'+sections+'<article hidden><h2>Course complete</h2><b>'+ls.length+' knowledge checks passed</b><div></div><button class="print">Print or save your notes as PDF</button></article></main><p><small>Offline practice · Your notes stay in this tab. Save before leaving.</small></p><script>'+ '('+runLearner.toString()+')()</script></html>'
}
function runLearner(){
 let notes=document.querySelector('article div');
 for(let s of document.querySelectorAll('section')){
 const options=s.querySelectorAll('.opt'),status=s.querySelector('[role=status]');
 for(let b of options)b.onclick=()=>{
 let ok=b.dataset.solution==='true';for(let o of options)o.setAttribute('aria-pressed',o===b?'true':'false');
 s.querySelector('div').hidden=!ok;
 status.textContent=ok?'Correct. Now try the exercise.':'Try again. Which detail in the passage supports your choice?'};
 s.querySelector('.advance').onclick=()=>{let h=document.createElement('h3'),p=document.createElement('p');h.textContent=s.querySelector('h2').textContent;p.textContent=s.querySelector('textarea').value||'No notes entered.';notes.append(h,p);s.hidden=true;s.nextElementSibling.hidden=false;window.scrollTo(0,0)}
 }
 document.querySelector('.print').onclick=()=>window.print()
}
