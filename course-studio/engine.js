'use strict';
const el=s=>document.getElementById(s),esc=x=>String(x??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a])),two=n=>String(n).padStart(2,'0'),clock=t=>[Math.floor(t/3600)||null,Math.floor(t/60)%60,Math.floor(t%60)].filter(n=>n!==null).map(two).join(':'),duration=s=>s.at(-1).end;
const sample=[
 ['Read the signal','An existing investor has stopped hiring. What do you do before calling it a problem? A vacancy count is a signal, not an explanation. Check whether the recruitment plan has changed.','What should you establish before treating a hiring pause as a risk?','Whether the recruitment plan has changed','The cost of an incentive','What the press will say','Write one neutral question about the hiring pause.'],
 ['Ask a better question','Northbank Works planned a second shift. Ask what has changed since the last conversation. The site lead says the last bus leaves before the shift ends.','Which detail changes your next question?','The last bus leaves too early','The building has a large car park','The company has a website','Write a follow-up that tests the transport issue without promising a fix.'],
 ['Check the evidence','Separate what the employer reported from what you can verify. Compare the shift finish with the published timetable and ask which stops staff actually need.','What should you compare first?','Shift finish and the timetable','Regional growth and exports','Rent and turnover','List two sources you could check and one fact still missing.'],
 ['Agree the next step','Ask permission before sharing the case. Agree who will check evening routes with the operator and give the investor a date for your next update.','What should an action record include?','A named owner and an update date','A promise of a new service','A full list of staff addresses','Draft one action with an owner, permission boundary and deadline.'],
 ['Close the loop','Call back on the agreed date even if the answer is still pending. Explain what has been checked, what remains open and when you will speak again.','What if the operator has yet to answer?','Update the investor as agreed','Wait until the next annual survey','Record the case as resolved','Write the update you would give if you had no decision yet.'],
 ['Test the outcome','An extra bus does not prove the shift is viable. Ask the employer whether workers can now reach the site and whether the second shift went ahead.','Which evidence tests the outcome?','The employer confirms the shift went ahead','A meeting took place','An email was opened','Choose one outcome measure and a date to check it.']
];
function lesson(title,text,start,end,q,right,a,b,task,free){return {title,text,start,end,q,right,a,b,task,free,ok:false}}
function example(){return {name:'Investor aftercare',audience:'Investment promotion teams',source:'Northbank Works · fictional case',kind:'sample',length:90,lessons:sample.map(([title,text,...rest],i)=>lesson(title,text,i*15,(i+1)*15,...rest,i===0)),notes:{},answers:{},learner:'new',paid:false,emails:null}}
const stop=new Set('should could more that this than have from when where your them about will would which there have been with they same first after then before using were into over their what each some very shall also next those want know time these does make need being just because most uses well another going must only much other again really while between something through here going take back every still like little course section into good many such the and for you are how one our out can all any not use has but she who was two get its why now did had ask his yes see today let without lets'.split(' '));
function tokens(s){return s.toLowerCase().match(/[\p{L}\d][\p{L}\d-]{2,}/gu)?.filter(t=>!stop.has(t))||[]}
function words(s,n=9){let q=s.trim().split(/\s+/);return q.length<=n?s:q.slice(0,n).join(' ')+'…'}
function seconds(s){return s.replace(',','.').split(':').reduce((v,i)=>v*60+Number(i),0)}
function cues(raw,len){
 if(raw.length>180000)throw Error('Use an excerpt below 180,000 characters.');
 const lines=raw.replace(/^\uFEFF/,'').replace(/\r/g,'').trim().split('\n'),arr=[];
 let last=-1,hasCues=false;
 for(let i=0;i<lines.length;i++){
 let m=lines[i].match(/^(\d{1,3}:\d\d(?::\d\d)?(?:[.,]\d{1,3})?)\s*-->\s*(\d{1,3}:\d\d(?::\d\d)?(?:[.,]\d{1,3})?)/);
 if(m){hasCues=true;let start=seconds(m[1]),end=seconds(m[2]),z=[];while(lines[i+1]?.trim()&&!lines[i+1].includes('-->'))z.push(lines[++i]);let text=z.join(' ').replace(/<[^>]*>/g,'').trim();if(!text)continue;
 if(start<last||end<=start||end>86400||len&&end>len+0.25)throw Error('Check caption order, end times and media length. Use one non-overlapping caption track.');
 last=end;arr.push({start,end:len?Math.min(end,len):end,text})}}
 if(hasCues||raw.includes('-->')){if(arr.length<2)throw Error('Add at least two timed captions. Put each caption on a new line under its time range.');return arr}
 const list=lines.flatMap(l=>l.trim().match(/[^.!?]+[.!?]*\s*/g)||[]).map(a=>a.trim()).filter(Boolean);
 if(list.length<2)throw Error('Please add at least two sentences or paragraphs to split into lessons.');
 let size=list.join('').length,t=0;return list.map(text=>{let start=t;t+=text.length/size*(len||Math.max(8,raw.split(/\s+/).length/2.35));return {text,start,end:t}})
}
// Extractive text ranking. No LLM calls or generated citations.
function rank(units){
 let freq=new Map(),sets=units.map(u=>new Set(tokens(u.text)));for(let set of sets)for(let t of set)freq.set(t,(freq.get(t)||0)+1);
 const score=i=>[...sets[i]].reduce((s,t)=>s+Math.log(1+freq.get(t)),0)/Math.sqrt(1+sets[i].size);
 const sorted=units.map((u,i)=>({u,v:score(i)})).sort((a,b)=>b.v-a.v);
 return sorted[0].u.text
}
function compile(raw,n,len){
 let rows=cues(raw,len);if(rows.length>3600||raw.trim().split(/\s+/).length<10)throw Error('Use 10 or more words and up to 3,600 captions.');
 n=Math.min(n,rows.length);const out=[];
 for(let i=0;i<n;i++){
 let group=rows.slice(Math.floor(i*rows.length/n),Math.floor((i+1)*rows.length/n)),text=group.map(u=>u.text).join(' '),key=rank(group),terms=tokens(key).sort((a,b)=>b.length-a.length),term=terms[0];
 let title=words(key.replace(/[.!?]+$/,''),7),right=words(key,26),q='Which point comes from this section?',other=rows.filter(u=>!group.includes(u)).map(u=>words(u.text,26)).filter(t=>!text.includes(t.replace(/…$/,''))&&t!==right);
 let distract=[...new Set(other)].slice(0,2);
 if(term&&distract.length<2){
 let opts=[...new Set(tokens(raw).filter(t=>!key.toLowerCase().includes(t)))];if(opts.length>1){q='Complete the source line: “'+key.replace(new RegExp('\\b'+term+'\\b','i'),'_____')+'”';right=term;distract=opts.slice(0,2)}}
 if(distract.length<2)throw Error('These passages are too similar for a meaningful quiz. Add distinct examples or more detail.');
 out.push(lesson(title,text,group[0].start,group.at(-1).end,q,right,...distract,'Apply “'+title+'” to a case you work on. Describe your next step and how you would check the result.',!i))}
 return out
}
function teaser(text){let t=text.match(/[^.!?]+[.!?]+/g)?.filter(a=>a.trim().length>0);if(!t?.length)return text.length<230?text:'Explore the opening example, then apply it to your own work.';return t.slice(0,2).join('').trim().length<=240?t.slice(0,2).join('').trim():t[0].trim().length<=240?t[0].trim():'Explore the opening example, then apply it to your own work.'}
function mails(s){let f=s.lessons.filter(l=>l.free),p=s.lessons.filter(l=>!l.free);return [
 ['Interest registered','Your first lesson in '+s.name,'Thanks for joining us. Start with “'+f[0].title+'”. '+teaser(f[0].text)+'\n\nOpen your free lesson and try the question at the end.'],
 ['Free lesson complete','Try this with your team',f.at(-1).task+'\n\nThe full workshop takes this further with “'+p[0].title+'”. Have a look at the outline to see if it fits your work.'],
 ['Paid enrolment','Your workshop is ready','Welcome to '+s.name+'. Start with “'+p[0].title+'”. Open the workbook before you begin so you can record your decisions as you go.'],
 ['Workshop complete','What changed after the workshop?',s.lessons.at(-1).task+'\n\nReply with one change you made and one thing you still need to check.']
]}
function validate(l,duration){if(['title','text','task','q','right','a','b'].some(k=>!l[k]?.trim()))throw Error('Complete every lesson field first.');if(new Set([l.right,l.a,l.b].map(t=>t.toLowerCase().trim())).size<3)throw Error('Give each answer a different value.');if(!(l.start>=0&&l.end>l.start&&l.end<=duration+.001))throw Error('Keep the clip within the source and end after the start.')}
function band(ls){if(!ls.some(l=>l.free)||!ls.some(l=>!l.free))throw Error('Keep at least one free lesson and one workshop lesson.')}
function validateProject(s){if(!s||!['sample','media','text'].includes(s.kind)||!Array.isArray(s.lessons)||s.lessons.length<2||s.lessons.length>10||![s.name,s.audience,s.source].every(v=>typeof v==='string'&&v.length>0&&v.length<=180)||!Number.isFinite(s.length)||s.length<=0||s.length>86400)throw Error('This is not a valid Course Studio project.');band(s.lessons);for(let l of s.lessons){validate(l,s.length);if(typeof l.free!=='boolean'||typeof l.ok!=='boolean'||!Number.isFinite(l.start)||!Number.isFinite(l.end))throw Error('Invalid lesson.')}if(s.emails&&(!Array.isArray(s.emails)||s.emails.length!==4||s.emails.some(m=>m.length!==3||!m.every(x=>typeof x==='string'))))throw Error('Invalid email drafts.');return s}
