/* Shared dock transforms for pavement, markers, dispatch and service windows. */
window.Plazas=(()=>{
'use strict';
const sites=[],plots=[[4,0],[4,4],[4,6],[1,2],[5,1],[6,5]],sq=x=>x*x;
const curve=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const block=(r,i,j)=>!r&&i===4&&j===1||plots.some(([a,b])=>i===a&&j===b);
const get=id=>sites.find(s=>s.id===id);
function init(track,grade){
 sites.length=0;
 function add(id,district,name,X,Z,heading,region,city=false){
  const sn=Math.sin(heading),cs=Math.cos(heading),hq=id==='HQ',mountain=Z<18000;
  const local=(x,z)=>[(x-X)*cs-(z-Z)*sn,(x-X)*sn+(z-Z)*cs];
  const height=(u,v)=>grade(Z)+(mountain?(grade(Z+cs*v-sn*u)-grade(Z))*(1-curve((u-14)/60)):0)+.26;
  const pt=(u,v,h=0)=>[X+u*cs+v*sn,height(u,v)+h,Z+v*cs-u*sn];
  const [x,y,z]=pt(79,0);
  sites.push({id,district,name,region,city,heading,hq,mountain,X,Z,x,y,z,pt,local,height})
 }
 Routes89.ids.forEach(r=>{
  const d=Routes89.names[r+1],c=r*Routes89.step;
  plots.forEach(([i,j],n)=>add('c'+r+'-'+n,d,Routes89.avenues[r+1][i]+' · '+Routes89.streets[r+1][j],c+(i-4)*540,30000+(j+.5)*540,0,r,true));
  [22750,26550].forEach((z,n)=>add('v'+r+'-'+n,'Green Valley','Hwy '+Routes89.numbers[r+1]+' · '+(n?'Cedar Creek':'Aspen Lake'),Routes89.centre(r,z),z,Math.atan(Routes89.slope(r,z)),r));
 });
 [10360,12630,13800].forEach((z,n)=>add('m'+n,'US 89 · Mountains',['Pine Bend','High Ridge','Eagle Pass'][n],track(z),z,Math.atan2(track(z+155)-track(z-155),310),0));
 add('HQ','Toronto','FreebyteStudio · GTA headquarters',0,30810,0,0,true)
}
function closest(x,z,range=100){
 let p=null,best=range*range;
 for(const s of sites){const d=sq(s.x-x)+sq(s.z-z);if(d<best){p=s;best=d}}
 return p
}
function road(x,z){
 const s=closest(x,z,310);if(!s)return null;
 const [u,v]=s.local(x,z);
 if(u<5||u>109||Math.abs(v)>234)return null;
 return {inside:true,y:s.height(u,v),heading:s.heading,slope:(s.height(u,v+1)-s.height(u,v-1))/2,road:{label:s.name},dist:0};
}
function inLot(x,z){
 for(const s of sites){
  if(s.city||Math.abs(z-s.Z)>660||Math.abs(x-s.X)>660)continue;
  const [u,v]=s.local(x,z);
  if(u>6&&u<520&&v>-265&&v<280)return s
 }
}
function contact(x,z,yaw,tail,alt,short){
 if(alt>2)return false;
 const s=closest(x,z,310);
 if(s){
  const [u,v]=s.local(x,z);
  if(u>=19&&Math.abs(v)<=237){
   if(u>108)return s.city||u<130;
   if(s.city&&Math.abs(v)>222&&u>42)return true;
   return false
  }
 }
 return City401.contact(x-Routes89.index(x,z)*Routes89.step,z,yaw,tail,alt,short)
}
function look(x,z,speed,yaw){
 const p=closest(x,z,134);
 if(!p||Math.cos(yaw-p.heading)<.6)return 0;
 const [u,v]=p.local(x,z);
 return curve((u-33)/38)*curve((15-Math.abs(speed))/12)*curve((99-Math.abs(v))/63)*.62
}
function scene({Geo,M,upload,draw,soft}){
 const dark=[.055,.105,.155],snow=[.92,.93,.95],yellow=[1,.68,.18],mint=[.23,.93,.84],ink=[.17,.22,.26];
 function build(s){
  const g=new Geo(),pt=s.pt,base=s.y;
  // A shallow diagonal frontage faces the approach. The through lane stays open.
  function slab(x,z,w,d,h,c,m){
   g.q(pt(x,z,h),pt(x,z+d,h),pt(x+w,z+d,h),pt(x+w,z,h),c,m)
  }
  function box(x,y,z,w,h,d,c,m=M.plain){
   const q=pt(x,z);g.box(q[0],q[1]+y,q[2],w,h,d,c,m)
  }
  const street=s.city?29:s.mountain?8:23;
  const b=s.city?510:375;
  for(let v=-234;v<234;v+=26)for(const [u,k] of [[street,44],[44,77],[77,117],[117,b]]){
   slab(u,v,k-u,26,0,ink,M.asphalt)
  }
  for(const side of [-1,1])for(let j=-228;j<228;j+=12){
   const edge=v=>79-58*curve((Math.abs(v)-62)/160)+side*14;
   g.q(pt(edge(j),j,.07),pt(edge(j+12),j+12,.07),pt(edge(j+12)+.8,j+12,.07),pt(edge(j)+.8,j,.07),side>0?yellow:snow,M.line);
  }
  // Direction arrows on each apron show how the turn meets the main road.
  for(const sign of [-1,1]){
   const arrow=(l,v)=>pt(50+l*.9-sign*v*.44,sign*136+sign*l*.44+v*.9,.145);
   const a=arrow(-2,-9),b=arrow(-2,0),c=arrow(2,0),d=arrow(2,-9);
   g.q(a,b,c,d,snow,M.line);g.tri(arrow(-7,0),arrow(0,11),arrow(7,0),snow,M.line)
  }
  for(const x of [65,93])slab(x,-46,.8,92,.1,mint,M.line);
  for(const v of [-46,46])slab(65,v,29,1.1,.1,mint,M.line);
  for(let x=132;x<b-35;x+=18)slab(x,-139,.7,56,.07,snow,M.line);
  for(let v=-110;v<=110;v+=55){
   box(113,1.9,v,1.25,3.8,1.25,yellow,M.paint);box(113,3.4,v,1.3,.47,1.3,snow,M.light)
  }
  const L=s.hq?243:219,H=s.hq?73:57;
  const front=(u,h,back=0)=>pt(117+u*.91+back*.414,139-u*.414+back*.91,h);
  const skin=s.hq?[.006,.036,.994,.951]:[.006,.127,.994,.936];
  const wall=[.2,.27,.34];
  g.q(front(0,0,76),front(0,H,76),front(0,H,1),front(0,0,1),wall,19);
  g.q(front(L,0,1),front(L,H,1),front(L,H,76),front(L,0,76),wall,19);
  g.q(front(L,0,76),front(0,0,76),front(0,H,76),front(L,H,76),wall,19);
  g.q(front(0,H,1),front(0,H,76),front(L,H,76),front(L,H,1),ink,M.concrete);
  const n=soft?16:1;
  for(let k=0;k<n;k++){
   const u=k*L/n,v=(k+1)*L/n;
   const f=i=>skin[0]+(skin[2]-skin[0])*i/n;
   g.photo(front(u,0),front(u,H),front(v,H),front(v,0),s.hq?36:35,[f(k),skin[1],f(k+1),skin[3]]);
  }
  if(s.city){
   box(398,2,0,196,4,444,[.23,.37,.26]);
   box(401,52,20,137,104,250,ink,18);
   box(401,106,20,143,4,255,dark,M.metal);
   box(401,115,47,85,14,107,ink,M.concrete);
   if(s.hq){
    box(341,112,117,129,224,133,dark,17);box(341,226,117,131,4,136,mint,M.light);
    for(const v of [49.5,184.5]){
     const a=v<100?275:407,b=v<100?407:275;
     g.photo(pt(a,v,205),pt(a,v,226),pt(b,v,226),pt(b,v,205),36,[.16,.05,.977,.29])
    }
    g.photo(pt(275,183,205),pt(275,183,226),pt(275,51,226),pt(275,51,205),36,[.16,.05,.977,.29]);
   }
   for(const v of [-201,-66,180]){
    box(125,15,v,1,30,1,ink,M.metal);box(123,30,v,6,1.2,2,snow,M.light)
   }
  }
  // Order window and canopy with pictogram on both approaches.
  box(124,6,-12,16,12,22,dark);box(124,8,-12,16.3,5.7,22.3,[.5,.75,.84],M.glass);
  box(122,13,-12,23,2,27,s.hq?mint:yellow,M.light);
  box(120,6,-24,4,9,1,dark);box(120,8,-24.7,3,3,.3,mint,M.light);
  for(const v of [-152,155]){
   box(105,14,v,1.25,28,1.25,ink,M.metal);
   box(105,26,v,16,15,1.4,dark);
   box(105,18.6,v,16,.8,1.6,s.hq?mint:yellow,M.light);
   if(s.hq){for(const a of [-3,3])box(105+a,26,v,2,9,3.9,mint,M.light);box(105,26,v,6,2,3.9,mint,M.light)}
   else{box(104,26,v,6,5,1.8,snow,M.light);box(105,22.5,v,10,.6,1.8,yellow,M.light);box(108,26,v,2,2,1.7,snow,M.light);
    for(const a of [-1,1])box(104+a,30.6,v,.7,2,1.7,snow,M.light)}
  }
  return upload(g,true)
 }
 const cached=new Map();
 return (x,z)=>{for(const p of sites)if(Math.abs(x-p.x)<1450&&Math.abs(z-p.z)<1450){
  if(!cached.has(p))cached.set(p,build(p));
  draw(cached.get(p),0,0,0)
 }}
}
return {init,sites,block,road,closest,get,inLot,contact,look,scene};
})();
