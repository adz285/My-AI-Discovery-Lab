'use strict';
function save(content,name,type='text/plain;charset=utf-8'){
 let url=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type})),a=document.createElement('a');a.download=name;a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function when(t){return two(Math.floor(t/3600))+':'+two(Math.floor(t/60)%60)+':'+two(Math.floor(t%60))+'.'+String(Math.floor(t*1000)%1000).padStart(3,'0')}
function captions(ls){return 'WEBVTT\n\n'+ls.map(l=>{let words=l.text.replace(/-->/g,'→').trim().split(/\s+/),n=Math.max(1,Math.min(Math.ceil(words.length/12),Math.floor((l.end-l.start)/1.6))),dt=(l.end-l.start)/n;return Array.from({length:n},(_,i)=>when(l.start+i*dt)+' --> '+when(l.start+(i+1)*dt)+'\n'+esc(words.slice(Math.floor(i*words.length/n),Math.floor((i+1)*words.length/n)).join(' '))).join('\n\n')}).join('\n\n')+'\n'}
function workbook(s,ls=s.lessons,notes={}){
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(s.name)+' • Workbook</title><style>body{font:17px/1.55 system-ui;color:#123533;margin:auto;padding:6%;max-width:780px}section{break-before:page;border-top:3px solid #117363;margin-top:28px}strong{color:#155f55}textarea{box-sizing:border-box;padding:14px;width:100%;border:1px solid #95afae;min-height:155px;font:inherit}pre{white-space:pre-wrap;font:inherit}small{letter-spacing:.1em} @media print{button,textarea{display:none}pre{min-height:160px;border:1px solid #ccc}}</style><small>COURSE STUDIO • WORKBOOK</small><h1>'+esc(s.name)+'</h1><p>'+esc(s.audience)+' · '+esc(s.source)+'</p><p>Use your browser’s Print command to save your answers as PDF before leaving.</p>'+ls.map((l,i)=>'<section><p><strong>'+two(i+1)+' / '+(l.free?'Free lesson':'Workshop')+' · '+clock(l.start)+' – '+clock(l.end)+'</strong></p><h2>'+esc(l.title)+'</h2><p>'+esc(l.text)+'</p><b>'+esc(l.q)+'</b><ol>'+choices(l,i).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><label>'+esc(l.task)+'<textarea>'+esc(notes[s.lessons.indexOf(l)]||'')+'</textarea></label><pre hidden></pre></section>').join('')+'<script>window.onbeforeprint=()=>document.querySelectorAll("textarea").forEach(t=>{t.nextElementSibling.textContent=t.value;t.nextElementSibling.hidden=false});window.onafterprint=()=>document.querySelectorAll("pre").forEach(t=>t.hidden=true)</script></html>'
}
function choices(l,i){let a=[l.a,l.b];a.splice((i*2+1)%3,0,l.right);return a}
async function slides(s){
 const p=new PptxGenJS();p.layout='LAYOUT_WIDE';p.title=s.name;p.author='Course Studio';
 function add(k,title,detail,foot,dark=false){
 let b=p.addSlide();b.background={color:dark?'103F3F':'F8FAF7'};
 let txt=(str,y,h,size,color,bold=false)=>b.addText(str,{fontFace:'Aptos',x:.88,y,w:11.45,h,fontSize:size,bold,color,margin:0,fit:'shrink',valign:'middle',breakLine:false});
 txt(k,.57,.45,15,dark?'D5F990':'15604F',true);txt(title,1.35,1.65,title.length>62?29:39,dark?'FFFFFF':'113B36',true);txt(detail,3.22,2.35,detail.length>220?18:23,dark?'EFF9F5':'294845');txt(foot,6.42,.64,13,dark?'D5F990':'15604F')
 }
 add('COURSE STUDIO   /   TRAINER DECK',s.name,s.audience,s.source,true);
 s.lessons.forEach((l,i)=>{add(two(i+1)+'   /   '+(l.free?'FREE LESSON':'WORKSHOP'),l.title,words(l.text,62),'Source   '+clock(l.start)+' – '+clock(l.end)+'    •    '+words(l.task,17));add('KNOWLEDGE CHECK   /   '+two(i+1),l.q,choices(l,i).map((a,n)=>String.fromCharCode(65+n)+'    '+a).join('\n'),'Discussion   /   '+words(l.task,19),true)});
 return p.write({outputType:'blob'})
}
function table(rows){return '\uFEFF'+rows.map(row=>row.map(v=>{let s=String(v);return '"'+(/^[\s\u0000-\u001f]*[=+@-]/.test(s)?"'":'')+s.replace(/"/g,'""')+'"'}).join(',')).join('\r\n')}
function project(s){return JSON.stringify({...s,notes:{},answers:{},paid:false,learner:'new'},null,2)}
async function pack(s){
 let z=new JSZip(),ls=s.lessons,approved=ls.every(l=>l.ok);
 z.file('READ ME.txt',(approved?'All lessons marked reviewed locally':'DRAFT • trainer review still required')+'\nIndependent planning materials. No direct import, messages, access changes or payments. Map fields and test on staging. Source media and learner answers excluded. Check captions, permissions, accessibility and timings before release.\n\nWordPress / Elementor: free signup and workshop outline in landing.html. LearnDash: map the rows in order, configure access in staging, add lesson clips separately, and check the quiz key. BuddyBoss: use the discussion prompts after moderation. Zoho: map consent, enrolment and completion states before enabling any workflow. Never treat completion as marketing consent.');
 z.file('free-lesson.html',interactive(s,false));z.file('workshop.html',interactive(s,true));z.file('project.json',project(s));z.file('workbook.html',workbook(s));z.file('free-workbook.html',workbook(s,ls.filter(l=>l.free)));z.file('trainer-deck.pptx',await slides(s));z.file('captions.vtt',captions(ls));z.file('landing.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>'+esc(s.name)+'</title><style>body{max-width:620px;margin:7% auto;font:18px/1.6 system-ui;color:#113d38;padding:20px}</style>'+landing(s)+'</html>');
 z.file('LearnDash-mapping.csv',table([['Course','Order','Access','Lesson','Start (seconds)','End (seconds)','Source text','Review','Question','Correct','Alternative 1','Alternative 2','BuddyBoss prompt'],...ls.map((l,i)=>[s.name,i+1,l.free?'Free':'Workshop',l.title,l.start,l.end,l.text,l.ok?'Reviewed':'Draft',l.q,l.right,l.a,l.b,l.task])]));
 z.file('Zoho-workflow.csv',table([['Trigger','Draft subject','Draft body','Rule'],...(s.emails||mails(s)).map((r,i)=>[...r,['Requested free access','Only if opted in and not enrolled','Only on verified purchase','Only after workshop completion'][i]])]));
 return z.generateAsync({type:'blob'})
}
function landing(s){return '<small>ON DEMAND · '+esc(s.audience)+'</small><h2>'+esc(s.name)+'</h2><p>'+esc(teaser(s.lessons.find(l=>l.free).text))+'</p>'+[true,false].map(f=>'<h3>'+(f?'Start for free':'Continue in the paid workshop')+'</h3><ul>'+s.lessons.filter(l=>l.free===f).map(l=>'<li>'+esc(l.title)+'</li>').join('')+'</ul>').join('')}
