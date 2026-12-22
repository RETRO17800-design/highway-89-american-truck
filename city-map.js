/* Live street grid. The same street indexes drive the lanes, signals and map. */
(() => {
 const city=window.City401, svgNS='http://www.w3.org/2000/svg';
 function add(root,tag,attrs,value){
  const node=document.createElementNS(svgNS,tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
  if(value)node.textContent=value;
  root.append(node);return node;
 }
 const panel=document.getElementById('streetGuide'),mini=document.getElementById('districtMap'),big=document.getElementById('boroughMap');
 const marker=[],info=document.getElementById('streetStatus'),title=document.getElementById('streetName'),signal=document.getElementById('streetLight');
 const px=x=>250+x/12,pz=z=>430-(z-city.entry)/12;
 let region=0;function chart(map,full){
  const root=add(map,'svg',{viewBox:full?'-60 -20 630 545':'28 31 444 438',role:'img','aria-label':'Downtown grid, tower, stadium, City Hall and your truck'});
  add(root,'rect',{x:-60,y:-20,width:630,height:545,rx:18,fill:'#102831'});
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const place=city.districts.get(i+','+j);
   add(root,'rect',{x:73+i*45,y:388-j*45,width:39,height:39,rx:3,fill:place?'#438464':'#264253'});
  }
  for(let i=0;i<9;i++){
   add(root,'path',{d:'M'+(70+45*i)+' 70v360M70 '+(70+i*45)+'h360',fill:'none',stroke:'#84a0ae','stroke-width':full?2.2:3});
   if(full){
    add(root,'text',{x:73+i*45,y:61,'font-size':11,fill:'#effbff',transform:'rotate(-50 '+(73+i*45)+' 61)'},Routes89.avenues[region+1][i]);
    add(root,'text',{x:440,y:434-i*45,fill:'#effbff','font-size':12},Routes89.streets[region+1][i]);
   }
  }
  add(root,'path',{d:'M250 31V480',stroke:'#ffc26c','stroke-width':full?5:8});
  add(root,'text',{x:245,y:full?498:465,fill:'#ffca75','font-size':full?15:27,'font-weight':800,'text-anchor':'end'},Routes89.numbers[region+1]);
  add(root,'text',{x:full?-26:41,y:full?30:60,fill:'#d2e5ed','font-size':full?16:25,'font-weight':800},'N');
  for(const s of [-1,1]){
   for(const q of Routes89.links)if(Math.abs(region+s)<=1){
    const y=pz(q);add(root,'path',{d:'M'+(250+s*180)+' '+y+'h'+s*30,stroke:'#ffc26c','stroke-width':5})
   }
   add(root,'path',{d:'M'+(250+s*90)+' 430v15l'+(-s*60)+' 39',fill:'none',stroke:'#92c4cf','stroke-width':3});
  }
  if(region<0){
   add(root,'text',{x:221,y:370,'font-size':20,fill:'#ffc26c'},'★');
   if(full)add(root,'text',{x:221,y:365,'text-anchor':'end','font-size':13,'font-weight':800,fill:'#ffe5ae',stroke:'#15212b','stroke-width':4,'paint-order':'stroke'},'Statue of Liberty')
  }
  for(const p of city.cityStops){
   const x=px(p.x),y=pz(p.z);
   if(p.label==='Tower Park')add(root,'path',{d:'M'+x+' '+(y-16)+'l-10 33h20z',fill:'#ffae62'});
   else add(root,'circle',{cx:x,cy:y,r:full?6:11,fill:'#aceccc',stroke:'#183c33','stroke-width':2});
   if(full){
    const right=p.label==='Tower Park'||p.label==='City Hall';
    add(root,'text',{x:x+(right?12:-12),y:y+4,'text-anchor':right?'start':'end',fill:'#f5fffd','font-size':13,'font-weight':700,'paint-order':'stroke',stroke:'#102831','stroke-width':4},Routes89.places[region+1][city.cityStops.indexOf(p)]);
   }
  }
  for(const p of Plazas.sites.filter(s=>s.city&&s.region===region)){
   const x=px(p.x-region*Routes89.step)+8,y=pz(p.z);
   add(root,'circle',{cx:x,cy:y,r:8,fill:p.hq?'#5de7d9':'#ffd17b',stroke:'#193542','stroke-width':1.5});
   add(root,'text',{x,y:y+4,'font-size':10,fill:'#102831','font-weight':900,'text-anchor':'middle'},p.hq?'H':'P')
  }
  marker.push(add(root,'path',{d:'M0 -20L14 15 0 9 -14 15Z',fill:'white',stroke:'#097b96','stroke-width':5,'stroke-linejoin':'round'}));
 }
 chart(mini,false);chart(big,true);
 const modal=document.getElementById('cityAtlas');
 mini.onclick=()=>modal.showModal();
 modal.querySelector('form button').onclick=e=>{e.preventDefault();modal.close()};
 window.paint401=(enabled,x,z,yaw,time)=>{
  const active=enabled&&z>=city.taper&&z<=city.end;
  panel.hidden=!active;
  if(!active)return;
  const now=Routes89.index(x,z);
  if(region!==now){
   region=now;marker.length=0;mini.replaceChildren();big.replaceChildren();chart(mini,false);chart(big,true);
   modal.querySelector('h2').textContent='Downtown '+Routes89.names[region+1];
   modal.querySelector('p').textContent='Highway '+Routes89.numbers[region+1]+' · '+Routes89.avenues[region+1][4];
  }
  const guide=Routes89.guidance(x,z,yaw,time),local=z>=city.entry-1950&&z<=city.exit+450&&!Routes89.inLink(x,z);
  info.textContent=guide.hint;
  title.textContent=guide.street;
  signal.hidden=!guide.color;
  signal.style.background=({green:'#62f6a1',amber:'#ffbe45',red:'#ff574c'})[guide.color]||'transparent';
  signal.title=guide.color?guide.color+' light':'';
  mini.hidden=!local;
  if(local)for(const pin of marker)pin.setAttribute('transform','translate('+px(x-Routes89.index(x,z)*Routes89.step)+' '+Math.max(45,Math.min(448,pz(z)))+') rotate('+(yaw*180/Math.PI)+')');
 };
})();
