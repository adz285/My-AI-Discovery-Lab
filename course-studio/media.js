'use strict';
let speechModel;
async function transcribe(file,report){
 if(!file)throw Error('Choose an English audio or video file first.');
 if(file.size>150*1024**2)throw Error('Use a recording under 150 MB, or import its captions instead.');
 let audio,ctx=new OfflineAudioContext(1,16000,16000);
 report('Reading the audio track…');
 try{audio=await ctx.decodeAudioData(await file.arrayBuffer())}catch{throw Error('This browser cannot decode the audio track. Try WAV, MP3 or a transcript.')}
 if(audio.duration>601)throw Error('Choose an excerpt under 10 minutes, or use captions for longer events.');
 if(!window.Vosk)await new Promise((resolve,reject)=>{let a=document.createElement('script');a.src='vosk.js';a.onload=resolve;a.onerror=()=>reject(Error('Speech engine unavailable. Use captions instead.'));document.head.append(a)});
 report('Loading English speech model (41 MB on first use)…');
 if(!speechModel)speechModel=await Vosk.createModel(new URL('english.tar.gz',location.href).href,-1).catch(()=>{throw Error('Could not load the speech model. Please check your connection or use captions.')});
 let rec=new speechModel.KaldiRecognizer(16000);rec.setWords(true);
 let stream=audio.getChannelData(0),ticks=[],idx=0;
 try{return await new Promise((resolve,reject)=>{
 let timer=setTimeout(()=>reject(Error('Speech recognition timed out. Try a shorter excerpt.')),240000);
 function send(){
 if(idx>=stream.length){idx=Infinity;rec.retrieveFinalResult();return}
 const chunk=stream.slice(idx,idx+64000);idx+=chunk.length;
 report('Transcribing on this device · '+Math.round(100*idx/stream.length)+'%');rec.acceptWaveformFloat(chunk,16000)}
 rec.on('error',()=>{clearTimeout(timer);reject(Error('Audio recognition failed. Add a transcript instead.'))});
 rec.on('partialresult',send);
 rec.on('result',msg=>{
 if(msg.result?.result)ticks.push(...msg.result.result);
 if(idx!==Infinity){send();return}
 clearTimeout(timer);if(ticks.length<10){reject(Error('Fewer than ten words recognised. Check the speech or add your own text.'));return}
 let n=Math.min(200,Math.max(2,Math.ceil(ticks.length/15))),c=[];
 for(let i=0;i<n;i++){let a=ticks.slice(Math.floor(i*ticks.length/n),Math.floor((i+1)*ticks.length/n));c.push(when(a[0].start)+' --> '+when(a.at(-1).end)+'\n'+a.map(t=>t.word).join(' '))}
 resolve(c.join('\n\n'))});send()})}finally{rec.remove()}
}
function mediaInfo(url){return new Promise((resolve,reject)=>{let v=document.createElement('video');v.preload='metadata';v.onloadedmetadata=()=>{if(Number.isFinite(v.duration)&&v.duration>0)resolve(v.duration);else reject(Error('Missing duration. Try MP4, WAV or MP3.'))};v.onerror=()=>reject(Error('This browser cannot play the file. Use H.264 MP4, WebM, WAV or MP3.'));v.src=url})}
let frame=0,stopAt=0,playing=false,current=0,clipRecorder=null,clipChunks=[],clipEnd=0;
function stopPlay(){cancelAnimationFrame(frame);playing=false;el('video')?.pause();if(el('play'))el('play').innerHTML=icon('play');if(clipRecorder?.state==='recording')clipRecorder.stop()}
function tick(){
 let c=el('art'),v=el('video');if(!c)return;
 if(playing){current=v?v.currentTime:(performance.now()-stopAt)/1000;if(current>=clipEnd||v?.ended){current=clipEnd;stopPlay()}}
 if(s.kind==='sample')paint(c,current);else if(!v||!v.videoWidth)drawStill(c,s.lessons[sel],sel);
 el('clock').textContent=clock(current)+' / '+clock(clipEnd);el('seek').value=current;
 if(playing)frame=requestAnimationFrame(tick)
}
function seek(t){current=t;stopAt=performance.now()-current*1000;let v=el('video');if(v)v.currentTime=t;cancelAnimationFrame(frame);tick()}
async function togglePlay(){
 if(playing){stopPlay();return}
 let v=el('video');if(current>=clipEnd-.04)seek(+el('seek').min);
 if(v)await v.play();stopAt=performance.now()-current*1000;playing=true;el('play').innerHTML=icon('pause');tick()
}
function initPlayer(){
 let c=el('art');if(!c)return;
 let l=s.lessons[sel],v=el('video');clipEnd=l.end;el('seek').min=l.start;el('seek').max=l.end;el('seek').oninput=e=>seek(+e.target.value);
 if(v){v.src=mediaURL;v.onloadedmetadata=()=>{v.hidden=!v.videoWidth;v.currentTime=current};v.onended=()=>{stopPlay();tick()}}
 seek(l.start);document.fonts.ready.then(()=>{if(el('art')===c&&!playing)tick()})
}
async function recordClip(){
 if(!window.VideoEncoder||!window.WebMMuxer)throw Error('Please use current desktop Chrome or Edge for WebM export.');
 let l=s.lessons[sel],v=el('video'),duration=l.end-l.start,button=el('clip');
 if(duration>120)throw Error('Trim the selection to two minutes or less for a clip.');
 stopPlay();clipRecorder={cancel:false};let ce,ae,problem;
 try{
 let audio=null;
 if(v){
 if(!v.readyState)throw Error('Wait for the source to load.');
 button.textContent='Reading audio…';
 try{let ac=new OfflineAudioContext(1,48000,48000);let sound=await ac.decodeAudioData(await (await fetch(mediaURL)).arrayBuffer());audio=sound.getChannelData(0)}catch(e){if(!v.videoWidth)throw Error('Cannot read this audio format.')}
 }
 let canvas=document.createElement('canvas'),W=canvas.width=960,H=canvas.height=540,fps=12,ts=1e6/fps;
 let g=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),out=new WebMMuxer.ArrayBufferTarget(),mux=new WebMMuxer.Muxer({target:out,video:{codec:'V_VP8',width:W,height:H,frameRate:fps},...(audio?{audio:{codec:'A_OPUS',numberOfChannels:1,sampleRate:48000}}:{}),firstTimestampBehavior:'offset'});
 ce=new VideoEncoder({output:(ch,m)=>mux.addVideoChunk(ch,m),error:e=>problem=e});
 ce.configure({codec:'vp8',width:W,height:H,bitrate:1400000,framerate:fps,hardwareAcceleration:'prefer-software'});
 if(audio){
 ae=new AudioEncoder({output:(ch,m)=>mux.addAudioChunk(ch,m),error:e=>problem=e});ae.configure({codec:'opus',sampleRate:48000,numberOfChannels:1,bitrate:64000});
 }
 let t=0;for(let i=0;i<Math.ceil(duration*fps);i++){
 if(clipRecorder.cancel)throw Error('Export cancelled.');
 if(problem)throw problem;
 let pos=l.start+i/fps;button.textContent='Cancel · '+Math.floor(i*100/(duration*fps))+'%';
 if(v?.videoWidth){
 if(Math.abs(v.currentTime-pos)>.0001||v.seeking)await new Promise((resolve,reject)=>{let timeout=setTimeout(()=>reject(Error('Unable to seek this file.')),6000);v.addEventListener('seeked',()=>{clearTimeout(timeout);resolve()},{once:true});v.currentTime=pos});
 let r=Math.min(W/v.videoWidth,H/v.videoHeight),w=v.videoWidth*r,h=v.videoHeight*r;g.fillStyle='#0d2827';g.fillRect(0,0,W,H);g.drawImage(v,(W-w)/2,(H-h)/2,w,h)
 }else if(s.kind==='sample')paint(canvas,pos);else drawStill(canvas,l,sel);
 let frame=new VideoFrame(canvas,{timestamp:Math.round(i*ts),duration:Math.round(ts)});ce.encode(frame,{keyFrame:i%36===0});frame.close();
 if(audio)while(t<Math.min(duration*48000,(i+1)*48000/fps)){
 let start=Math.floor(l.start*48000)+t,data=new Float32Array(960);data.set(audio.subarray(start,Math.min(start+960,Math.floor(l.end*48000))));let a=new AudioData({format:'f32',sampleRate:48000,numberOfFrames:960,numberOfChannels:1,timestamp:Math.round(t/48000*1e6),data});ae.encode(a);a.close();t+=960}
 if(i%6===0||ce.encodeQueueSize>10)await new Promise(r=>setTimeout(r,8));
 while(ce.encodeQueueSize>12&&!problem)await new Promise(r=>setTimeout(r,12))
 }
 await ce.flush();if(ae)await ae.flush();if(problem)throw problem;mux.finalize();if(out.buffer.byteLength<1024)throw Error('Could not encode clip.');
 save(new Blob([out.buffer],{type:'video/webm'}),'lesson-'+two(sel+1)+'.webm');toast('Clip exported · WebM')
 }finally{if(ce&&ce.state!=='closed')ce.close();if(ae&&ae.state!=='closed')ae.close();button.textContent='Save clip';clipRecorder=null;seek(l.start)}
}
