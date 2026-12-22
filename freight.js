/* FreebyteStudio freight manifest. All routes share the simulation's world feet. */
window.FreightBoard=(()=>{
 'use strict';
 const dock=(lot,label,verb='Unload',seconds=3)=>({lot,label,verb,seconds});
 const east=(x,label,verb='Unload')=>({x,z:31073,label,verb,cross:true,seconds:3});
 const west=(x,label,verb='Unload')=>({x,z:33247,label,verb,cross:true,seconds:3});
 const hq=()=>dock('HQ','FreebyteStudio HQ','Load',2);
 const jobs=[
  {title:'First shift',detail:'Load bakery crates at HQ. Make one short delivery to the Toronto coffee counter.',mass:.9,bonus:40,
   stops:[hq(),dock('c0-1','Toronto · Coffee')]},
  {title:'The last prescription',detail:'Pick up a refrigerated order at the south plaza. Reach the north pharmacy within 3 minutes of loading.',mass:.86,cold:180,bonus:85,
   stops:[dock('c0-0','South plaza · Pharmacy','Collect'),dock('c0-2','North plaza · Pharmacy','Deliver')]},
  {title:'Kitchen rollout',detail:'Transport new ovens from HQ to two Toronto plazas. Deliver with at least 85% cargo.',mass:1.21,minimum:85,bonus:105,
   stops:[hq(),dock('c0-1','Central · Coffee','Install',4),dock('c0-2','North · Coffee','Install',4)]},
  {title:'High country roast',detail:'Pick up beans at Pine Bend, then supply both mountain cafés. Use engine braking on the descent.',mass:1.03,bonus:145,
   stops:[dock('m0','Pine Bend · Roastery','Load'),dock('m1','High Ridge · Coffee'),dock('m2','Eagle Pass · Coffee')]},
  {title:'The 401 harvest',detail:'Take produce from Aspen Lake via Cedar Creek to Walmart in Toronto. Finish within 6 minutes.',mass:1.13,bonus:170,limit:360,
   stops:[dock('v0-0','Aspen Lake · Farm','Load'),dock('v0-1','Cedar Creek · Farm','Top up'),dock('c0-0','Toronto · Walmart')]},
  {title:'Broadway soundcheck',detail:'Move speaker cabinets through New York to two event crews. Keep 90% intact and brake gently.',mass:1.04,minimum:90,fragile:true,bonus:140,
   stops:[dock('c-1-0','New York · Stage depot','Load'),dock('c-1-1','Houston St · Stage A'),dock('c-1-2','23rd St · Stage B')]},
  {title:'Westminster alarms',detail:'Fit backup generators at two London plazas during a storm. Finish within 4 minutes.',storm:true,mass:1.34,limit:240,bonus:155,
   stops:[dock('c1-0','London · Power depot','Hitch'),dock('c1-1','Fleet St · Generator','Connect',4),dock('c1-2','Regent St · Generator','Connect',4)]},
  {title:'Gallery crates',detail:'Collect sculptures on the 404. Follow the main road into New York and deliver with 88% intact.',region:-1,mass:1.11,minimum:88,fragile:true,bonus:240,
   stops:[dock('v-1-0','404 · Aspen Lake','Load'),dock('v-1-1','404 · Cedar Creek','Inspect',2),dock('c-1-0','New York · Gallery')]},
  {title:'London before dawn',detail:'Take the 406 through the rain. Carry chilled food from the valley to central London within 9 minutes.',region:1,storm:true,mass:1.16,cold:540,bonus:265,
   stops:[dock('v1-0','406 · Aspen Lake','Load'),dock('v1-1','406 · Cedar Creek','Seal'),dock('c1-1','London · Walmart')]},
  {title:'Press run',detail:'Collect printed editions in New York. Stay eastbound on Harbor Parkway and deliver to the Toronto news desk.',cross:1,limit:390,mass:.97,bonus:215,
   stops:[east(-9990,'Fulton St · Printing works','Load'),east(-1890,'Toronto · News desk')]},
  {title:'Steel on the express',detail:'Haul steel beams west from London on North Express. Stop at the Toronto weigh station before delivery.',cross:-1,mass:1.44,minimum:80,bonus:280,
   stops:[west(9990,'London · Steelworks','Hitch'),west(1890,'Toronto · Scale','Weigh'),west(-1350,'Toronto · Construction')]},
  {title:'Three markets',detail:'Move fruit east from New York through Toronto to London. Deliver both orders within 10 minutes of pickup.',cross:1,mass:1.23,cold:600,minimum:85,bonus:420,
   stops:[east(-10530,'New York · Produce','Load'),east(270,'Toronto · Market'),east(9990,'London · Market')]}
 ];
 function create(id,track){
  const job=jobs[id];if(!job)throw Error('Missing contract');
  let stage=0,hold=0,deadline=job.limit||0,failed='',complete=false;
  const points=job.stops.map((a,i)=>{
   const p=a.lot?Plazas.get(a.lot):null,x=p?.x??a.x,z=p?.z??a.z,heading=p?.heading??job.cross*Math.PI/2;
   const length=a.cross?6.7:43,half=a.cross?60:15.5;
   return {...a,id:'fb-'+id+'-'+i,heading,x,z,side:x-track(z),name:a.label,ground:true,from:z-length,to:z+length,length,half,freight:true,
    offset:q=>Math.tan(a.cross?0:heading)*(q-z)};
  });
  const enter=points[0],spawn={x:enter.x,z:enter.z,heading:enter.heading};
  function local(t,x,z){const a=t.heading;return [(x-t.x)*Math.cos(a)-(z-t.z)*Math.sin(a),(z-t.z)*Math.cos(a)+(x-t.x)*Math.sin(a)]}
  function inside(t,x,z){
   const [u,v]=local(t,x,z);
   return Math.abs(u)<=(t.cross?t.length:t.half)&&Math.abs(v)<=(t.cross?t.half:t.length)
  }
  function path(pos){
   const t=points[stage];if(!t)return [];
   if(t.cross)return [pos,{x:pos.x,z:t.z},t];
   const p=Plazas.get(t.lot),prev=points[stage-1];
   const out=[pos],delta=t.z-pos.z;
   if(delta<120&&Math.abs(t.x-pos.x)<180)return [pos,t];
   const pt=(p,u,v)=>{const [x,,z]=p.pt(u,v);return {x,z}};
   if(prev?.lot){
    const b=Plazas.get(prev.lot),[u,v]=b.local(pos.x,pos.z);
    if(u>32&&v<218&&v>-90){
     for(const [w,h] of [[77,65],[52,126],[b.mountain?7:22,213]])if(h>v+8)out.push(pt(b,w,h))
    }
   }
   const sign=delta>0?1:-1,road=job.region??p.region;
   const end=pt(p,p.mountain?6:21,-211*sign);
   for(let q=out.at(-1).z+sign*42;(end.z-q)*sign>10;q+=sign*42){
    const side=q<18000?4.5:21*Math.hypot(1,Routes89.slope(road,q));
    out.push({x:q<18000?track(q)+side:Routes89.centre(road,q)+side,z:q})
   }
   const [,v]=p.local(pos.x,pos.z);
   for(const [w,h] of [[p.mountain?6:21,211],[49,143],[75,75]])if(v*sign< -h)out.push(pt(p,w,-h*sign));
   out.push(t);return out
  }
  return {job,spawn,path,get target(){return points[stage]??null},get stage(){return stage},get hold(){return hold},
   get action(){const t=this.target;return !t?'':hold?t.verb+' · '+Math.ceil(t.seconds-hold)+' s':'Park in teal box · '+t.seconds+' s'},
   status(time,cargo){
    return [deadline?Math.max(0,Math.ceil(deadline-time))+'s':'',job.minimum?Math.floor(cargo)+'% / '+job.minimum+'%':''].filter(Boolean).join(' · ')
   },
   tick(dt,s){
    if(complete)return {};
    if(failed)return {failure:failed};
    if(deadline&&s.time>deadline)failed=job.cold?'Refrigeration expired':'Delivery deadline missed';
    if(s.cargo<(job.minimum||0))failed='Cargo below '+job.minimum+'%';
    if(failed)return {failure:failed};
    const t=this.target;
    const stopped=inside(t,track(s.z)+s.x,s.z)&&Math.abs(s.speed)<1&&s.alt<1;
    hold=stopped?hold+dt:0;
    if(hold>=t.seconds-1e-6){
     stage++;hold=0;
     if(stage===1&&job.cold)deadline=s.time+job.cold;
     if(!this.target){complete=true;return {complete:true}}
     return {message:'Next · '+this.target.label}
    }
    return {loss:job.fragile&&stage&&s.speed>14?dt*((s.off?1.25:0)+Math.max(0,-s.accel-9)*.8):0}
   }};
 }
 return {jobs,create};
})();
