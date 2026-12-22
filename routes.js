/* All three street grids share the same physical map. Units are feet. */
window.Routes89=(()=>{
 const split=20300,join=29600,span=join-split,step=10260;
 const ids=[-1,0,1],names=['New York','Toronto','London'],numbers=[404,401,406];
 const streets=[
 ['Battery Pl','Wall St','Fulton St','Canal St','Houston St','14th St','23rd St','34th St','42nd St'],
 City401.streets,
 ['Embankment','Parliament Sq','Whitehall','Strand','Fleet St','Piccadilly','Regent St','Oxford St','Baker St']];
 const avenues=[
 ['West St','Greenwich St','Church St','Broadway','Fifth Ave','Madison Ave','Park Ave','Lexington Ave','First Ave'],
 City401.avenues,
 ['Park Lane','Bond St','Haymarket','Charing Cross','Westminster','Wellington St','Kingsway','Holborn','Bishopsgate']];
 const places=[['Empire Tower','Madison Arena','Civic Center','Fulton Market'],City401.cityStops.map(p=>p.label),['Westminster','Oval','Guildhall','Borough Market']];
 const t=z=>Math.max(0,Math.min(1,(z-split)/span));
 const centre=(id,z)=>{const u=t(z);return id*step*u*u*(3-2*u)};
 const slope=(id,z)=>id*step*6*t(z)*(1-t(z))/span;
 const index=(x,z)=>z<split+120||z>34620?0:Math.abs(x)>Math.max(28,centre(1,z)/2)?Math.sign(x):0;
 const links=[31080,33240],forkStart=28440;
 // Two south-side feeders join the street grid on either side of the through road.
 const fork=(id,s,z)=>{
  const u=Math.max(0,Math.min(1,(z-forkStart)/(29970-forkStart)));
  return centre(id,z)+s*(17+1063*u*u*(3-2*u))
 };
 const forkSlope=(id,s,z)=>(fork(id,s,z+1)-fork(id,s,z-1))*.5;
 const drives=[];
 for(const i of ids)for(const s of [-1,1]){
  const a=[];for(let z=forkStart;z<30000;z+=30)a.push({x:fork(i,s,z),z});
  a.push({x:fork(i,s,30000),z:30000});drives.push(a)
 }
 for(const z of links)for(const i of [-1,0])drives.push([{x:i*step+2160,z},{x:(i+1)*step-2160,z}]);
 const inLink=(x,z)=>Math.abs(x)<=step+2160&&Math.abs(x-index(x,z)*step)>2160&&links.some(a=>Math.abs(z-a)<30.01);
 function street(x,z){
  if(z<split-50||z>34620)return null;
  const id=index(x,z),off=x-centre(id,z),m=slope(id,z),d=Math.abs(off)/Math.hypot(1,m);
  if(inLink(x,z))return {inside:true,y:40.1,dist:Math.min(...links.map(q=>Math.abs(q-z))),slope:0,heading:Math.PI/2,road:{label:z<32160?'Harbor Parkway':'North Express'}};
  if(City401.inGrid(z))return City401.street(off,z);
  if(z>=forkStart&&z<30000)for(const s of [-1,1]){
   const dir=forkSlope(id,s,z),gap=Math.abs(x-fork(id,s,z))/Math.hypot(1,dir);
   if(gap<17.5)return {inside:true,y:40.25,dist:gap,slope:0,heading:Math.atan(dir),road:{label:avenues[id+1][4+s*2]}}
  }
  if(id&&z<=join+400&&d<34)return {inside:true,y:40.24,dist:d,slope:0,heading:Math.atan(m),road:{label:'Hwy '+numbers[id+1]}};
  return null
 }
 function distance(id,z,end=30000){
  let sum=0;
  for(let q=z;q<end;q+=100)sum+=Math.min(100,end-q)*Math.hypot(1,slope(id,q+50));
  return sum
 }
 function path(id,a=split,b=30000,lane=7){
  const out=[];for(let q=a;q<b;q+=50)out.push({x:centre(id,q)+lane,z:q});
  out.push({x:centre(id,b)+lane,z:b});return out
 }
 function guidance(x,z,yaw,time){
  const id=index(x,z),i=id+1,dx=x-centre(id,z);
  if(z<split+650&&Math.abs(x)<120)return {street:'404   ↖     401   ↑     406   ↗',hint:'New York · Toronto · London'};
  if(inLink(x,z)){
   const dir=Math.sin(yaw)>0?1:-1,goal=Math.round(x/step+dir*.5),km=(Math.abs(goal*step-x)-2160)*.0003048;
   return {street:z<32160?'Harbor Parkway':'North Express',hint:names[goal+1]+' · '+km.toFixed(1)+' km'}
  }
  if(z>=forkStart&&z<29958&&Math.abs(dx)>38)return {street:'City entrance',hint:avenues[i][4+Math.sign(dx)*2]};
  if(z<29958)return {street:'HWY '+numbers[i]+' · '+names[i],hint:Math.cos(yaw)>0?(distance(id,z)*.0003048).toFixed(1)+' km to downtown':'South to valley'};
  const data=City401.guidance(dx,z,yaw,time);
  if(id)for(const [old,values] of [[City401.avenues,avenues[i]],[City401.streets,streets[i]]])old.forEach((s,n)=>{data.hint=data.hint.replace(s,values[n]);if(data.street===s)data.street=values[n]});
  if(Math.abs(Math.sin(yaw))>.7&&links.some(a=>Math.abs(z-a)<36)&&Math.abs(dx)>1830&&Math.sign(dx)===Math.sign(Math.sin(yaw))&&Math.abs(id+Math.sign(dx))<=1)data.hint='Straight to '+names[i+Math.sign(dx)];
  if(id&&z>34230&&Math.cos(yaw)>.7)data.hint='Turn left or right';
  return data
 }
 return {drives,links,inLink,forkStart,fork,forkSlope,split,join,step,ids,names,numbers,streets,avenues,places,centre,slope,index,street,distance,path,guidance}
})();
