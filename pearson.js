const digits=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001001001','111101111101111','111101111001111'];
function strip(r){
 function pad(s,t,len,w,c,l){const pt=(a,b)=>{const [x,z]=r.loc(a,b);return [x,0,z]};face([pt(s,t),pt(s+len,t),pt(s+len,t+w),pt(s,t+w)],c,l)}
 const white='#fffefa';
 pad(0,-r.w/2,r.L,r.w,'#313c49',40000);
 for(let d of [-1,1]){pad(0,d*95-1,r.L,2,white,70000);for(let i=0;i<r.L;i+=190)pad(i,d*100,4,4,i>r.L-2000?'#ffcb55':'#e1fdff',80000)}
 for(let i=480;i<r.L-410;i+=190)pad(i,-1.8,112,3.6,white,72000);
 for(let end of [0,1]){
 const q=(s,x,l,w,c=white)=>pad(end?r.L-s:s,end?-x:x,end?-l:l,end?-w:w,c,73000);
 for(let i=-7;i<7;i++)q(40,i*12+2,142,7);
 for(let a of [-1,1]){q(985,a*52-13,144,26);for(let b of [530,1510,2010,2510])q(b,a*54-6,75,12)}
 const id=runway(2*strips.findIndex(t=>t[0]===r.id)+end).id;
 [...id].forEach((d,n)=>{let bits=digits[d]||({L:'100100100100111',R:'110101110101101'})[d];for(let i=0;i<15;i++)if(bits[i]==='1')q(366-24*Math.floor(i/3),n*37-id.length*18.5+i%3*9,24,9)});
 for(let a=-9;a<=9;a++)q(1,a*10,5,4,end?'#ff4844':'#40ff99');
 }
}
function render(){
 let dist=view===1?9:Math.max(357,233*H/W),az=j.h+(view===1?0:H89.angle)+(view===2?1.23:view===0?.44*Math.max(0,1-j.v/25):0),tilt=view===1?-.088:view===2?-.26:-.192;
 const u=Math.sin(az),v=Math.cos(az);
 eye=view===1?[j.x+Math.sin(j.h)*80,j.y+24,j.z+Math.cos(j.h)*80]:[j.x-u*dist,j.y+dist*.28,j.z-v*dist];
 front=[u*Math.cos(tilt),Math.sin(tilt),v*Math.cos(tilt)];right=[v,0,-u];up=[-u*Math.sin(tilt),Math.cos(tilt),-v*Math.sin(tilt)];
 focal=H*.98;
 let horizon=H*.46+Math.tan(tilt)*focal;
 Sky89.paint(ctx,W,H,az,horizon);
 ctx.fillStyle='#708a63';ctx.fillRect(0,horizon,W,H);
 for(let i=-10;i<=10;i++)for(let k=-8;k<=8;k++)rect(1800*i,2000*k,1750,1940,['#7c9961','#799967','#729064','#8a9e69'][Math.abs(i*17+k*13)%4]);
 paint();
 for(let x of [-2710,2800,3650]){rect(x,0,99,10500,'#58636a');rect(x,0,3,10500,'#ffd55c',18000)}
 for(let z of [-4760,-1570,1670,2980]){rect(140,z,6470,90,'#546069');rect(140,z,6470,3,'#ffc75a',18000)}
 rect(0,50,4820,5170,'#959fa2',12000);paint();
 for(let i=0;i<strips.length*2;i+=2)strip(runway(i));paint();
 for(let s of [-1,1])for(let i=0;i<55;i++){
  const x=s*5750+(i%5)*73,z=i*230-6120,h=66+100*(1+Math.sin(i*112.21));
  box(x,0,z,125,h,160,'#506c80','#86a3b1');
  for(let l=0;l<h;l+=26)box(x,l,z,127,7,162,'#364960','#57778a')
 }
 for(let s of [-1,1])for(let i=-5;i<=5;i++){
  let x=2140*s,z=i*395;
  box(x,0,z,4,105,4,'#777f83','#616e77');box(x,105,z,24,6,8,'#e6d198','#fff5d9');
  box(x,0,z+22,10,6,18,'#ffb653','#f7db83')
 }
 for(let s of [-1,1]){
 box(s*1460,0,0,360,72,4330,'#476681');
 box(s*1460,72,0,374,5,4340);
 for(let i=-6;i<=6;i++){
 let z=i*330+25;
 box(s*1710,14,z,160,13,22);
 craft(1940*s,0,z,-s*pi/2,0,0,.65+.11*((i+6)%4),fleet[(i+6+(s+1))%5]);
 }
 }
 for(let n=-6;n<=6;n++)box(50,0,n*345,420,32,250,'#8e9aa4');
 box(-2170,0,-2420,44,195,44);box(-2170,195,-2420,85,29,85,'#174569');box(-2170,224,-2420,94,7,94);
 for(let i=0;i<85;i++){let a=i*33;box(7500+Math.sin(a)*1800,0,2500+Math.cos(a*2)*3300,180,170+Math.abs(Math.sin(a*15))*640,160,'#56758d','#7597a9')}
 paint();
 if(view!==1){
 if(j.y<400){const outline=[[-4,105],[-10,65],[-10,29],[-106,-32],[-106,-44],[-8,-14],[-6,-74],[-40,-98],[-40,-104],[0,-97],[40,-104],[40,-98],[6,-74],[8,-14],[106,-44],[106,-32],[10,29],[10,65],[4,105]];
 face(outline.map(([a,b])=>[j.x+a*Math.cos(j.h)+b*Math.sin(j.h)-8-j.y*.25,0,j.z+b*Math.cos(j.h)-a*Math.sin(j.h)-8-j.y*.4]),'#14233778');paint()}
 craft(j.x,j.y,j.z,j.h,j.bank,j.p,1,'#13355e',true);paint();
 }
 Sky89.lens(ctx,W,H);
}
const routes=Array.from({length:strips.length*2},(_,i)=>runway(i));
routes.forEach((r,i)=>$('run').add(new Option('RWY '+r.id+' · '+r.L.toLocaleString('en-CA')+' ft',i)));
function start(final=false){j=jet(+$('run').value,final);keys.clear();paused=false;view=0;$('pause').textContent='Pause'}
$('run').onchange=()=>start();$('take').onclick=()=>start();$('land').onclick=()=>start(true);
$('pause').onclick=()=>{paused=!paused;keys.clear();$('pause').textContent=paused?'Resume':'Pause'};
$('cam').onclick=()=>view=(view+1)%3;
$('assist').onclick=()=>{j.auto=!j.auto};
$('gear').onclick=()=>{if(j.air&&j.y>35){j.auto=false;j.gear=!j.gear}};
$('flaps').onclick=()=>{j.auto=false;j.flap=(j.flap+1)%3};
$('sound').onclick=()=>{
 if(!audio){audio=new AudioContext();gain=audio.createGain();motor=audio.createOscillator();motor.type='triangle';motor.connect(gain).connect(audio.destination);gain.gain.value=0;motor.start()}
 audio.resume();$('sound').textContent=$('sound').textContent==='Sound off'?'Sound on':'Sound off'
};
for(let b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.k)};
 b.onlostpointercapture=()=>keys.delete(b.dataset.k)
}
function key(e,down){
 let k=e.key.toLowerCase();k=({arrowup:'q',arrowdown:'z',arrowleft:'a',arrowright:'d'})[k]||k;
 if(['w','s','a','d','q','z',' '].includes(k)){e.preventDefault();if(down){keys.add(k);if(j.final&&k!==' '&&j.air)j.auto=false}else keys.delete(k)}
 const id={g:'gear',f:'flaps',c:'cam',escape:'pause'}[k];if(id&&down&&!e.repeat)$(id).click()
}
onkeydown=e=>key(e,true);onkeyup=e=>key(e,false);onblur=()=>keys.clear();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)$('pause').click()});
$('data').innerHTML=['KNOTS','FT AGL','HDG','THRUST','FT/MIN','RWY FT'].map(t=>'<div><strong></strong><small>'+t+'</small></div>').join('');
let prev=performance.now();
function frame(now){
 H89.poll();
 let dt=Math.min(.24,(now-prev)*.001);prev=now;
 if(!paused){
 if(j.final&&j.air&&['q','z','d','a','w','s'].some(k=>keys.has(k)))j.auto=false;
 while(dt>0){const t=Math.min(dt,.02);step(j,keys,t);dt-=t}
 render()
 }
 if(audio){gain.gain.setTargetAtTime(!paused&&$('sound').textContent==='Sound on'?.035+j.power*.07:0,audio.currentTime,.1);motor.frequency.setTargetAtTime(48+j.power*165,audio.currentTime,.25)}
 const [s,l]=j.r.coords(j.x,j.z),hdg=((Math.round(j.h/rad)+57)%360+360)%360;
 const info=[Math.round(j.v),Math.round(j.y),String(hdg).padStart(3,'0')+'°',Math.round(j.power*100)+'%',Math.round(j.vs*6)*10,s<0?Math.round(-s):Math.max(0,Math.round(j.r.L-s))];
 document.querySelectorAll('#data strong').forEach((e,i)=>{if(e.textContent!==String(info[i]))e.textContent=info[i]});
 for(const b of document.querySelectorAll('[data-k]'))b.classList.toggle('held',keys.has(b.dataset.k));
 $('assist').textContent='Assist '+(j.auto?'on':'off');$('gear').textContent='Gear '+(j.gear?'down':'up');$('flaps').textContent='Flaps '+['up','15°','30°'][j.flap];
 $('ribbon').textContent=['Chase','Pilot','Showcase'][view]+' · '+(j.roll?'Rollout':j.final?'Arrival':j.air?'Free flight':'Departure');
 $('hint').textContent=paused?'Paused · Resume to continue':j.end|| (j.roll?'Hold Brake or Space until stopped':!j.air?(j.auto?'Hold W or Thrust + to 100% · Auto rotation at 145 kt':'Hold W to 100% · At 145 kt hold Q to lift off'):j.auto&&j.final?'Assisted final · Let the jet descend, then hold Brake on touchdown':j.v<(j.flap?119:130)?'Low speed · increase thrust and lower nose':j.final?'Manual final · aim for 145 kt and a gentle flare': 'A/D bank · Q/Z pitch · Final approach resets you 1 NM out');
 requestAnimationFrame(frame)
}
start();
 H89.mount({keys,jet:true,live:()=>true,air:()=>true,info:()=>({...j,paused}),resize,photo:()=>H89.capture(canvas,(w,h)=>{W=w;H=h;ctx.setTransform(1,0,0,1,0,0);render()},()=>{resize();render()})});
 requestAnimationFrame(frame);
