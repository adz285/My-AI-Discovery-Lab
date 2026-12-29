'use strict';
// Original city illustration. A repeatable isometric projection keeps the skyline stable as the camera moves.
function city(){
 const c=document.createElement('canvas');c.width=1540;c.height=920;
 let g=c.getContext('2d'),seed=162,r=()=>((seed=seed*16807%2147483647)/2147483647);
 const p=(x,y,z=0)=>[860+(x-y)*44,30+(x+y)*21-z];
 function poly(color,...a){g.fillStyle=color;g.beginPath();for(let v of a)g.lineTo(...v);g.closePath();g.fill()}
 function tile(x,y,w,h,z,col){poly(col,p(x,y,z),p(x+w,y,z),p(x+w,y+h,z),p(x,y+h,z))}
 g.fillStyle='#103f43';g.fillRect(0,0,c.width,c.height);
 for(let i=-19;i<39;i++)for(let j=-18;j<39;j++){
 let a=i+j;if(i<9||i>12)tile(i,j,.98,.98,0,['#36685f','#255e59','#397369','#275757'][Math.floor(r()*4)]);
 else if(r()<.52)tile(i+r()*.7,j,.022,.12+r()*.6,0,'#40918b');
 }
 function block(x,y,w,d,h,roof,L,R){
 poly(L,p(x,y+d),p(x+w,y+d),p(x+w,y+d,h),p(x,y+d,h));
 poly(R,p(x+w,y),p(x+w,y+d),p(x+w,y+d,h),p(x+w,y,h));tile(x,y,w,d,h,roof)}
 for(let j of [-2,6,17,24]){block(8.9,j,4.25,.6,12,'#b4d9be','#4e8379','#265755');tile(9,j+.15,4,.3,13,'#5b9288')}
 for(let a=-6;a<53;a++)for(let i=-14;i<40;i++){
 let j=a-i;if(i>=9&&i<=12||a%11===0||i%6===0||j%5===0)continue;
 let x=i+.09,y=j+.09,w=.8,d=.8,tall=Math.abs(i-18)+Math.abs(j-11)<7;
 let h=Math.round(12+r()*r()*(tall?240:88));
 if(r()<.18){tile(i,j,.95,.95,1,'#518c6a');for(let k=0;k<4;k++)block(i+r()*.75,j+r()*.75,.16,.16,6+r()*14,'#a1c56f','#528f64','#387760');continue}
 let bright=r()<.17;
 block(x,y,w,d,h,bright?'#dcdfad':'#95c6b6',bright?'#8ea986':'#589589','#1d5656');
 if(h>34){block(x+.16,y+.11,.41,.44,h+5,'#a9cec0','#6aa298','#447074');for(let z=8;z<h-4;z+=9){
 let col=r()<.07?'#fbe490':'#326e6c';poly(col,p(x+.08,y+d,z),p(x+w-.06,y+d,z),p(x+w-.06,y+d,z+4),p(x+.08,y+d,z+4));
 poly('#347774',p(x+w,y+.06,z),p(x+w,y+d-.06,z),p(x+w,y+d-.06,z+3),p(x+w,y+.06,z+3))}}
 }
 return c
}
let art;
function paint(c,t){
 let g=c.getContext('2d'),i=Math.min(5,Math.floor(t/15)),s=sample[i],u=t/15-i;
 art??=city();g.save();g.scale(c.width/1280,c.height/720);g.drawImage(art,-125-38*u-18*i,-55-6*i);
 let gd=g.createLinearGradient(0,0,1140,250);gd.addColorStop(0,'#072b2efc');gd.addColorStop(.39,'#082d30ec');gd.addColorStop(1,'#092f3209');g.fillStyle=gd;g.fillRect(0,0,1280,720);
 let path=[[661,463],[846,274],[952,326],[1085,180],[1205,247],[1288,159]];
 g.strokeStyle='#daff80';g.lineWidth=3;g.setLineDash([9,8]);g.lineDashOffset=-t*8;g.beginPath();path.forEach(z=>g.lineTo(...z));g.stroke();g.setLineDash([]);
 for(let [x,y] of path){g.fillStyle='#dfff85';g.beginPath();g.arc(x,y,7,0,7);g.fill()}
 let [x,y]=path[(i+1)%5];g.lineWidth=2;g.beginPath();g.arc(x,y,22+5*Math.sin(t*3),0,7);g.stroke();
 g.fillStyle='#d6fa90';g.font='bold 22px Manrope, sans-serif';g.fillText('FIELD NOTES     /     '+two(i+1),65,92);
 g.fillStyle='white';g.font='800 72px Manrope, sans-serif';
 function lines(str,x,y,w,step){let line='';for(let q of str.split(' ')){if(g.measureText(line+q).width>w&&line){g.fillText(line.trim(),x,y);line='';y+=step}line+=q+' '}g.fillText(line.trim(),x,y)}
 lines(s[0],61,218,595,81);
 g.fillStyle='#d6fa90';g.fillRect(66,359,50,4);g.fillStyle='#f3fff9';g.font='600 28px Manrope,sans-serif';
 let split=s[1].split(/(?<=\.) |(?<=\?) /);lines(split[Math.min(split.length-1,Math.floor(u*split.length))],65,424,735,39);
 g.restore()
}
function drawStill(c,l,i){let g=c.getContext('2d');g.save();g.scale(c.width/1280,c.height/720);g.fillStyle='#0a3839';g.fillRect(0,0,1280,720);g.fillStyle='#d8fa8c';g.font='bold 24px Manrope,sans-serif';g.fillText('LESSON   /   '+two(i+1),65,95);g.fillStyle='#fff';g.font='bold 53px Manrope,sans-serif';let z='',y=236;for(let q of l.title.split(' ')){if(g.measureText(z+q).width>1130){g.fillText(z,65,y,1130);z='';y+=69}z+=q+' '}g.fillText(z,65,y,1130);g.restore()}
