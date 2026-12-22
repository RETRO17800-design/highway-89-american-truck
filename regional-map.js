/* North-up schematic of the playable corridor, driven by live world coordinates. */
(() => {
'use strict';
const NS='http://www.w3.org/2000/svg';
const el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!=null)a.textContent=text;return a;};
const svg=(tag,attrs={},text)=>{const a=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,String(v));if(text)a.textContent=text;return a;};
window.HighwayRegionalMap=(dialog,{track,bounds,roads,ocean,places,current,launch,waypoint})=>{
 if(!dialog)return null;
 const W=440,H=620,x0=25,x1=W-25,z0=bounds.minZ,z1=bounds.maxZ;
 const px=x=>(x+13900)/27800*(x1-x0)+x0,pz=z=>24+(z1-z)/(z1-z0)*(H-48);
 const point=(x,z)=>[px(x),pz(z)];
 const root=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'North-up highway map showing paved routes, districts, ocean bridge, tanker airport, and active destination'});
 const header=el('header','atlas-header'),mark=el('p','atlas-kicker','US 89  /  404   401   406');
 const title=el('h2','','Highway 89 Region');title.id='atlasTitle';
 const close=el('button','atlas-close','Close map');close.type='button';close.onclick=()=>dialog.close();
 header.append(mark,title,close);
 const body=el('div','atlas-body'), chart=el('div','atlas-chart'), side=el('section','atlas-side');
 chart.append(root,el('p','atlas-legend','Gold highway · Cyan streets · White vehicle · Lime tanker'));
 const location=el('p','atlas-location'),next=el('div','atlas-next'),nextTitle=el('strong'),nextAction=el('span');
 next.hidden=true;next.append(nextTitle,nextAction);
 const list=el('div','atlas-list'),detail=el('div','atlas-detail');
 side.append(location,next,list,detail);body.append(chart,side);dialog.append(header,body);
 const poly=(p,attrs)=>svg('polyline',{points:p.map(q=>point(q.x,q.z).join(',')).join(' '),fill:'none',...attrs});
 function district(zMin,zMax,label,color){
  const y=pz(zMax);root.append(svg('rect',{x:4,y,width:W-8,height:pz(zMin)-y,fill:color,rx:4}));
  root.append(svg('text',{x:16,y:y+15,fill:'#adc5c5','font-size':10,'font-weight':700,'letter-spacing':1.6},label));
 }
 district(-8100,2000,'SOUTH APPROACH','#172a2d');
 district(2000,9000,'RED MESA METRO','#253839');
 district(9000,20000,'HIGH RIDGE / SUMMIT','#293c3d');
 district(20000,30000,'VALLEY JUNCTION','#1f4338');
 district(30000,35960,'DOWNTOWN','#153a3e');
 for(const p of Routes89.drives)root.append(poly(p,{stroke:"#ffc777","stroke-width":1.9}));
 for(const id of Routes89.ids)for(const path of City401.path)root.append(poly(path.map(q=>({x:q.x+id*Routes89.step,z:q.z})),{stroke:'#87b1ae','stroke-width':1.2,opacity:.77}));
 district(35960,47570,'PACIFIC CROSSING','#16424f');
 district(47570,z1,'NORTH HARBOR','#263c38');
 for(let i=0;i<7;i++){
  const z=9600+i*1220, dx=i%2?41:97,y=pz(z);
  root.append(svg('path',{d:'M '+dx+' '+(y+8)+' l 8 -13 l 7 9 l 5 -6 l 8 10 Z',fill:'#597371',opacity:.62}));
  root.append(svg('path',{d:'M '+(W-dx-24)+' '+(y+8)+' l 8 -12 l 6 7 l 5 -9 l 8 14 Z',fill:'#597371',opacity:.58}));
 }
 for(let z=37500;z<46700;z+=1440){
  const y=pz(z);for(const x of [76,323])root.append(svg('path',{d:'M '+x+' '+y+' q 12 -6 25 0 q 13 6 26 0',fill:'none',stroke:'#488a9b','stroke-width':1,opacity:.65}));
 }
 const main=[];for(let z=z0;z<=z1;z+=155)main.push({z,x:track(z)});
 for(const road of roads){
  const a=road.points?.filter((_,i)=>i%4===0)||[];
  if(a.length>2)root.append(poly(a,{stroke:'#739b9e','stroke-width':1.3,opacity:.64}));
 }
 root.append(poly(main,{stroke:'#141f22','stroke-width':7,'stroke-linejoin':'round'}),poly(main,{stroke:'#f0be77','stroke-width':3,'stroke-linejoin':'round'}));
 for(const i of [-1,1]){
  root.append(poly(Routes89.path(i),{stroke:'#efbb73','stroke-width':3}));
  root.append(svg('text',{x:px(i*Routes89.step*.64),y:pz(26400),'font-weight':'800','font-size':11,fill:'#ffffff'},Routes89.numbers[i+1]))
 }
 if(ocean){
  const bridge=main.filter(p=>p.z>=ocean.from&&p.z<=ocean.to);
  root.append(poly(bridge,{stroke:'#a4dae0','stroke-width':6}),poly(bridge,{stroke:'#2a5c69','stroke-width':1.5,'stroke-dasharray':'3 3'}));
 }
 const route=svg('polyline',{stroke:'#70eee7',fill:'none','stroke-width':2.8,'stroke-dasharray':'6 4','stroke-linecap':'round','stroke-linejoin':'round',visibility:'hidden'});
 root.append(route);
 const tag=svg('circle',{r:7,fill:'none',stroke:'#fff0b0','stroke-width':2,visibility:'hidden'}),vehicle=svg('circle',{r:4.6,fill:'#fff',stroke:'#12343d','stroke-width':2,visibility:'hidden'});
 const tankerLink=svg('line',{stroke:'#caf397','stroke-width':1.5,'stroke-dasharray':'3 4',visibility:'hidden'}),tankerIcon=svg('path',{d:'M 0 -6 L 2 -1 L 6 2 L 6 4 L 1 2 L 1 6 L -1 6 L -1 2 L -6 4 L -6 2 L -2 -1 Z',fill:'#caf397',stroke:'#14382d','stroke-width':.9,visibility:'hidden'});
 root.append(tankerLink);
 const swatch={airport:'#caf397',medical:'#90ebe1',recovery:'#ffbb76',ocean:'#91daff',explore:'#b7c8c7'};
 const buttons=new Map(),dots=new Map();let picked=places[0];
 function select(p){
  picked=p;
  for(const [id,b] of buttons)b.setAttribute('aria-pressed',String(p.id===id));
  for(const [id,d] of dots)d.setAttribute('r',String(p.id===id?6:3.7));
  const title=el('h3','',p.label),type=el('p','atlas-district',p.district),desc=el('p','',p.detail);
  const button=el('button','atlas-launch',p.button||'Review dispatch');button.type='button';
  const status=current(),active=status?.playing,canSet=active&&status?.canSetAirport&&p.kind==='airport'&&!!waypoint;
  const fastTravel=status?.cruising&&p.kind==='explore';
  button.disabled=!!active&&!canSet&&!fastTravel;button.textContent=fastTravel?'Start a new drive here':canSet?'Set airport waypoint':active?'Finish the active run to change assignment':button.textContent;
  button.onclick=()=>{const s=current();if(s?.playing&&!(s.cruising&&p.kind==='explore')){if(s.canSetAirport&&p.kind==='airport'){dialog.close();waypoint?.(p);}return;}dialog.close();launch(p);};
  detail.replaceChildren(type,title,desc,button);
 }
 for(const p of places){
  const [x,y]=point(p.x,p.z);
  const side=p.side??(p.x<track(p.z)?-1:1),jump=p.labelAt??0, ty=y+jump;
  const tx=side<0?Math.max(9,x-22):Math.min(W-9,x+22),label=svg('text',{x:tx,y:ty+3,'text-anchor':side<0?'end':'start',fill:'#ecf4ef','font-size':9,'font-weight':600,class:'atlas-pin-label'},p.short??p.label);
  const d=svg('circle',{cx:x,cy:y,r:3.7,fill:swatch[p.kind],stroke:'#141d22','stroke-width':1.4});
  const group=svg('g',{class:'atlas-pin'});group.append(svg('title',{},p.label),svg('line',{x1:x,y1:y,x2:tx+(side<0?4:-4),y2:ty,stroke:swatch[p.kind],opacity:.56}),d,label);
  group.onclick=()=>select(p);dots.set(p.id,d);root.append(group);
  const b=el('button','atlas-place',p.label);b.type='button';b.onclick=()=>select(p);buttons.set(p.id,b);list.append(b);
 }
 root.append(tag,vehicle,tankerIcon);
 function open(){
  const status=current(),t=status?.target,nav=status?.navigation;
  next.hidden=!nav;
  if(nav){nextTitle.textContent=nav.step+' · '+nav.label+(nav.range?' · '+nav.range:'');nextAction.textContent=nav.action;}
  const loc=status?.playing?status.z>=47570?'North Harbor':status.z>=35960?'Pacific Crossing':status.z>=30000?Routes89.names[Routes89.index(status.x,status.z)+1]:status.z>=19700?'Highway '+Routes89.numbers[Routes89.index(status.x,status.z)+1]:status.z>=9200?'High Ridge':status.z>=1900?'Red Mesa Metro':'South Approach':'Select a location or an assignment.';
  if(status?.playing){
   const [x,y]=point(status.x,status.z);vehicle.setAttribute('cx',x);vehicle.setAttribute('cy',y);vehicle.setAttribute('visibility','visible');
   location.textContent=loc;
   if(t){
    const [dx,dy]=point(t.x,t.z),path=nav?.path??[{x:status.x,z:status.z},t];
    route.setAttribute('points',path.map(p=>point(p.x,p.z).map(n=>n.toFixed(2)).join(',')).join(' '));
    route.setAttribute('visibility','visible');tag.setAttribute('cx',dx);tag.setAttribute('cy',dy);
   }
  }else{vehicle.setAttribute('visibility','hidden');location.textContent=loc;}
  tag.setAttribute('visibility',status?.playing&&t?'visible':'hidden');if(!status?.playing||!t)route.setAttribute('visibility','hidden');
  const tank=status?.playing?status.tanker:null;
  tankerIcon.setAttribute('visibility',tank?'visible':'hidden');
  tankerLink.setAttribute('visibility',tank?.serving?'visible':'hidden');
  if(tank){
   const [tx,ty]=point(tank.x,tank.z),[sx,sy]=point(status.x,status.z);
   tankerIcon.setAttribute('transform','translate('+tx+' '+ty+') rotate('+(tank.yaw*180/Math.PI)+')');
   for(const [key,val] of Object.entries({x1:tx,y1:ty,x2:sx,y2:sy}))tankerLink.setAttribute(key,val);
  }
  select(status?.playing&&status.z>=19700&&status.z<=34800?places.find(p=>p.id===(Routes89.index(status.x,status.z)?'route'+Routes89.index(status.x,status.z):status.z<28500?'401':'downtown')):picked);
  if(!dialog.open)dialog.showModal();
 }
 return {open};
};
})();
