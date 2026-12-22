/* Linear US-89 corridor: branch geometry, lane markings, and separate freight arrival. */
(() => {
'use strict';
const num=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), TAU=2*Math.PI;
const sectionPlan=[
 [-13500,-6200,'SOUTH DESERT',55],[-6200,-300,'SOUTH VALLEY',55],[-300,1750,'RED MESA APPROACH',50],
 [1750,2570,'ROAD WORK',25],[2570,5780,'RED MESA COUNTY',55],[5780,7400,'MEDICAL DISTRICT',40],
 [7400,9600,'OPEN RANGE',55],[9600,15320,'HIGH RIDGE PASS',25],[15320,17650,'SUMMIT APPROACH',45],
 [17650,19700,'SUMMIT NORTH',50],[19700,30000,'HIGHWAY 401',62],[30000,34320,'DOWNTOWN',25],[34320,43850,'NORTH COAST',50],[43850,54500,'COUNTY SCENIC ROUTE',50]
];
const passRanges=[[-12800,-7200],[-5650,-1120],[510,1330],[2860,5310],[7830,9160],[18400,19400],[34850,35500],[45340,47570]];
const rails=[
 {from:-7300,to:-5980,side:1},{from:950,to:1460,side:-1},{from:8790,to:9300,side:1},
 {from:15335,to:15930,side:-1},{from:16950,to:17740,side:1},
 {from:48350,to:49460,side:-1},{from:50300,to:52600,side:1}
];
const sceneBounds={minZ:-8100,maxZ:51350,renderMinZ:-13410,renderMaxZ:53340};
const spawn={z:0,lane:6.15,label:'Red Mesa freight staging'};
function highwayInfo(z){
 const section=sectionPlan.find(s=>z>=s[0]&&z<s[1])||sectionPlan[z<0?0:sectionPlan.length-1];
 const isPassing=passRanges.some(([a,b])=>z>=a&&z<b),period=((z%47)+47)%47;
 return {
  name:section[2],limit:section[3],marking:isPassing?'broken':'double',dash:period<15.8,
  shoulder:z<1550||z>15720?'paved':'gravel',rumble:z<1450||z>17650,
 };
}
function materialize(track,grade){
 const tx=z=>{const x=track?.(z);return num(x)?x:0;};
 const yy=z=>{const y=grade?.(z);return (num(y)?y:0)+.062;};
 function at(rel,z){return {x:tx(z)+rel,y:yy(z),z};}
 const blend=(a,b,t)=>({x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),y:mix(a.y,b.y,t)});
 function sample(nodes){
  const pts=[nodes[0]];
  function line(a,b){const n=Math.max(1,Math.ceil(length(a,b)/9.5));for(let k=1;k<=n;k++)pts.push(blend(a,b,k/n));}
  function bend(a,b,c){const n=Math.max(3,Math.ceil((length(a,b)+length(b,c))/9));for(let k=1;k<=n;k++){const t=k/n;pts.push(blend(blend(a,b,t),blend(b,c,t),t));}}
  for(let i=1;i<nodes.length-1;i++){
   const a=nodes[i-1],b=nodes[i],c=nodes[i+1];
   if(b.lock){line(pts.at(-1),b);continue;}
   const cut=Math.min(65,length(a,b)*.31,length(b,c)*.31);
   if(cut<3){line(pts.at(-1),b);continue;}
   const pre=blend(b,a,cut/length(b,a)),post=blend(b,c,cut/length(b,c));
   line(pts.at(-1),pre);bend(pre,b,post);
  }
  line(pts.at(-1),nodes.at(-1));return pts;
 }
 function sign(z,side,text,kind='guide',extra={}){
  return {...at(side*(extra.offset??21),z),name:text,label:text,kind,side,yaw:side===1?0:Math.PI,...extra};
 }
 function built(id,label,points,halfWidth){
  return {id,label,kind:'connector',hospitalId:null,points:sample(points),halfWidth,entry:null,signs:[],continuity:true};
 }
 function turnaround(id,center,heading){
  const nodes=[[0,-300],[12,-235],[38,-162],[81,-83],[125,-4],[143,59],[125,111],[86,143],[44,135],[12,112],[-4,64]]
   .map(([offset,delta])=>at(offset*heading,center+delta*heading));
  const road=built(id,heading>0?'NORTH SCENIC TURNAROUND':'SOUTH SCENIC TURNAROUND',nodes,11.4);
  road.entry={...nodes[0],side:heading};
  road.signs=[
   sign(center-430*heading,heading,'SCENIC TURNOUT','turnout',{direction:heading}),
   sign(center-335*heading,heading,'U TURN','turnout',{direction:heading}),
  ];
  return road;
 }
 const north=turnaround('north-scenic-turnaround',49100,1);
 const south=turnaround('south-scenic-turnaround',-6550,-1);
 // An off-lane freight pad shared by northbound arrivals and a through exit.
 const spot=at(32,16264);
 const nodes=[
  at(0,15995),at(8,16055),at(22,16115),at(32,16179),{...spot,lock:true},
  at(14,16319),at(14,16402),at(11,16488),at(0,16585)
 ];
 const turnout=built('summit-delivery-turnout','SUMMIT FREIGHT DELIVERY',nodes,10.4);
 turnout.entry={...nodes[0],side:1};
 turnout.signs=[
  sign(15590,1,'SUMMIT FREIGHT','guide',{line2:'DELIVERY AHEAD'}),
  sign(15912,1,'DELIVERY RIGHT','guide',{line2:'TURNOUT'}),
  {...spot,x:spot.x+11,z:spot.z-29,name:'DELIVERY BAY',label:'DELIVERY BAY',kind:'stopbox',side:1,yaw:0}
 ];
 const approach=at(6.15,0);
 const contract={
  id:'summit-freight',label:'Summit Freight Delivery Bay',...spot,radius:32,forwardWindow:23,lateralWindow:16,
  approachZ:15480,entryZ:nodes[0].z,exitZ:nodes.at(-1).z,routeId:turnout.id
 };
 const roads=[turnout,north,south];
 const search=roads.map(road=>({road,minZ:Math.min(...road.points.map(q=>q.z)),maxZ:Math.max(...road.points.map(q=>q.z))}));
 const details=[
  sign(-7260,-1,'SOUTH VALLEY','guide',{line2:'SCENIC TURNOUT'}),
  sign(-6200,1,'US 89','shield',{line2:'NORTH'}),
  sign(-110,1,'US 89','shield',{line2:'NORTH'}),
  sign(286,1,'SPEED LIMIT','speed',{limit:50,line2:'50'}),
  sign(1300,1,'GAS','service',{line2:'NEXT RIGHT'}),
  sign(2890,1,'US 89','shield',{line2:'NORTH'}),
  sign(5670,1,'MEDICAL DISTRICT','guide',{line2:'HOSPITALS AHEAD'}),
  sign(7480,1,'SPEED LIMIT','speed',{limit:55,line2:'55'}),
  sign(9180,1,'STEEP GRADES','warning',{line2:'TRUCKS USE LOW GEAR'}),
  sign(9660,1,'SPEED LIMIT','speed',{limit:25,line2:'25'}),
  sign(15180,1,'US 89','shield',{line2:'NORTH'}),
  sign(16850,1,'DOWNTOWN','guide',{line2:'401 NORTH'}),
  sign(18180,1,'SPEED LIMIT','speed',{limit:55,line2:'55'}),
  sign(19400,1,'401 NORTH','guide',{line2:'DOWNTOWN'}),
  sign(36565,-1,'US 89','shield',{line2:'SOUTH'}),
  sign(44700,1,'SCENIC AREA','service',{line2:'TURNOUT AHEAD'}),
  sign(50660,1,'LAST SCENIC EXIT','warning',{line2:'TURN BACK'}),
 ];
 for(let mile=238;mile<=247;mile++){
  const z=(mile-240)*5280;if(z>19600&&z<34900)continue;
  if(z<=sceneBounds.renderMinZ||z>=sceneBounds.renderMaxZ)continue;
  for(const side of [-1,1])details.push(sign(z+side*42,side,String(mile),'mile',{line2:'MILE',offset:18.3,mile}));
 }
 function nearest(x,z,max=Infinity){
  if(!num(x)||!num(z))return null;
  let best=null,err=max*max;
  for(const {road,minZ,maxZ} of search){
   const room=Math.min(max,180);if(z<minZ-room||z>maxZ+room)continue;
   for(let i=1;i<road.points.length;i++){
    const a=road.points[i-1],b=road.points[i],dx=b.x-a.x,dz=b.z-a.z,len2=dx*dx+dz*dz;
    if(len2<1e-4||Math.min(a.z,b.z)-z>max||z-Math.max(a.z,b.z)>max)continue;
    const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/len2,0,1),p=blend(a,b,t),d=(p.x-x)**2+(p.z-z)**2;
    if(d>err)continue;
    err=d;
    const span=Math.sqrt(len2),distance=Math.sqrt(d);
    best={road,...p,point:p,grade:p.y,slope:(b.y-a.y)/span,heading:Math.atan2(dx,dz),tangent:{x:dx/span,z:dz/span},distance,dist:distance,halfWidth:road.halfWidth,inside:distance<=road.halfWidth,segment:i-1,t};
   }
  }
  return best;
 }
 function arrival({x,z,speed=0,alt=0,activeFlight=false}={}){
  const valid=num(x)&&num(z);
  const distance=valid?Math.hypot(x-contract.x,z-contract.z):Infinity;
  const inside=valid&&Math.abs(z-contract.z)<=contract.forwardWindow&&Math.abs(x-contract.x)<=contract.lateralWindow;
  const onGround=!activeFlight&&alt<.45;
  const stopped=Math.abs(speed)<3;
  // Arriving is intentionally separate from reaching the end of the map.
  return {inside,stopped,onGround,ready:inside&&stopped&&onGround,distance,label:contract.label};
 }
 function cue({z,roadCruise=false,direction=1,passedNotice=false}={}){
  if(roadCruise){
   if(z>15320&&z<19700&&direction>0)return 'Stay on US 89 for Highway 401 and downtown';
   if(z>=19700&&z<34800)return '';
   if(z>sceneBounds.maxZ-280&&direction>=0||z<sceneBounds.minZ+280&&direction<0)return 'Scenic limit ahead · use the paved turnaround to drive back.';
   if(z>49245&&direction>=0)return 'North turnaround behind you.';
   if(z<-6695&&direction<0)return 'South turnaround behind you.';
   if(z>48180&&direction>=0)return 'North scenic turnaround ahead · exit right to head south.';
   if(z<-5790&&direction<0)return 'South scenic turnaround ahead · exit right to head north.';
   return 'US 89 continues · follow the painted highway';
  }
  if(z>contract.exitZ&&!passedNotice)return 'Delivery turnout passed · turn back at a paved turnaround.';
  if(z>=contract.approachZ)return 'Summit Freight · exit right and stop in the delivery bay.';
  return '';
 }
 return {roads,details,railZones:rails,contract,spawn:{...spawn,...approach,heading:Math.atan2(tx(6)-tx(-6),12)},bounds:sceneBounds,highwayInfo,nearest,arrival,cue};
}
window.HighwayContinuity=materialize;
})();
