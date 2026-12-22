/* Sampled ground routes shared by driving, rendering and 922 navigation. */
(() => {
'use strict';
const isNum=Number.isFinite, clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const mix=(a,b,t)=>a+(b-a)*t, dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const p=(x,z,y,lock=false)=>({x,z,y,lock});
const mid=(a,b,t)=>p(mix(a.x,b.x,t),mix(a.z,b.z,t),mix(a.y,b.y,t));
function sample(controls,maxSpacing=10){
 const points=[controls[0]];
 function line(a,b){
  const n=Math.max(1,Math.ceil(dist(a,b)/maxSpacing));
  for(let i=1;i<=n;i++)points.push(mid(a,b,i/n));
 }
 function curve(a,b,c){
  const n=Math.max(3,Math.ceil((dist(a,b)+dist(b,c))/maxSpacing));
  for(let i=1;i<=n;i++){const t=i/n;points.push(mid(mid(a,b,t),mid(b,c,t),t));}
 }
 for(let i=1;i<controls.length-1;i++){
  const a=controls[i-1],b=controls[i],c=controls[i+1];
  if(b.lock){line(points.at(-1),b);continue;}
  const cut=Math.min(106,dist(a,b)*.32,dist(b,c)*.32);
  if(cut<2){line(points.at(-1),b);continue;}
  const start=mid(b,a,cut/dist(a,b)),end=mid(b,c,cut/dist(b,c));
  line(points.at(-1),start);curve(start,b,end);
 }
 line(points.at(-1),controls.at(-1));return points;
}
function Highways(track,grade,runways=[]){
 const roadX=z=>{const x=track?.(z);return isNum(x)?x:0;};
 const baseY=z=>{const y=grade?.(z);return isNum(y)?y:0;};
 const field=id=>runways.find(r=>r.id===id);
 const floor=(z)=>baseY(z)+.056;
 const surface=(x,z,y,lock=false)=>p(x,z,isNum(y)?y:floor(z),lock);
 const junction=z=>surface(roadX(z),z,undefined,true);
 const roads=[], entrances={}, ids={};
 function add(id,kind,hospitalId,label,controls,halfWidth,join=null){
  const points=sample(controls),entry=join===null?null:{x:roadX(join),z:join,y:floor(join),side:Math.sign(controls[1].x-roadX(join))||1};
  const signs=entry?[{x:entry.x+entry.side*22,z:entry.z-31,y:floor(entry.z-31),name:label,label,kind:'junction',side:entry.side}]:[];
  const street={id,kind,hospitalId,points,halfWidth,entry,signs,label};
  roads.push(street);ids[id]=street;return street;
 }
 function gate(hospitalId,x,z,y,radius,label,lastRoad){
  const g={x,z,y,radius,label,hospitalId,roadId:lastRoad.id};
  entrances[hospitalId]=g;
  lastRoad.entrance=g;
  lastRoad.signs.push({x:x+lastRoad.halfWidth+4,z:z-13,y,name:label,label,kind:'entrance',side:1});
  return g;
 }
 const path=(items)=>items.map(d=>surface(...d));
 // Eastside arterial passes south of the Mesa runway, skirts the industrial strip,
 // then splits in the sliver between the glass hospital and its outer skyline.
 const eastJoin=3020,eastNode=surface(430,4340,undefined,true),eastFork=surface(629,5480,undefined,true);
 const east=add('east-arterial','connector','mesa','RED MESA HOSPITAL',[
  junction(eastJoin),...path([[roadX(3200)+39,3200],[159,3420],[367,3670],[421,3870],[430,4075]]),
  eastNode,...path([[438,4500],[477,4650],[590,4810],[629,4990],[629,5300]]),eastFork],11.2,eastJoin);
 if(field('mesa')){
  const r=field('mesa'),side=1,center=r.x+side*(r.half+144),bodyZ=r.to-355,x=center+36.9,z=bodyZ-78,y=baseY(bodyZ)+.238;
  const local=add('mesa-entrance','campus','mesa','RED MESA EMERGENCY',[
   eastFork,...path([[629,5560],[629,5627],[616,5656],[592,z,y],[x+21,z,y],[x,z,y,true]])],9);
  gate('mesa',x,z,y,36,'Red Mesa · Emergency entrance',local);
 }
 if(field('cityGeneral')){
  const r=field('cityGeneral'),center=r.x+r.half+144,bodyZ=r.to-355,x=center+35.4,z=bodyZ-77,y=baseY(bodyZ)+.238;
  const n1=surface(694,6490,undefined,true),n2=surface(815,7310,undefined,true);
  const local=add('general-avenue','city','cityGeneral','DESERT VALLEY GENERAL',[
   eastFork,...path([[629,5670],[629,5895],[655,6120]]),n1,...path([[766,6710],[813,6960]]),n2,
   ...path([[820,7470],[829,7620],[823,7725],[797,z,y],[x,z,y,true]])],10);
  gate('cityGeneral',x,z,y,35,'Desert Valley General · Emergency entrance',local);
  add('general-city-loop','city','cityGeneral','MEDICAL DISTRICT',[
   n1,...path([[644,6620],[631,6790],[631,7050],[653,7250],[690,7310],[758,7310]]),n2],8);
 }
 if(field('cityWest')){
  const r=field('cityWest'),center=r.x-r.half-144,bodyZ=r.to-355,x=center-46.5,z=bodyZ-76,y=baseY(bodyZ)+.238;
  const j=5630,n1=surface(-585,6330,undefined,true),n2=surface(-588,7120,undefined,true);
  const local=add('west-medical-avenue','connector','cityWest','CANYONVIEW MEDICAL CENTER',[
   junction(j),...path([[roadX(5750)-60,5750],[-213,5860],[-394,5908],[-548,5990],[-582,6150]]),n1,
   ...path([[-588,6690],[-588,6980]]),n2,...path([[-588,7280],[-588,7380],[-596,7476],[-609,z,y],[-655,z,y],[x,z,y,true]])],9.2,j);
  gate('cityWest',x,z,y,31,'Canyonview · Emergency entrance',local);
  add('west-city-loop','city','cityWest','CANYONVIEW DISTRICT',[
   n1,...path([[-666,6420],[-728,6540],[-740,6750],[-732,6940],[-685,7060]]),n2],8.5);
 }
 if(field('summit')){
  const r=field('summit'),cx=r.x+r.half+208,cz=r.to-336,endZ=cz-66,endY=baseY(cz)+159.23,j=15380;
  const positions=[[roadX(j),j],[roadX(15555)+36,15555],[215,15765],[505,16035],[795,16410],[966,16730],
   [1110,17070],[1260,17325],[1320,17600],[1312,17960],[1240,18155],[1128,18150],[1015,18022],[945,17824],
   [897,17832],[869,18025],[919,18255],[990,18475],[1010,18690],[954,18746],[892,18760],[829,endZ],[774,endZ],[cx,endZ]];
  const distance=[0];
  for(let i=1;i<positions.length;i++)distance.push(distance[i-1]+Math.hypot(positions[i][0]-positions[i-1][0],positions[i][1]-positions[i-1][1]));
  const total=distance.at(-1),roadStart=floor(j);
  const controls=positions.map(([x,z],i)=>{
   const t=distance[i]/total;const slopeEase=t<.12?(.055*t+.945*t*t/.24)/.9433:t>.92?(1-(1-t)*(1-t)/.16)/1.0:t-.058;
   const u=i===0?0:i===positions.length-1?1:Math.max(t*.65,Math.min(1,slopeEase));
   return surface(x,z,mix(roadStart,endY,u),i===0||i===positions.length-1);
  });
  // Preserve a graded bend and an even arrival ramp, not a discontinuity near the court.
  for(let i=1;i<controls.length-1;i++){
   const t=distance[i]/total,rest=clamp((t-.05)/.90,0,1);
   const rise=.22*t+.78*(rest*rest*(3-2*rest));
   controls[i].y=Math.max(floor(controls[i].z),mix(roadStart,endY,rise));
  }
  const local=add('summit-switchbacks','mountain','summit','SUMMIT CROWN MEDICAL',controls,10,j);
  gate('summit',cx,endZ,endY,34,'Summit Crown · Arrival court',local);
 }
 // West incident road rounds both active landing strips from the south.
 const westJ=1570,westFork=surface(-380,2170,undefined,true);
 add('west-incident-link','connector','cityIncident','MESA INCIDENT ACCESS',[
  junction(westJ),...path([[roadX(1700)-57,1700],[-179,1880],[-307,2030]]),westFork],9,westJ);
 for(const id of ['cityIncident','cityCanal']){
  const r=field(id);if(!r)continue;
  const side=id==='cityIncident'?-1:1,wx=r.x+side*(r.half+36),mid=r.pickupZ??r.from+410,z=mid-72,x=wx+side*10,y=baseY(z)+.37;
  const controls=id==='cityIncident'?[westFork,...path([[-386,2370],[-383,2520],[-369,z-95],[x,z,y,true]])]:
   [westFork,...path([[-438,2280],[-465,2440],[-469,2660],[-478,z-65],[x,z,y,true]])];
  const local=add(id+'-link','campus',id,id==='cityIncident'?'MESA INCIDENT ACCESS':'CANAL INCIDENT ACCESS',controls,8.5);
  gate(id,x,z,y,28,id==='cityIncident'?'Mesa incident · Roadside pickup':'Canal incident · Roadside pickup',local);
 }
 if(field('cityIndustrial')){
  const r=field('cityIndustrial'),wx=r.x+r.half+36,mid=r.pickupZ??r.from+410,z=mid-72,x=wx+11,y=baseY(z)+.37;
  const local=add('industrial-incident-link','campus','cityIndustrial','EAST FREIGHT INCIDENT',[
   eastNode,...path([[469,4530],[538,4620],[698,4655],[753,4550],[760,4340],[761,3950],[755,3490],[x,z,y,true]])],8.5);
  gate(r.id,x,z,y,29,'Freight district · Roadside pickup',local);
 }
 if(field('mountainIncident')){
  const r=field('mountainIncident'),wx=r.x+r.half+36,mid=r.pickupZ??r.from+410,z=mid+74,x=wx+11,y=baseY(z)+.37,j=15340;
  const local=add('ridge-incident-link','connector',r.id,'SUMMIT RIDGE INCIDENT',[
   junction(j),...path([[roadX(15245)-47,15245],[-146,15210],[x,z,y,true]])],9.2,j);
  gate(r.id,x,z,y,28,'Summit Ridge · Roadside pickup',local);
 }
 for(const id of ['cityBase','mountainBase']){
  const r=field(id);if(!r)continue;
  const summit=id==='mountainBase',x=r.x+r.half+121,z=r.from+120,y=baseY(r.from+169)+.76;
  const j=summit?10825:45,controls=summit?
   [junction(j),...path([[roadX(10980)+48,10980],[210,11230],[470,11530],[533,11655],[x,z,y,true]])]:
   [junction(j),...path([[roadX(62)+47,62],[224,85],[298,109],[362,188],[x,z,y,true]])];
  const local=add(id+'-link','connector',id,summit?'HIGH RIDGE 922 BASE':'RED MESA 922 BASE',controls,9.4,j);
  gate(id,x,z,y,32,id==='cityBase'?'Red Mesa · 922 base drive':'High Ridge · 922 base drive',local);
 }
 const airfield=runways.find(r=>r.tanker);
 if(airfield){
  const r=airfield,j=r.from+112,z=r.from+454,x=r.x-r.half+6;
  add('tanker-airport-access','connector',r.id,'RED MESA REGIONAL AIRPORT',[
   junction(j),...path([[roadX(j+36)+72,j+36],[225,j+116],[445,j+224],[660,z],[x,z,baseY(z)+.72,true]])],11,j);
 }
 // Two narrow mountain maintenance roads descend to crane pullouts.
 for(const d of [
  {id:'ravine-stage',label:'COYOTE RAVINE',j:12470,bay:[-448,12906],drop:57},
  {id:'quarry-stage',label:'GRANITE QUARRY',j:13380,bay:[-444,14007],drop:53}
 ]){
  const [x,z]=d.bay,j=d.j,y=baseY(z)-d.drop;
  const work=add(d.id+'-road','mountain',d.id,d.label,[
   junction(j),...path([[roadX(j+79)-29,j+79,floor(j+79)-1],[-149,j+140,floor(j)-13],[-265,j+171,floor(j)-28],
    [-344,j+209,floor(j)-37],[-356,j+269,floor(j)-45],[-322,j+328,mix(floor(j),y,.71)],
    [-333,j+377,mix(floor(j),y,.84)],[x,z-25,y],[x,z,y,true]])],8.6,j);
  gate(d.id,x,z,y,40,d.label+' · Equipment pullout',work);
 }
 const segments=[],grid=new Map(),cell=160;
 const gridKey=(x,z)=>x+':'+z;
 for(const road of roads)for(let i=1;i<road.points.length;i++){
  const a=road.points[i-1],b=road.points[i],dx=b.x-a.x,dz=b.z-a.z,dd=dx*dx+dz*dz;
  if(dd<.01)continue;
  const s={road,a,b,dx,dz,dd,length:Math.sqrt(dd),index:i-1};segments.push(s);
  const bx=Math.floor(Math.min(a.x,b.x)/cell),ex=Math.floor(Math.max(a.x,b.x)/cell),bz=Math.floor(Math.min(a.z,b.z)/cell),ez=Math.floor(Math.max(a.z,b.z)/cell);
  for(let xx=bx;xx<=ex;xx++)for(let zz=bz;zz<=ez;zz++){const k=gridKey(xx,zz);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(s);}
 }
 function nearest(x,z,maxDistance=Infinity){
  if(!isNum(x)||!isNum(z))return null;
  let d2=Infinity,best=null,t=0,ss=new Set();
  const ix=Math.floor(x/cell),iz=Math.floor(z/cell);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const s of grid.get(gridKey(ix+i,iz+j))||[])ss.add(s);
  function scan(items){for(const s of items){const u=clamp(((x-s.a.x)*s.dx+(z-s.a.z)*s.dz)/s.dd,0,1);
   const pp=(s.a.x+u*s.dx-x)**2+(s.a.z+u*s.dz-z)**2;
   if(pp<d2){d2=pp;best=s;t=u;}
  }}
  scan(ss);if(d2>cell*cell&&maxDistance>cell)scan(segments);
  if(!best||d2>maxDistance*maxDistance)return null;
  const {road,a,b,dx,dz,length,index}=best,y=mix(a.y,b.y,t),distance=Math.sqrt(d2),heading=Math.atan2(dx,dz);
  const point={x:a.x+t*dx,z:a.z+t*dz,y},tangent={x:dx/length,z:dz/length};
  return {road,...point,point,grade:y,slope:(b.y-a.y)/length,heading,tangent,distance,dist:distance,halfWidth:road.halfWidth,inside:distance<=road.halfWidth,segment:index,t};
 }
 const keyFor=point=>Math.round(point.x*5)+':'+Math.round(point.z*5);
 const graph=new Map();
 function edge(a,b){
  const ka=keyFor(a),kb=keyFor(b);if(ka===kb)return;
  if(!graph.has(ka))graph.set(ka,{point:a,links:[]});
  if(!graph.has(kb))graph.set(kb,{point:b,links:[]});
  const weight=dist(a,b);
  graph.get(ka).links.push({key:kb,weight});graph.get(kb).links.push({key:ka,weight});
 }
 for(const s of segments)edge(s.a,s.b);
 const entries=roads.filter(r=>r.entry).map(r=>r.entry.z).sort((a,b)=>a-b);
 function plan(start,target){
  const begin=keyFor(start),end=keyFor(target),seen=new Set(),best=new Map([[begin,0]]),came=new Map(),heap=[[0,begin]];
  function push(item){let i=heap.length;heap.push(item);while(i){const j=(i-1)>>1;if(heap[j][0]<=item[0])break;heap[i]=heap[j];i=j;}heap[i]=item;}
  function pop(){
   const top=heap[0],last=heap.pop();if(!heap.length)return top;
   let i=0;while(i*2+1<heap.length){let k=i*2+1;if(k+1<heap.length&&heap[k+1][0]<heap[k][0])k++;if(heap[k][0]>=last[0])break;heap[i]=heap[k];i=k;}heap[i]=last;return top;
  }
  while(heap.length){
   const [d,k]=pop();if(seen.has(k))continue;seen.add(k);
   if(k===end){const points=[];for(let at=end;at;at=came.get(at)){const node=graph.get(at);if(node)points.push(node.point);}return points.reverse();}
   for(const e of graph.get(k)?.links||[]){const score=d+e.weight;if(score<(best.get(e.key)??Infinity)){best.set(e.key,score);came.set(e.key,k);push([score,e.key]);}}
  }
  return [];
 }
 // Connect the branches to the procedural highway in the routing graph without drawing over it.
 for(let i=1;i<entries.length;i++){
  const a=entries[i-1],b=entries[i],n=Math.max(1,Math.ceil((b-a)/50));
  for(let j=1;j<=n;j++)edge(junction(mix(a,b,(j-1)/n)),junction(mix(a,b,j/n)));
 }
 function routeTo(id,from,explicitZ){
  const target=entrances[id];if(!target)return null;
  let x=typeof from==='object'?from?.x:from,z=typeof from==='object'?from?.z:explicitZ;
  if(!isNum(z)){z=entries[0]??0;}if(!isNum(x))x=roadX(z);
  const here=surface(x,z),close=nearest(x,z),nearHighway=Math.abs(x-roadX(z));
  let points=[];
  if(close&&close.distance<=close.halfWidth+16&&close.distance<nearHighway+4){
   const slots=close.road.points,fromNode=slots[close.segment+(close.t>.5?1:0)];
   points=plan(fromNode,target);if(points.length)points.unshift(here,close.point);
  }
  if(!points.length){
   const forward=entries.find(e=>e>=z),backward=entries.findLast(e=>e<=z),candidates=[...new Set([forward,backward].filter(isNum))];
   let shortest=Infinity;
   for(const highwayAt of candidates){
    const continuation=plan(junction(highwayAt),target);if(!continuation.length)continue;
    const n=Math.max(1,Math.ceil(Math.abs(z-highwayAt)/50)),path=[here];
    for(let j=0;j<n;j++)path.push(junction(mix(z,highwayAt,j/n)));
    path.push(...continuation);
    const length=path.reduce((sum,q,i)=>sum+(i?dist(q,path[i-1]):0),0);
    if(length<shortest){shortest=length;points=path;}
   }
  }
  if(!points.length||dist(points.at(-1),target)>.2)return null;
  const length=points.reduce((sum,pp,i)=>sum+(i?dist(pp,points[i-1]):0),0);
  return {id,points,distance:length,entrance:target};
 }
 return {roads,nearest,entrance:id=>entrances[id]??null,routeTo};
}
window.HighwayHospitalRoads=Highways;
})();
