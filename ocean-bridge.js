/* Fictional US-89 ocean crossing and service lanes. */
(() => {
'use strict';
const finite=Number.isFinite, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n);};
const lerp=(a,b,t)=>a+(b-a)*t, km=ft=>ft>=328?(ft/3280.84).toFixed(2)+' km':Math.round(ft*.3048)+' m';
window.HighwayOceanBridge=({host=null,track,grade,notify=()=>{}}={})=>{
 const cx=z=>track(z),g=z=>grade(z);
 const from=36380,to=47180,waterFrom=35960,waterTo=47570,seaLevel=-53,waterHalfWidth=5700;
 const bayZ=41580,dockZ=48035,beginZ=35465;
 const swell=(z,c,w)=>smooth((w-Math.abs(z-c))/(w*.44));
 const stationAt=z=>swell(z,bayZ,286),shoreFade=z=>smooth((z-waterFrom)/420)*smooth((waterTo-z)/420);
 function edge(z){const active=z>=from&&z<=to;return {active,left:active?15.2:12.6,right:active?15.2+27.4*stationAt(z):12.6};}
 const layout={from,to,waterFrom,waterTo,seaLevel,waterHalfWidth};
 function terrain(x,y,z){const dx=Math.abs(x-cx(z)),transition=Math.min(z-from,to-z);
  const causeway=1-smooth((70-dx)/54)*(1-smooth(transition/220));
  const a=shoreFade(z)*smooth((waterHalfWidth+620-dx)/625)*causeway;
  return lerp(y,Math.min(y,seaLevel-8),a);}
 const spot=(id,label,z,offset,radius)=>({id,label,name:label,z,x:cx(z)+offset,y:g(z)+.34,radius,ground:true});
 const assist=spot('ocean-assist','Bridge service bay',bayZ,27.5,29),safe=spot('ocean-dock','North Harbor recovery lot',dockZ,26,33);
 const spawn={z:beginZ,x:cx(beginZ)+6.2,heading:Math.atan2(cx(beginZ+4)-cx(beginZ-4),8)};
 function branch(id,label,at,offset){
  const a=at-247,b=at+247,points=[];
  for(let z=a;z<=b;z+=9)points.push({x:cx(z)+offset*swell(z,at,247),z,y:g(z)+.067});
  return {id,kind:'connector',label,halfWidth:10.7,points,signs:[{x:cx(a-55)+21,z:a-55,y:g(a-55),kind:'guide',name:label,side:1}]};
 }
 const roads=[branch('ocean-service-bay','BRIDGE SERVICE BAY',bayZ,27.5),branch('ocean-harbor-lot','NORTH HARBOR RECOVERY',dockZ,26)];
 function draw({box:B,line:L,quad:Q,label}){
  const concrete='b8c1c5',steel='526670',amber='ffd18a';
  for(let z=waterFrom;z<waterTo;z+=320){
   const next=Math.min(waterTo,z+320);
   for(let b=-5;b<5;b++){
    const x=b*1140,r=x+1140;
    Q([cx(z)+x,seaLevel,z],[cx(next)+x,seaLevel,next],[cx(next)+r,seaLevel,next],[cx(z)+r,seaLevel,z],['355f7a','386782','3b6b87'][(b+6+Math.floor(z/320))%3],'water');
   }
  }
  for(let z=from;z<to;z+=38){
   const next=Math.min(to,z+38),a=edge(z),b=edge(next),p=(q,o,h)=>[cx(q)+o,g(q)+h,q];
   Q(p(z,-a.left,.17),p(next,-b.left,.17),p(next,-12.65,.17),p(z,-12.65,.17),'77858b','concrete');
   Q(p(z,12.65,.17),p(next,12.65,.17),p(next,b.right,.17),p(z,a.right,.17),'77858b','concrete');
   for(const side of [-1,1]){
    const u=side<0?-a.left:a.right,v=side<0?-b.left:b.right;
    const face=[p(z,u,-3.85),p(next,v,-3.85),p(next,v,.17),p(z,u,.17)];
    if(side<0)face.reverse();
    Q(...face,'46595f','concrete');
    L(p(z,u,2.53),p(next,v,2.53),.42,steel,'metal');
    L(p(z,u,1.06),p(next,v,1.06),.29,steel,'metal');
    B(cx(z)+u,g(z)+1.35,z,.48,2.7,.62,concrete,'concrete');
    if(Math.round((z-from)/38)%7===0)B(cx(z)+u-side*.17,g(z)+2.53,z,.32,.24,1.2,amber,'light');
   }
  }
  for(let z=from+130;z<to;z+=432){
   const y=g(z)-3.85,lower=seaLevel-13;
   for(const side of [-1,1])B(cx(z)+side*10,(y+lower)*.5,z,4.9,y-lower,6.7,concrete,'concrete');
   B(cx(z),y-1.2,z,28.6,2.44,8.5,steel,'metal');
  }
  for(const z of [38320,42120,45540]){
   const y=g(z);
   for(const side of [-1,1]){
    const x=cx(z)+side*17.4;
    B(x,(y+70+seaLevel-9)/2,z,4.4,y+70-seaLevel+9,5.9,concrete,'concrete');
    for(const dir of [-1,1])for(let j=1;j<6;j++){
     const d=z+dir*j*102;L([x,y+63,z],[cx(d)+side*edge(d)[side<0?'left':'right'],g(d)+2.5,d],.42,'c2d1d2','metal');
    }
   }
   B(cx(z),y+55,z,39.4,3.38,5.2,steel,'metal');
  }
  for(const site of [assist,safe]){
   const a=site.z-27,b=site.z+27;
   for(const side of [-1,1]){const x=site.x+side*8.8;Q([x,g(a)+.27,a],[x,g(b)+.27,b],[x+.45,g(b)+.27,b],[x+.45,g(a)+.27,a],amber,'line');}
   label?.(site,site.label.toUpperCase());
  }
 }
 return {layout,roads,edge,terrain,draw,reset(){},state:()=>null};
};
})();
