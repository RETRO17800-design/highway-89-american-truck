/* Shared touch, keyboard and standard browser controller inputs */
window.H89=(()=>{
 const el=id=>document.getElementById(id),body=document.body;
 const pref=(k,f)=>{try{return localStorage.getItem('89-'+k)||f}catch{return f}};
 const persist=(k,v)=>{try{localStorage.setItem('89-'+k,v)}catch{}};
 const isMobile=matchMedia('(pointer:coarse)').matches;
 let dusk=pref('city-sky','dusk')==='dusk';
 function urbanLight(z){
  const v=Math.max(0,Math.min(1,(z-23450)/5310,(36180-z)/1840));
  return dusk?v*v*(3-2*v):0
 }
 let quality=pref('quality',isMobile?'balanced':'high'),layout=pref('controls','pad');
 const resolution=()=>Math.min(quality==='fast'?1:quality==='high'?2:1.5,Math.max(quality==='high'?1.25:1,devicePixelRatio||1),Math.sqrt((quality==='high'?8200000:quality==='fast'?1000000:3400000)/Math.max(1,innerWidth*innerHeight)));
 let cfg,jet,root,stick,padX=0,gameX=0,active=null,old=[],last=0,shot=false,angle=0,look=0,manual=new Set,virtual=new Set(),controller=new Set(),hud=true;
 class Inputs extends Set{
  has(k){return super.has(k)||manual.has(k)||virtual.has(k)||controller.has(k)}
  clear(){super.clear();reset()}
 }
 function reset(){manual.clear();virtual.clear();controller.clear();active=null;padX=gameX=look=0;if(stick)stick.style.transform='';document.querySelectorAll('.is-down').forEach(b=>b.classList.remove('is-down'))}
 function closePanel(){body.classList.remove('toolOpen')}
 function toggle(){body.classList.toggle('toolOpen');cfg.keys.clear()}
 function press(id){const b=el(id);if(b&&!b.hidden&&!b.disabled)b.click()}
 function flip(){if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{body.classList.toggle('edgeMode')});else body.classList.toggle('edgeMode')}
 function mode(name){layout=name;persist('controls',layout);body.classList.toggle('noPad',name!=='pad');el('layout89').textContent=name==='pad'?'Hide pad':'Show pad';reset()}
 function photo(){if(!shot&&cfg.live()){closePanel();cfg.keys.clear();cfg.photo()}}
 function message(t){el('flash89').textContent=t;clearTimeout(message.t);message.t=setTimeout(()=>el('flash89').textContent='',2600)}
 function capture(canvas,draw,restore){
  shot=true;let w=6144,h=3456;
  if(isMobile){w=3840;h=2160}
  const deliver=blob=>{
   shot=false;if(!blob){message('Photo unavailable · try a smaller display');return}
   let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Highway89-'+Date.now()+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);message(w+' × '+h+' photo')
  };
  try{
   const gl=canvas.getContext('webgl');
   if(gl&&gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)<w){w=3840;h=2160}
   canvas.width=w;canvas.height=h;
   draw(w,h);
   if(gl&&(gl.isContextLost()||gl.drawingBufferWidth!==w))throw Error('Insufficient memory');
   canvas.toBlob(deliver,'image/jpeg',.96)
  }catch(e){deliver(null)}finally{restore()}
 }
 function mount(opts){
  cfg=opts;jet=!!opts.jet;body.classList.add('player89',jet?'pilot89':'driver89');
  root=document.createElement('section');root.id='player89';
  const ico=(id,name,path)=>'<button id="'+id+'" aria-label="'+name+'" title="'+name+'"><svg viewBox="0 0 24 24"><path d="'+path+'"/></svg></button>';
  const button=(id,s,t,k='')=>'<button aria-label="'+t+'" id="'+id+'" data-hold="'+k+'"><strong>'+s+'</strong><span>'+t+'</span></button>';
  root.innerHTML='<div id="hud89"><div id="locator">'+(jet?'':'<button id="chart89" aria-label="Regional map"><canvas id="gps89" width="264" height="264"></canvas></button>')+'<div id="course89"><b></b><div></div><small></small></div></div><div id="top89">'+ico('shot89','Save photo (P key on jet, F8 anywhere)','M3 7H7L9 4H15L17 7H21V20H3Z M16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13')+ico('display89','Fullscreen','M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15')+ico('tools89','Controls and settings','M4 6H20M4 12H20M4 18H20')+ico('stop89','Pause or resume','M8 6V18M16 6V18')+'</div><div id="context89"></div><div id="flash89"></div><div id="dials89"><div id="meter89"></div><div id="read89"></div></div></div>'+
  '<div id="sticks89"><div id="stick89" role="group" aria-label="Steer"><i></i></div><div id="keys89">'+button('view89','△','View')+button('slow89','□',jet?'Idle':'Brake','s')+button('side89','○',jet?'Brake':'Reverse',jet?' ':'')+button('fast89','×',jet?'Thrust':'Gas','w')+'</div></div><button id="return89" aria-label="Restore controls">◉</button>';
  body.append(root);
  const menu=document.createElement('div');menu.id='prefs89';
  menu.innerHTML='<button id="layout89"></button><button id="hide89">Hide HUD</button><label>Graphics <select id="quality89"><option value="high">High</option><option value="balanced">Balanced</option><option value="fast">Performance</option></select></label><div id="extra89"></div>';
  (jet?document.querySelector('main header'):document.querySelector('.tools')).append(menu);
  if(!jet){
   const clock=document.createElement('button');clock.id='sky89';
   const reflect=()=>{clock.textContent=dusk?'Switch to daylight':'Switch to dusk'};
   clock.onclick=()=>{dusk=!dusk;persist('city-sky',dusk?'dusk':'day');reflect();closePanel()};reflect();menu.prepend(clock);
   const fly=document.createElement('button');fly.textContent='Level wings';fly.onclick=()=>press('levelFlight');fly.id='straight89';menu.prepend(fly);
   const badge=el('extra89');
   for(const id of ['creditBalance','tankReadout','creditNote','stationHint','flightNav','damage','cargo','power','altBadge'])badge.append(el(id));
  }
  mode(layout);el('layout89').onclick=()=>{mode(layout==='pad'?'keys':'pad');closePanel()};
  el('quality89').value=quality;el('quality89').onchange=e=>{quality=e.target.value;persist('quality',quality);cfg.resize()};
  el('hide89').onclick=()=>{hud=false;closePanel();reset();body.classList.add('clean89')};
  el('return89').onclick=()=>{hud=true;body.classList.remove('clean89')};
  el('display89').onclick=flip;el('shot89').onclick=photo;el('stop89').onclick=()=>{closePanel();press('pause')};
  el('tools89').onclick=toggle;el('view89').onclick=()=>press(jet?'cam':'camera');
  if(!jet){el('side89').onclick=()=>press(cfg.air()?'landingGear':'reverse');el('chart89').onclick=()=>press(el('districtMap').hidden||el('streetGuide').hidden?'regionQuick':'districtMap')}
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#tools89,.tools,main header'))closePanel()});
  document.addEventListener('click',e=>{if(e.target.closest('.tools button,main header button')&&!e.target.closest('#prefs89'))closePanel()});
  for(const b of root.querySelectorAll('[data-hold]'))if(b.dataset.hold){
   const key=b.dataset.hold;
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);manual.add(key);b.classList.add('is-down')};
   b.onlostpointercapture=()=>{manual.delete(key);b.classList.remove('is-down')};
   b.oncontextmenu=e=>e.preventDefault()
  }
  stick=el('stick89').firstChild;
  function move(e){
   if(e.pointerId!==active)return;
   const r=el('stick89').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.max(r.width*.32,Math.hypot(x,y));
   const u=x/d,v=y/d;padX=Math.sign(u)*Math.pow(Math.max(0,Math.abs(u)-.09)/.91,1.32);
   stick.style.transform='translate('+u*r.width*.31+'px,'+v*r.width*.31+'px)';
   virtual.clear();if(cfg.air()&&Math.abs(v)>.31)virtual.add(v<0?'q':'z');
   if(Math.abs(u)>.2&&cfg.air())virtual.add(u>0?'d':'a');
  }
  el('stick89').onpointerdown=e=>{active=e.pointerId;e.currentTarget.setPointerCapture(active);move(e)};
  el('stick89').onpointermove=move;
  el('stick89').onlostpointercapture=()=>{virtual.clear();active=null;padX=0;stick.style.transform=''};
  let grab;
  document.addEventListener('pointerdown',e=>{if(!cfg.live()||e.target.closest('button,dialog,select,.tools,#stick89,main header'))return;grab={id:e.pointerId,x:e.clientX,y:e.clientY};});
  document.addEventListener('pointermove',e=>{if(grab&&e.pointerId===grab.id)look=Math.max(-Math.PI,Math.min(Math.PI,(e.clientX-grab.x)/innerWidth*5.5))});
  for(let name of ['pointerup','pointercancel'])document.addEventListener(name,e=>{if(e.pointerId===grab?.id){grab=null;look=0}});
  addEventListener('blur',reset);
  addEventListener('keydown',e=>{
   if(e.repeat)return;
   if(e.key==='F8'||jet&&e.key.toLowerCase()==='p'){e.preventDefault();photo()}
   if(e.key==='F9'){e.preventDefault();press(hud?'hide89':'return89')}
   if(e.key==='Escape'&&body.classList.contains('toolOpen')){e.stopImmediatePropagation();closePanel()}
  },true);
  
  sync();
 }
 function poll(){
  if(!cfg)return;
  let p;try{p=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.mapping==='standard')}catch{}
  const down=n=>!!p?.buttons[n]?.pressed,edge=n=>down(n)&&!old[n];
  controller.clear();gameX=0;
  if(p){
   if(edge(9))press('pause');
   if(cfg.live()){
    const u=p.axes[0]||0,v=p.axes[1]||0;
    gameX=Math.abs(u)>.12?Math.sign(u)*(Math.abs(u)-.12)/.88:0;
    if(down(7)||down(0))controller.add('w');
    if(down(6)||down(2))controller.add('s');
    if(down(1)&&jet)controller.add(' ');
    if(down(14)||down(15)||Math.abs(u)>.18&&cfg.air())controller.add(down(14)||u<-.18?'a':'d');
    if(cfg.air()&&Math.abs(v)>.28)controller.add(v<0?'q':'z');
    if(edge(3))press('view89');if(edge(1)&&!jet)press('side89');
    if(edge(4))press(jet?'gear':'regionQuick');if(edge(5))press(jet?'flaps':!el('order89').hidden?'order89':'fly');
    if(edge(8))toggle();
    if(Math.abs(p.axes[2])>.14||old[20])look=Math.abs(p.axes[2])>.14?p.axes[2]*Math.PI:0;
   }else if(edge(0)&&!jet&&!el('overlay').hidden)press('start');
   old=p.buttons.map(b=>b.pressed);old[20]=Math.abs(p.axes[2])>.14;
  }else old=[];
  angle+=(look-angle)*.16;
  if(performance.now()-last>75){sync();last=performance.now()}
 }
 function radar(state){
  const ctx=el('gps89').getContext('2d'),{x,z,yaw,track,car,nav}=state,k=.24;
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#13242de8';ctx.fillRect(0,0,264,264);
  const pt=(X,Z)=>[132+k*((X-x)*Math.cos(yaw)-(Z-z)*Math.sin(yaw)),147-k*((Z-z)*Math.cos(yaw)+(X-x)*Math.sin(yaw))];
  function line(points,col,size){ctx.beginPath();for(const p of points)ctx.lineTo(...p);ctx.lineWidth=size;ctx.strokeStyle=col;ctx.stroke()}
  const offset=Routes89.index(x,z)*Routes89.step;
  if(z>Routes89.split-850&&z<30050)for(const id of [-1,1]){
    const side=Routes89.path(id,Math.max(z-850,20300),Math.min(30000,z+850),0).map(q=>pt(q.x,q.z));
    line(side,'#798a93',14)
  }
  if(z>27700&&z<34200)for(const p of Routes89.drives)line(p.map(a=>pt(a.x,a.z)),'#889baa',p.length>2?8:14);
  if(z>29400&&z<34900)for(let n=-4;n<=4;n++){
   line([pt(offset+n*540,30000),pt(offset+n*540,34320)],'#677788',10);
   line([pt(offset-2160,32160+n*540),pt(offset+2160,32160+n*540)],'#677788',10)
  }
  if(offset<0&&z>30000&&z<31600){
   const [a,b]=pt(offset-210,30790);ctx.fillStyle='#ffd270';ctx.font='bold 17px sans-serif';ctx.fillText('★',a-8,b+6)
  }
  const path=[];for(let i=-750;i<=750;i+=30)path.push(pt(track(z+i),z+i));
  line(path,'#20373c',23);line(path,'#8a9ba1',14);
  for(const road of window.HighwayRoadNetwork?.roads||[]){
   if(!road.points?.some(q=>Math.abs(q.z-z)<800&&Math.abs(q.x-x)<900))continue;
   line(road.points.map(q=>pt(q.x,q.z)),'#73828b',7)
  }
  for(const p of window.Plazas?.sites||[]){
   if(Math.abs(p.x-x)>800||Math.abs(p.z-z)>800)continue;
   const u=p.pt(19,-217),v=p.pt(19,217);
   line([pt(u[0],u[2]),pt(p.x,p.z),pt(v[0],v[2])],'#8aabb5',6);
   const [a,b]=pt(p.x,p.z);ctx.fillStyle=p.hq?'#65ece3':'#ffcb71';ctx.beginPath();ctx.arc(a,b,11,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#14283a';ctx.textAlign='center';ctx.font='900 13px Arial';ctx.fillText(p.hq?'H':'P',a,b+4);ctx.textAlign='start'
  }
  if(nav){line((nav.path||[{x,z},nav.target]).map(q=>pt(q.x,q.z)),'#66e7d8',6);
   const t=pt(nav.target.x,nav.target.z);ctx.fillStyle='#ffc05e';ctx.fillRect(t[0]-7,t[1]-7,14,14)}
  ctx.fillStyle='#dee5da';for(const c of car||[]){const [u,v]=pt(track(c.z)+c.x,c.z);ctx.fillRect(u-3,v-3,6,6)}
  ctx.fillStyle='#ffc45f';ctx.strokeStyle='#032235';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(132,122);ctx.lineTo(148,166);ctx.lineTo(132,158);ctx.lineTo(116,166);ctx.closePath();ctx.fill();ctx.stroke()
 }
 function sync(){
  const live=cfg.live();root.hidden=!live;
  if(!live){closePanel();if(active!==null||manual.size)reset();return}
  const state=cfg.info(),course=el('course89'),stat=el('read89');
  const text=(id)=>el(id)?.textContent||'';
  if(jet){
   const j=state,s=j.r.coords(j.x,j.z)[0];
   course.children[0].textContent='YYZ   /   '+j.r.id+'   ·   '+(j.final?'ARRIVAL':'DEPARTURE');
   course.children[1].textContent=state.paused?'Paused':j.end?j.end.split(' · ')[0]:j.roll?'Hold brake':j.air?(j.auto&&j.final?'Auto approach':Math.round(j.y)+' ft AGL'):j.power<1?'Hold ×  /  W':'Rotate at 145 kt';
   course.children[2].textContent='RWY '+Math.round(Math.abs(s<0?s:j.r.L-s))+' ft   ·   '+Math.round(j.power*100)+'%';
   el('meter89').textContent=Math.round(j.v)+' kt';stat.textContent='FLAPS '+[0,15,30][j.flap]+'°   ·   '+(j.gear?'GEAR ↓':'GEAR ↑');
  }else{
   if(hud)radar(state);
   const n=state.nav,urgent=text('hazard').startsWith('PATROL')?text('hazard'):el('tankerEta').hidden?'':text('tankerEta');
   const inCity=!el('streetGuide').hidden;
   course.children[0].textContent=n?n.range+'  ·  '+n.step:inCity?text('streetName'):text('hudBrand');
   course.children[1].textContent=n?n.label:inCity?text('streetStatus'):text('hudRoute');
   course.children[2].textContent=urgent||[n?.action,text('challenge'),inCity&&!n?Routes89.names[Routes89.index(state.x,state.z)+1]:null].filter(Boolean).join('  ·  ');
   el('meter89').textContent=text('mph')+' '+text('speedUnit').toLowerCase();
   stat.textContent=(state.driveDir===-1?'R':text('power').replace('GEAR ','D').split(' · ')[0])+'   ·   '+(cfg.air()?text('altBadge'):text('fuelPct')+' fuel');
   el('side89').lastChild.textContent=cfg.air()?'Gear':state.driveDir===-1?'Drive':'Reverse';
   el('straight89').hidden=!cfg.air();
   const a=['order89','refuel'].map(el).find(b=>b&&!b.hidden&&!b.disabled&&(b.id!=='refuel'||b.classList.contains('ready')));
   const slot=el('context89');
   if(a){if(slot.dataset.a!==a.id){slot.dataset.a=a.id;slot.innerHTML='<button></button>';slot.firstChild.onclick=()=>press(a.id)}slot.firstChild.textContent=a.textContent}else{slot.replaceChildren();slot.dataset.a=''}
  }
 }
 return {mount,poll,urbanLight,inputs:()=>new Inputs(),capture,resolution,get steer(){return padX||gameX},get angle(){return angle},get quality(){return quality},get virtual(){return manual.size||virtual.size||controller.size}};
})();
