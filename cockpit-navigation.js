/* Shared mission guidance for the world-space HUD and regional chart. */
(() => {
'use strict';
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const feetPerKm=3280.839895;
const normalize=a=>Math.atan2(Math.sin(a),Math.cos(a));
const distanceLabel=ft=>ft<328?Math.round(ft*.3048)+' m':(ft/feetPerKm).toFixed(2)+' km';
function bearing(from,to,heading){
 const angle=gap(from,to)<1?0:normalize(Math.atan2(to.x-from.x,to.z-from.z)-heading);
 const abs=Math.abs(angle);
 return {angle,turn:abs<.26?'Continue straight':abs>2.58?'Turn around':angle<0?'Bear left':'Bear right'};
}
function roadPath(from,target,track,branch){
 const dir=target.z>=from.z?1:-1,entry=target.z-180*dir;
 if((entry-from.z)*dir<0)return branchPath(from,target,branch,dir);
 const start={x:track(from.z)+dir*5,z:from.z},out=[start];
 const n=Math.max(1,Math.ceil(Math.abs(entry-from.z)/96));
 for(let i=1;i<=n;i++){const z=from.z+(entry-from.z)*i/n;out.push({x:track(z)+dir*5,z});}
 return out.concat(branchPath(out.at(-1),target,branch,dir));
}
function branchPath(from,target,branch,dir){
 const points=dir>0?(branch||[]):[...(branch||[])].reverse();
 return points.filter(p=>(p.z-from.z)*dir>=0&&(target.z-p.z)*dir>1).concat(target);
}
function follow(from,target,heading,{path,speed=0}={}){
 const points=path?.length>1?path:null;
 if(!points)return {...bearing(from,target,heading),feet:gap(from,target),path:null};
 let selected=null;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,n=dx*dx+dz*dz;
  if(n<.001)continue;
  const t=Math.max(0,Math.min(1,((from.x-a.x)*dx+(from.z-a.z)*dz)/n)),p={x:a.x+t*dx,z:a.z+t*dz};
  const error=gap(from,p);
  if(!selected||error<selected.error)selected={p,i,error};
 }
 if(!selected)return {...bearing(from,target,heading),feet:gap(from,target),path:null};
 const legs=[selected.p,...points.slice(selected.i)];
 const feet=selected.error+legs.reduce((sum,q,i)=>sum+(i?gap(q,legs[i-1]):0),0);
 let remaining=Math.min(155,63+Math.abs(speed)*.88), aim=selected.p;
 if(selected.error<38){
  aim=legs.at(-1);
  for(let i=1;i<legs.length;i++){
   const a=legs[i-1],b=legs[i],length=gap(a,b);
   if(length>remaining){const t=remaining/length;aim={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};break;}
   remaining-=length;
  }
 }
 return {...bearing(from,aim,heading),feet,path:[from,...legs]};
}
function paint(root,nav){
 if(!root)return;
 root.hidden=!nav;
 if(!nav)return;
 const set=(selector,value)=>{const e=root.querySelector(selector);if(e.textContent!==value)e.textContent=value;};
 set('.nav-step',nav.step);set('.nav-place',nav.label);set('.nav-instruction',nav.action);set('.nav-range',nav.range??'');
 const arrow=root.querySelector('.nav-arrow');arrow.style.setProperty('--nav-bearing',(nav.angle||0)+'rad');arrow.classList.toggle('nav-at-target',!!nav.arrived);
}
window.HighwayCockpitNav={distanceLabel,follow,roadPath,paint};
})();
