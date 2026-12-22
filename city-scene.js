/* Stream city geometry in city blocks rather than submitting the entire district per frame. */
(() => {
'use strict';
const city=window.City401;
const {block:B,entry,exit,extent:limit,base:Y,start,taper,end}=city;
const pi=Math.PI;
const colors={};
const C=h=>colors[h]??(colors[h]=[0,2,4].map(k=>parseInt(h.slice(k,k+2),16)/255));
const salt=i=>{const n=Math.sin(i*372.214+.5)*71123.625;return n-Math.floor(n)};
const glass=17,glow=18,masonry=19,leaf=20,signFace=21,letter=22;
const steel=C('65737f'),line=C('fff4d1'),amber=C('fbc145'),lamp=C('ffecac'),asphalt=C('3d444e');
const foliage=['437f44','75a845','40874e','5d9948','86ad4b','448060','82973e','297251'];
const walls=['367196','426d89','285078','4685a0','4d8499','4b6286','345b7a','78a2b5','2a4869','478ba5','5a93af'];
const lawns=['72a455','61934e','629955','679d4a','75a34f'];
window.HighwayCityScene=({Geo,M,grade,track,upload,draw:rawDraw,glyph,soft,region=0})=>{
 const origin=region*Routes89.step;
 const draw=(mesh,x,y,z,...args)=>rawDraw(mesh,x+origin,y,z,...args);
 const tiles=[];
 const queue=(x,z,r,range,make,far=0)=>tiles.push({x,z,r,range,make,far});
 function plane(g,x,y,z,w,d,c,m=0){
  const a=w/2,b=d/2;
  g.q([x-a,y,z-b],[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],c,m);
 }
 // Crown quads, rooted at pavement level. The renderer turns each toward the camera.
 function tree(g,x,y,z,h,k,small=false){
  if(!clearOfRoad(x,z))return;
  const r=h*(.235+salt(k)*.117),n=small?5:7;
  const l=x-h*.5,b=x+h*.5,params=[x,y,h],mat=26+((k>>>0)%8);
  if(soft)g.tri([x,y,z],[x,y+h,z],[b,y,z],params,mat);
  else g.q([l,y,z],[l,y+h,z],[b,y+h,z],[b,y,z],params,mat);
  const sh=C('456d3e');
  for(let i=0;i<n;i++){
   const at=j=>[x+2+Math.cos(j*2*pi/n)*r,y+.07,z-3+Math.sin(j*2*pi/n)*r*.81];
   g.tri([x+2,y+.07,z-3],at(i+1),at(i),sh,M.line);
  }
 }
 function light(g,x,z,y,side,cross=false){
  if(z>20200&&z<29970&&!clearOfRoad(x,z))return;
  const k=cross?0:side,j=cross?side:0;
  g.box(x,y+13,z,.43,26,.43,steel,M.metal);
  g.box(x-3*k,y+25.85,z-3*j,cross?.4:6.1,.35,cross?6.1:.4,steel,M.metal);
  g.box(x-6*k,y+25.7,z-6*j,cross?1.35:3.8,.52,cross?3.8:1.35,lamp,M.light);
 }
 function board(g,x,y,z,w,h,co,side=1,mat=signFace){
  const a=w/2*side,b=h/2;
  g.q([x-a,y-b,z],[x-a,y+b,z],[x+a,y+b,z],[x+a,y-b,z],co,mat);
 }
 function words(g,x,y,z,s,txt,ink,side=1){
  const left=(txt.length*4-1)*.5;
  for(let k=0;k<txt.length;k++)for(let j=0;j<5;j++)for(let i=0;i<3;i++){
   if(glyph[txt[k]]?.[j]?.[i]!=='1')continue;
   let n=1;while(i+n<3&&glyph[txt[k]][j][i+n]==='1')n++;
   board(g,x+(k*4+i+n*.5-left)*s*side,y+(2-j)*s,z-.16*side,(n-.04)*s,.99*s,ink,side,letter);
   i+=n-1;
  }
 }
 function gantry(g,z,text,lower,side=1){
  const x=track(z),h=grade(z);
  for(const sign of [-1,1])g.box(x+33*sign,h+15,z,.94,30,.94,steel,M.metal);
  for(const y of [26,29])g.box(x,h+y,z,67,.55,.65,steel,M.metal);
  const mid=x+13*side;
  board(g,mid,h+27,z-.7*side,36,11,line,side,23);
  board(g,mid,h+27,z-.8*side,35.5,10.5,C('00614d'),side);
  board(g,mid-12.95*side,h+27,z-side,7.6,7.6,line,side,24);
  board(g,mid-12.95*side,h+29.52,z-1.1*side,7.6,2.4,C('143d83'),side,25);
  words(g,mid-12.95*side,h+26,z-1.2*side,.56,'401',C('112d52'),side);
  words(g,mid+4*side,h+29,z-side,Math.min(.65,25/(text.length*4)),text,C('f6fff9'),side);
  words(g,mid+4*side,h+24.7,z-side,Math.min(.44,24/(lower.length*4)),lower,C('e1feee'),side);
 }
 function highway(g,from,to){
  function ribbon(z,offset,height){return [track(z)+offset,grade(z)+height,z]}
  for(let z=from;z<to;z+=20){
   const r=Math.min(to,z+20),w=city.width(z),q=city.width(r);
   const strip=(a,b,c,d,h,co,m)=>g.q(ribbon(z,a,h),ribbon(r,c,h),ribbon(r,d,h),ribbon(z,b,h),co,m);
   strip(-w,w,-q,q,.045,asphalt,M.asphalt);
   for(const s of [-1,1]){
    const lane=(a,b,c,d,h,co,m)=>s===1?strip(a,b,c,d,h,co,m):strip(-b,-a,-d,-c,h,co,m);
    lane(w,w+5,q,q+5,.01,C('646763'),M.asphalt);
    lane(w-1,w-.45,q-1,q-.45,.145,line,M.line);
    lane(.48,.9,.48,.9,.155,amber,M.line);
    if(w>23&&Math.floor(z/20)%2===0)lane(13.9,14.34,13.9,14.34,.16,line,M.line);
    lane(w+5,w+72,q+5,q+72,-.08,C('6a9f46'),M.sand);
   }
  }
 }
 // Continuous green verges, low folds and tree belts replace the desert approach.
 function grove(g,a,b){
  for(const side of [-1,1]){
   const cols=[58,108,190,380,720,1500,2420];
   const at=(z,j)=>{
    const d=cols[j],undulation= j===0?-.28:Math.min(1,j/3)*(.73+.58*Math.cos(z*.0048+j))*(d*.096);
    const flat=0;
    return [track(z)+side*d,grade(z)-.38+undulation*flat,z];
   };
   for(let z=a;z<b;z+=80){
    const end=Math.min(b,z+80);
    for(let j=0;j<cols.length-1;j++){
     const points=[at(z,j),at(end,j),at(end,j+1),at(z,j+1)];
     if(side<0)points.reverse();
     g.q(...points,C(lawns[(j+1)%5]),M.sand);
    }
   }
   if(a<exit&&a>22000){
    for(let z=a+45;z<b;z+=96){
     const k=Math.round(z+side*254),p=at(z,1),d=16+salt(k)*66;
     tree(g,p[0]-side*d*.62,p[1]-.8,z,24+salt(k+2)*23,k,true);
     for(let j=2;j<5;j++){
      const [x,y,q]=at(z,j);
      tree(g,x+salt(k+j)*42,y-3,q,42+salt(k+j*33)*37,k+j,true);
     }
    }
   }
  }
 }
 function spur(g,a,b){
  const route=window.Routes89,s=region;
  for(let z=a;z<b;z+=30){
   const end=Math.min(b,z+30),at=(q,d,h)=>[route.centre(s,q)-origin+d*Math.hypot(1,route.slope(s,q)),Y+h,q];
   const lay=(u,v,h,c,m)=>g.q(at(z,u,h),at(end,u,h),at(end,v,h),at(z,v,h),c,m);
   if(z>21200)lay(-1300,1300,-.61,C('698950'),M.sand);
   lay(-33,33,.17,C('697071'),M.asphalt);lay(-29,29,.19,asphalt,M.asphalt);
   if(z>20900){
    for(let d of [-1,1]){
     lay(28*d-.34,28*d+.34,.237,line,M.line);
     lay(.7*d-.26,.7*d+.26,.239,amber,M.line);
     if(Math.floor(z/30)%2===1)lay(14*d-.25,14*d+.25,.235,line,M.line);
     let key=Math.floor(z/30)+d*3;
     if(z%150===0&&z>21050){
      let q=at(z,39*d,0);light(g,q[0],q[2],q[1],d);
      for(let n=0;n<4;n++){
       let r=at(z+35*n,d*(59+salt(key+n)*119),-.81);
       tree(g,...r,21+salt(key+8*n)*31,key+n*244,n>1);
      }
     }
    }
   }
  }
 }
 function directionSign(g,z,x,title,sub,colour='006455',w=37){
  const h=grade(z);
  board(g,x,h+27,z-1,w,12,line,1,23);
  board(g,x,h+27,z-1.3,w-.7,11.3,C(colour),1);
  words(g,x,h+29.3,z-1.6,Math.min(.75,(w-2)/(title.length*4)),title,line);
  words(g,x,h+24.6,z-1.7,Math.min(.55,(w-2)/(sub.length*4)),sub,C('effbcd'))
 }
 if(region){
  for(let a=20310;a<29970;a+=480){
   const b=Math.min(29970,a+480);
   queue(Routes89.centre(region,(a+b)/2)-origin,(a+b)/2,590,soft?2800:6000,g=>spur(g,a,b))
  }
  for(let q of [21800,24530,27020,28200,29520]){
   const x=Routes89.centre(region,q)-origin;
   queue(x,q,85,1500,g=>{
    const start=g.a?.length||0;
    g.box(x+45,55,q,1.3,30,1.3,steel,M.metal);g.box(x+26,70,q,39,.75,1.4,steel,M.metal);
    directionSign(g,q,x+15,region<0?'NEW YORK':'LONDON',Routes89.numbers[region+1]+'  '+(q===28200?'EXITS':q>29000?'CITY':Math.round(Routes89.distance(region,q)*.0003048)+' KM'))
    const angle=Math.atan(Routes89.slope(region,q)),cs=Math.cos(angle),sn=Math.sin(angle);
    for(let j=start;j<(g.a?.length||0);j+=10){
     const a=g.a,u=a[j]-x,v=a[j+2]-q,nx=a[j+3],nz=a[j+5];
     a[j]=x+cs*u+sn*v;a[j+2]=q+cs*v-sn*u;a[j+3]=nx*cs+nz*sn;a[j+5]=nz*cs-nx*sn
    }
   })
  }
 }else{
  for(let q of [15600,18100,20060,20540]){
   queue(track(q),q,96,1550,g=>{
    const mid=track(q),ground=grade(q);
    for(let k of [-1,1])g.box(mid+62*k,ground+15,q,1.1,30,1.1,steel,M.metal);
    g.box(mid,ground+30,q,125,.8,.8,steel,M.metal);
    for(let i=0;i<3;i++){
     const id=i-1,km=Math.round(Routes89.distance(id,q)*.0003048);
     directionSign(g,q,mid+id*39,Routes89.numbers[i]+' '+Routes89.names[i].toUpperCase(),['LEFT','AHEAD','RIGHT'][i]+' '+km+' KM',i===1?'005643':'164979')
    }
   })
  }
 }

 // Low frontage buildings graduate into the downtown core.
 for(let q=25300;q<=29600;q+=360)for(const d of [-1,1]){
  const k=q+4+region*121+d;
  const xx=Routes89.centre(region,q)+d*(370+185*salt(k))*Math.hypot(1,Routes89.slope(region,q));
  if(Routes89.index(xx,q)!==region)continue;
  if(q>28100&&q<29600)continue;
  const x=xx-origin;
  queue(x,q,225,soft?1650:3850,g=>{
   for(let j=-1;j<=1;j++){
    const xx=x+40*salt(k+j),z=q+j*117;
    const h=33+salt(k+22*j)*100+(q-25300)*.016;
    building(g,xx,z,138,96,Y-2,h,C(['889b96','72879a','a48673'][(k+j)%3]),j?masonry:glass);
    g.box(xx,Y+h,z,63,3,41,steel,M.metal);
    tree(g,xx-d*100,Y-.67,z,42+salt(k*7+j)*32,k+j,true)
   }
  })
 }
 if(!region)for(const [s,t] of [[taper,entry-30],[exit+30,end]]){
  for(let a=s;a<t;a+=480){
   const b=Math.min(t,a+480);
   queue(0,(a+b)/2,300,soft?3300:7800,g=>{highway(g,a,b);grove(g,a,b)});
   queue(0,(a+b)/2,280,soft?1100:3000,g=>{
    for(let z=a+58;z<b;z+=160)for(const side of [-1,1]){
     const x=track(z)+side*(city.width(z)+7);
     light(g,x,z,grade(z),side);
     for(let j=0;j<3;j++){
      const v=z+j*49,u=Math.round(v+side*313);
      if(v<22000||v>=b||v>entry-76&&v<exit+76)continue;
      tree(g,track(v)+(43+salt(u)*11)*side,grade(v)-.25,v,19+salt(u+5)*25,u);
     }
    }
   });
  }
 }
 if(!region)for(const [z,title,dist,side] of [[entry-city.km*2,'DOWNTOWN','2 KM',1],[entry-city.km,'DOWNTOWN','1 KM',1],[entry-465,'DOWNTOWN','CITY STREETS',1],[entry-1180,'SUMMIT','SOUTH',-1],[exit+180,'HARBOR','BRIDGE',1]]){
  queue(0,z,40,1500,g=>gantry(g,z,title,dist,side));
 }
 // Route 404, 401 and 406 split into downtown and two district entrances.
 const R=Routes89;
 function clearOfRoad(x,z){
  if(Plazas.inLot(x+origin,z))return false;
  const wx=x+origin;
  if(z>=20250&&z<30000){
   for(const i of R.ids){
    if(Math.abs(wx-R.centre(i,z))<36*Math.hypot(1,R.slope(i,z)))return false;
    if(z>R.forkStart-12)for(const s of [-1,1])if(Math.abs(wx-R.fork(i,s,z))<22*Math.hypot(1,R.forkSlope(i,s,z)))return false
   }
  }
  return true
 }
 for(const s of [-1,1]){
  for(let a=R.forkStart;a<29970;a+=360){
   let b=Math.min(29970,a+360);
   const loc=z=>R.fork(region,s,z)-origin;
   queue(loc((a+b)*.5),(a+b)*.5,485,soft?1800:4000,g=>{
    const point=(z,d,h)=>[loc(z)+d*Math.hypot(1,R.forkSlope(region,s,z)),Y+h,z];
    for(let q=a;q<b;q+=15){
     let end=Math.min(q+15,b);
     const strip=(l,r,h,color,m)=>g.q(point(q,l,h),point(end,l,h),point(end,r,h),point(q,r,h),color,m);
     strip(-18,18,.055,C('767873'),M.asphalt);strip(-15,15,.204,asphalt,M.asphalt);
     if(q>28635)for(let n of [-1,1]){
      strip(n*14.25-.29,n*14.25+.29,.28,line,M.line);
      strip(n*.53-.2,n*.53+.2,.28,amber,M.line);
      if(q%180===0){
       const [x,y,z]=point(q,n*24,0);if(clearOfRoad(x,z))light(g,x,z,y,n);
       const p=point(q,n*55,0);tree(g,...p,27+salt(q)*15,q,true)
      }
     }
    }
   })
  }
 }
 // Two full-width east-west arterials meet the existing signal-controlled intersections.
 if(!region)for(const dir of [-1,1])for(const z of R.links){
  const gap=R.step-2*limit-60;
  for(let q=0;q<gap;q+=360){
   const len=Math.min(360,gap-q),u=dir*(limit+30+q),x=u+dir*len*.5;
   queue(x,z,236,soft?2150:4800,g=>{
    plane(g,x,Y-.37,z,len,840,C('5b8947'),M.sand);
    plane(g,x,Y+.03,z,len,68,C('737478'),M.asphalt);
    plane(g,x,Y+.08,z,len,60,asphalt,M.asphalt);
    for(const s of [-1,1]){
     plane(g,x,Y+.16,z+s*.65,len,.46,amber,M.line);
     plane(g,x,Y+.16,z+s*29,len,.63,line,M.line);
     for(let j=0;j<len;j+=36)plane(g,u+dir*(j+7),Y+.165,z+s*14,14,.54,line,M.line);
     for(let j=72;j<len;j+=180){
      const xx=u+dir*j;
      light(g,xx,z+s*38,Y,s,true);
      if(q>260&&q<gap-350){
       tree(g,xx,Y-.3,z+s*63,32+salt(xx)*27,q+j,true);
       tree(g,xx+55,Y-.3,z+s*105,50+salt(xx+47)*35,q+j+7,true)
      }
     }
     if(q>540&&q<gap-600){
      g.box(x,Y+2,z+s*34,len,.74,.7,steel,M.metal);
      for(let j=9;j<len;j+=30)g.box(u+dir*j,Y+.92,z+s*34,.63,2.4,.63,steel,M.metal)
     }
    }
   });
   if(q>570&&q<gap-660&&q%720===0)queue(x,z,270,soft?2200:4100,g=>{
    const k=q+z+312;
    for(let j=0;j<3;j++){
     const xx=x+j*122-125,zz=z+(j%2?1:-1)*(168+salt(k+j)*220);
     building(g,xx,zz,93+salt(k)*35,103,Y-2,43+salt(k+j*37)*115,C(j===0?'a68876':'627f93'),j===2?glass:masonry);
     tree(g,xx-47,Y-.56,zz+76,51,k+j,true)
    }
   });
  }
  for(const moving of [-1,1]){
   const x=dir*(limit+30+(dir===moving?800:gap-800)),dest=R.names[1+(dir===moving?dir:0)].toUpperCase();
   queue(x,z,60,1050,g=>{
    const sign=new Geo();board(sign,0,Y+24,0,35,9,line,1,23);
    board(sign,0,Y+24,-.24,34,8,C('0c5749'));words(sign,0,Y+24,-.6,.82,dest,line);
    // Rotate the gantry to face cross-city traffic.
    if(sign.a)for(let k=0;k<sign.a.length;k+=10){
     const p=sign.a;g.a.push(x+p[k+2]*moving,p[k+1],z-(p[k]+14)*moving,p[k+5]*moving,p[k+4],-p[k+3]*moving,...p.slice(k+6,k+10))
    }
    g.box(x,Y+13,z-35*moving,1,26,1,steel,M.metal);g.box(x,Y+26,z-18*moving,1,.9,34,steel,M.metal)
   })
  }
 }

 // Podiums, towers and lantern crowns share facade materials. Vertical panels preserve perspective in canvas mode.
 function building(g,x,z,w,d,y,h,co,style=glass){
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;
  const top=y+h;
  const corners=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
  for(let i=0;i<4;i++){
   const [a,b]=corners[i],[u,v]=corners[(i+1)%4];
   const tint=i%2?co.map(c=>c*.86):co;
   const steps=soft?Math.ceil(h/210):1;
   for(let n=0;n<steps;n++){
    const lo=y+h*n/steps,hi=y+h*(n+1)/steps;
    g.q([a,lo,b],[a,hi,b],[u,hi,v],[u,lo,v],tint,style);
   }
  }
  plane(g,x,top,z,w,d,C('89969e'),M.concrete);
 }
 function tower(g,x,z,w,d,h,k,detail){
  const co=C(walls[k%walls.length]),style=k%4===0?masonry:k%3===0?glow:glass;
  const baseH=29+(k%3)*13;
  if(k%4===1&&h>158){
   if(detail)return;
   const u=(Math.floor(k/4)%4)*.25;
   building(g,x,z,w+6,d+6,Y,baseH,co,masonry);
   building(g,x,z,w*.68,d*.68,Y+baseH,h*.74,co,glass);
   const panel=(a,b)=>{
    const p=(q,r)=>[a[0]+(b[0]-a[0])*q,Y+baseH+h*r,a[1]+(b[1]-a[1])*q];
    const count=soft?4:1;
    for(let n=0;n<count;n++){
     const l=n/count,r=(n+1)/count;
     g.photo(p(l,0),p(l,1),p(r,1),p(r,0),37,[u+.003+l*.244,.002,u+.003+r*.244,.99]);
    }
   };
   const corners=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
   corners.forEach((a,i)=>panel(a,corners[(i+1)%4]));
   return
  }
  if(!detail){
   building(g,x,z,w+20,d+20,Y,h<120?20:baseH,C(k%2?'b8ad98':'8d9b9e'),masonry);
   let y=Y+(h<120?20:baseH);
   const steps=k%5===0&&h>230?3:k%4===2?2:1;
   for(let j=0;j<steps;j++){
    const inc=steps===1?h:steps===2?h*(j===0?.77:.23):h*[.73,.16,.11][j];
    building(g,x,z,w*(1-j*.19),d*(1-j*.19),y,inc,co,style);y+=inc;
   }
   if(h>240){
    const size=1-(steps-1)*.19;
    const lightTone=C(['efba74','9bd1f3','97dacc','fcdeae'][k%4]);
    g.box(x,y-.95,z,w*size+1.2,2.3,d*size+1.2,lightTone,M.light);
    if(k%3===1)for(const u of [-1,1])g.box(x+u*(.5*w*size-1),y-h*.1,z-d*.5*size,1.6,h*.20,1.5,lightTone,M.light);
   }
   const cap=k%2===0?C('c6cbd0'):C('293951');
   g.box(x,y+3,z,w*.48,7,d*.43,cap,M.metal);
   if(h>390){
    const a=28+k%74;
    g.box(x,y+a*.5,z,1.5,a,1.5,steel,M.metal);
    g.box(x,y+a,z,3,3,3,C('ff6555'),M.light);
   }
  }else{
   const trim=C(k%3?'d5dbe0':'354551');
   const podium=h<120?20:baseH;
   for(const s of [-1,1]){
    for(const t of [-1,1])g.box(x+s*(w*.5-.66),Y+podium+h*.29,z+t*(d*.5-.66),2.6,h*.58,2.6,trim,M.metal);
    g.box(x,Y+12,z+s*(d*.5+13),w*.76,1.6,7,C(k%2?'a74034':'144d54'),M.paint);
    g.box(x+s*(w*.5+13),Y+12,z,7,1.6,d*.76,C(k%2?'a74034':'144d54'),M.paint);
    for(const i of [-1,1]){
     g.box(x+i*w*.29,Y+5.3,z+s*(d*.5+14),1,10.6,1,steel,M.metal);
     g.box(x+s*(w*.5+14),Y+5.3,z+i*d*.29,1,10.6,1,steel,M.metal);
    }
   }
  }
 }
 function needle(g,x,z){
  const concrete=C('bdc5cc'),night=C('203a50'),band=C('ed734c');
  const ring=(lo,h,r,q,co,m=M.metal)=>g.cyl(x,Y+lo+h*.5,z,r,h,co,m,1,soft?12:24,q);
  ring(0,48,98,82,concrete,M.concrete);
  ring(48,912,52,21,concrete,M.concrete);
  for(let i=0;i<3;i++){
   const a=i*2*pi/3+.4;
   const v=(r,angle,h)=>[x+r*Math.cos(angle),Y+h,z+r*Math.sin(angle)];
   g.q(v(68,a-.105,32),v(24,a-.105,960),v(24,a+.105,960),v(68,a+.105,32),night,0);
  }
  ring(941,34,26,82,night);ring(975,10,83,84,concrete);ring(985,29,84,87,C('175278'),glass);
  ring(1014,6,87,87,band,M.light);ring(1020,18,87,77,night);ring(1038,5,77,77,lamp,M.light);ring(1043,28,77,27,concrete);
  ring(1071,169,23,14,concrete);ring(1240,18,14,28,night);ring(1258,21,28,14,night);
  ring(1279,115,11,7,concrete);ring(1394,34,7,6,band);ring(1428,119,6,3,concrete);
  ring(1547,40,3,1,band,M.light);
 }
 // The curved glass roof west of the observation tower echoes the skyline reference.
 function sail(g,x,z){
  const steps=13,front=z-70,back=z+70,blue=C('326789'),edge=C('88b3c2');
  const at=(q,depth,offset=0)=>[x-76+151*Math.sqrt(Math.max(0,1-q*q))+offset,Y+q*687,depth];
  for(let i=0;i<steps;i++){
   const lo=i/steps,hi=(i+1)/steps,base=Y+687*lo,top=Y+687*hi;
   g.q([x-76,base,front],[x-76,top,front],at(hi,front),at(lo,front),blue,glass);
   g.q([x-76,base,back],at(lo,back),at(hi,back),[x-76,top,back],blue,glass);
   g.q(at(lo,front),at(hi,front),at(hi,back),at(lo,back),C('548fa5'),glow);
   g.q(at(lo,front-.6,-6),at(hi,front-.6,-6),at(hi,front-.6,1),at(lo,front-.6,1),edge,M.metal);
  }
  g.q([x-76,Y,back],[x-76,Y+687,back],[x-76,Y+687,front],[x-76,Y,front],blue,glass);
 }
 function stadium(g,x,z){
  g.cyl(x,Y+38,z,177,76,C('98aaba'),masonry,1,24,194);
  for(let i=0;i<5;i++)g.cyl(x,Y+83+i*14,z,195*Math.cos(i*.286),14,C(i%2?'edf7fa':'dce7f1'),M.metal,1,24,195*Math.cos((i+1)*.286));
 }
 // Sculpture at the southern end of Fifth Avenue, facing the incoming 404.
 function liberty(g,x,z){
  const bronze=C('68dac1'),jade=C('53b793'),shadow=C('337964'),rim=C('9efdd3');
  const ledge=C('dec9a2'),stone=C('b69771'),dark=C('564c43'),flame=C('ffb230');
  const at=(a,b,c)=>[x+a,Y+b,z+c];
  const box=(u,h,v,w,d,tone,mat=M.plain)=>g.box(x,Y+u+h*.5,z+v,w,h,d,tone,mat);
  g.ellipse(x,Y+.48,z,166,176,C('438593'),M.line);
  g.ellipse(x,Y+.52,z,132,142,C('80b5bb'),M.line);
  g.cyl(x,Y+4,z,114,8,stone,M.concrete,1,22);
  // Eleven bastions of the star-shaped fort.
  for(let j=0;j<11;j++){
   const p=(n,r,h)=>at(Math.cos(n*pi/11)*r,h,Math.sin(n*pi/11)*r);
   const a=2*j,b=a+1,c=a+2;
   g.tri(p(a,86,13),p(b,126,13),p(c,86,13),ledge,0);
   g.q(p(a,86,5),p(a,86,13),p(b,126,13),p(b,126,5),stone,0);
   g.q(p(b,126,5),p(b,126,13),p(c,86,13),p(c,86,5),stone,0)
  }
  g.cyl(x,Y+11,z,86,6,ledge,M.concrete,1,22);
  for(const [u,h,w,c] of [[14,5,112,stone],[19,6,105,ledge],[25,12,96,stone],[37,5,99,ledge],[42,23,79,stone],[65,4,85,ledge],[69,31,69,stone],[100,4,74,ledge],[104,9,66,stone],[113,4,78,ledge],[117,5,82,stone],[122,4,79,ledge],[126,10,64,dark],[136,4,68,ledge]])box(u,h,0,w,w,c);
  for(let i=-2;i<=2;i++)for(const s of [-1,1]){
   g.box(x+i*11,Y+88,z+s*34.7,6,17,.8,dark);
   g.box(x+s*34.7,Y+88,z+i*11,.8,17,6,dark);
   g.box(x+i*13,Y+131,z+s*32,3,10,3,stone);
   g.box(x+s*32,Y+131,z+i*13,3,10,3,stone)
  }
  box(43,19,-40,15,2,dark,0);
  board(g,x,Y+55,z-41.3,57,11,C('224c48'));words(g,x,Y+55,z-41.7,1.38,'LIBERTY',lamp);
  // Asymmetric draped robe, neck, profile and hair. Vertical pleats catch side light.
  function skin(rings,n,c,fold=0){
   const pt=(j,i)=>{
    const [h,cx,cz,rx,rz]=rings[j],a=2*pi*i/n+j*fold*.33,k=1+fold*(i%2?1:-1);
    return at(cx+Math.cos(a)*rx*k,h,cz+Math.sin(a)*rz*k)
   };
   for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
    const tone=c.map(v=>v*(.89+.18*salt(i*33)+(i%2?.07:-.07)));
    g.q(pt(j,i),pt(j+1,i),pt(j+1,i+1),pt(j,i+1),tone,34)
   }
  }
  skin([[139,0,1,27,22],[148,1,1,24,20],[167,2,2,20,17],[191,4,1,17,15],[206,4,0,16,12],[218,2,-1,19,14],[227,0,1,21,12],[232,-2,0,11,9],[235,-1,0,6,6]],28,bronze,.095);
  skin([[228,-1,0,6,6],[236,-2,-2,5,6],[242,-2,-2,8,8],[251,-2,-2,8.2,8],[258,-2,-2,4,4],[261,-2,-2,.1,.1]],14,rim);
  skin([[230,-1,5,11,8],[248,-2,2,11,10],[257,-2,1,8,8],[261,-2,0,.2,.2]],16,jade,.07);
  const rod=(a,b,r,t,c,m=34,n=8)=>{
   const [u,v,w]=a,[p,q,f]=b,axis=[p-u,q-v,f-w],len=Math.hypot(...axis);
   const [l,h,k]=axis.map(i=>i/len),scale=Math.hypot(l,h)||1;
   const i1=[h/scale,-l/scale,0],i2=[k*l/scale,k*h/scale,-scale];
   const circ=(pt,rad,j)=>at(...pt.map((c,i)=>c+rad*(i1[i]*Math.cos(j*2*pi/n)+i2[i]*Math.sin(j*2*pi/n))));
   for(let j=0;j<n;j++)g.q(circ(a,r,j),circ(a,r,j+1),circ(b,t,j+1),circ(b,t,j),c,m)
  };
  for(let i=0;i<4;i++)rod([-17,230-i*5,-7],[16,211-i*6,-11],2.7,2.2,i%2?bronze:rim);
  rod([-16,222,0],[-26,241,-2],12,8,bronze);
  rod([-26,240,-2],[-33,272,-5],6,3.6,rim);
  rod([-34,268,-5],[-34,278,-5],4.7,4.6,bronze);
  rod([-34,262,-5],[-34,281,-5],2.2,3.1,shadow);
  const torch=(h,r,r2,dy,c,m=0)=>g.cyl(x-34,Y+h,z-5,r,dy,c,m,1,12,r2);
  torch(282,4,11,7,bronze);torch(286,12,12,2,rim);torch(289,7,6,5,shadow);
  torch(294,5,8,8,flame,M.light);torch(300,8,4,6,C('ffe280'),M.light);
  rod([-34,300,-5],[-31,313,-6],5,.2,flame,M.light);
  rod([-39,299,-4],[-42,307,-3],2.7,.2,C('ffe5a7'),M.light);
  rod([16,220,1],[25,197,-4],10,8,jade);
  rod([25,197,-4],[26,216,-11],7,4,bronze);
  const slab=(u,v,w)=>at(21+u+v*.31,217+v-u*.31,-13+w);
  for(const s of [-1,1])g.q(slab(-7,-14,s*2),slab(-7,14,s*2),slab(7,14,s*2),slab(7,-14,s*2),shadow);
  g.q(slab(-7,14,-2),slab(-7,14,2),slab(7,14,2),slab(7,14,-2),rim);
  rod([25,209,-16],[26,215,-16],3.6,3.3,rim);
  g.cyl(x-2,Y+252,z-1,11.2,5,bronze,34,1,18,10.5);
  g.cyl(x-2,Y+255,z-1,11.3,1,rim,34,1,18);
  for(let j=0;j<7;j++){
   const a=.08+(pi-.16)*j/6;
   const p=r=>[-2+r*Math.cos(a),250+r*Math.sin(a)*.88,-3];
   rod(p(8),p(24),2,.12,rim)
  }
  for(let j=-3;j<=3;j++)g.box(x-2+Math.sin(j*.31)*11.2,Y+252,z-1-Math.cos(j*.31)*11.2,1.25,2.8,1,shadow);
  for(const i of [-1,1])g.box(x-2+i*3,Y+246,z-9.65,2.7,.75,1.2,shadow);
  rod([-2,247,-9],[-2,242,-11],.55,1.23,bronze);
 }
 // Tapered, faceted glass towers with floor belts, spires and lit crowns.
 function pinnacle(g,x,z,h,style){
  const n=style===1?12:8;
  const palette=style===0?['164b6d','327694','224764']:style===1?['204460','427186','39868b']:['39648a','355785','31526b'];
  const frames=style===0?[[0,109,0],[.12,109,0],[.5,85,.18],[.96,57,.39],[1,57,.39]]:
   style===1?[[0,72,0],[.09,100,.1],[.42,121,.45],[.68,106,.63],[.86,73,.81],[.97,36,1],[1,9,1.12]]:
   [[0,99,0],[.22,99,.06],[.44,86,.22],[.67,79,.4],[.87,76,.58],[1,63,.75]];
  const pt=(j,k,r=0,dy=0)=>{
   const [q,rad,a]=frames[j],v=a+2*pi*k/n+pi/n;
   return [x+(rad+r)*Math.cos(v),Y+q*h+dy,z+(rad+r)*Math.sin(v)]
  };
  const edge=style===0?C('c1ecff'):style===1?C('7becdf'):C('ffc87e');
  for(let j=0;j+1<frames.length;j++)for(let k=0;k<n;k++){
   g.q(pt(j,k),pt(j+1,k),pt(j+1,k+1),pt(j,k+1),C(palette[(j+k)%3]),k%2?glass:glow);
   g.q(pt(j,k,1),pt(j+1,k,1),pt(j+1,k+.035,1),pt(j,k+.035,1),j>frames.length-3?edge:steel,j>frames.length-3?M.light:M.metal);
   if(j)g.q(pt(j,k,1),pt(j,k,1,2.6),pt(j,k+1,1,2.6),pt(j,k+1,1),edge,M.light);
  }
  const last=frames.at(-1)[1];
  g.cyl(x,Y+h,z,last,7,edge,M.light,1,n);
  if(style!==1){
   g.cyl(x,Y+h+12,z,last*.85,20,C('334960'),M.metal,1,n);
   g.cyl(x,Y+h+90,z,6,160,steel,M.metal,1,8,1);
   g.box(x,Y+h+170,z,5,5,5,C('ff4934'),M.light)
  }
 }

 function blockBuildings(g,i,j,x,z,detail){
  const key=i+','+j,place=city.districts.get(key);
  if(region<0&&key==='3,1'){if(!detail)liberty(g,-210,30790);return}
  if(!place&&['2,4','5,3','3,5','6,2','1,3','4,6'].includes(key)){
   const style=(i+2*j+region+3)%3;
   if(!detail){
    const h=(region===-1?1320:region===0?985:875)*(1-.075*((i+3*j)%5));
    pinnacle(g,x,z,h,style);
    for(const a of [-1,1])for(const b of [-1,1])building(g,x+a*133,z+b*134,80,78,Y,48+salt(i+b+a)*131,C('577485'),masonry);
   }
   return
  }
  if(place){
   if(detail)return;
   if(place==='Tower Park'){
    if(!region)needle(g,x,z);
    else if(region<0){
     for(let k=0;k<8;k++){
      let w=233-k*24;
      building(g,x,z,w,w*.78,Y+k*140,140,C(k%2?'b4aba1':'8ba2ad'),masonry);
      for(let j=-2;j<=2;j++)g.box(x+w*j*.19,Y+70+k*140,z-w*.40,4,140,4,C('e8dccc'),M.concrete)
     }
     g.cyl(x,Y+1200,z,18,180,steel,M.metal,1,10,4);g.cyl(x,Y+1345,z,3,120,lamp,M.light,1,8);
    }else{
     building(g,x-55,z,210,104,Y,92,C('b9906a'),masonry);
     g.box(x+68,Y+118,z,58,236,58,C('a78355'),M.concrete);
     for(const d of [-1,1]){
      g.cyl(x+68,Y+208,z+d*30,22,2,C('fff4cb'),M.light,2,24);
      g.cyl(x+68+30*d,Y+208,z,22,2,C('fff4cb'),M.light,0,24);
      g.box(x+68,Y+215,z+32*d,2,16,1,steel);g.box(x+76,Y+208,z+32*d,17,2,1,steel);
      g.box(x+100*d+68-68*d,Y+214,z,1,14,2,steel);g.box(x+68+32*d,Y+208,z+7,1,2,16,steel)
     }
     g.cyl(x+68,Y+278,z,47,85,C('274246'),M.metal,1,4,4);
     g.cyl(x+68,Y+328,z,2,24,lamp,M.light,1,6)
    }
   }
   if(place==='Stadium')stadium(g,x,z);
   if(place==='City Hall'){
    for(const side of [-1,1])g.cyl(x+side*101,Y+107,z+65,64,214,C('9abed0'),glass,1,14);
    g.cyl(x,Y+24,z-64,121,48,C('d6ddd8'),M.concrete,1,16,68);
   }
   if(place==='Market Square')for(let m=-1;m<2;m++)building(g,x+123*m,z,96,272,Y,46,C('b68763'),masonry);
   return;
  }
  const seed=45+(region===-1?2217:region*1113)+i*333+j*878,dist=Math.hypot(i-3.68,j-3.85);
  const scale=Math.max(.17,1-dist*.177)*(region<0?1.38:region>0?.52:1);
  for(let n=0;n<4;n++){
   const k=seed+n*19;
   const dx=n%2?104:-104,dz=n>1?104:-104;
   let h=(120+salt(k)*776)*scale+37;
   if((i===3||i===4)&&j<3)h*=.44;
   if(i===3&&j===2&&n%2===0)h=85;
   if(i===4&&j===3&&n===0)h=914;
   if(i===5&&j===3&&n===1)h=1050;
   if(i===2&&j===2&&n===0){if(!detail)sail(g,x+dx,z+dz);continue;}
   tower(g,x+dx,z+dz,105+salt(k+326)*58,94+salt(k+92)*69,h,k,detail);
  }
 }
 function lot(g,i,j,x,z,fine){
  const park=city.districts.has(i+','+j);
  if(!fine){
   plane(g,x,Y+.17,z,B-60,B-60,C('b9b9ad'),M.concrete);
   plane(g,x,Y+.24,z,B-90,B-90,C(park?'68a64e':'798b7c'),M.line);
   if(park){
    plane(g,x,Y+.29,z,17,B-85,C('d8ceb4'),M.line);
    plane(g,x,Y+.29,z,B-85,17,C('d8ceb4'),M.line);
    if(city.districts.get(i+','+j).includes('Green')||i===4&&j===1)g.ellipse(x-87,Y+.39,z+48,76,133,C('428da6'),M.line);
   }
   for(const s of [-1,1]){
    for(let n=-1;n<=1;n++){
     let k=(i+10)*17+j*47+n*33+s;
     tree(g,x+s*215,Y+.29,z+139*n,29+salt(k)*17,k,true);
     tree(g,x+n*139,Y+.29,z+s*215,28+salt(k+8)*20,k+20,true);
    }
   }
   return;
  }
  for(const s of [-1,1]){
   if((i+j)%2===0){
    const x0=x+s*230;
    // A small street shelter, bench and orange stop flag along the pavement.
    g.box(x0,Y+11,z,9,1,28,C('15505c'),M.metal);
    for(const a of [-1,1])g.box(x0-s*3,Y+5.6,z+a*12,.55,10.8,.55,steel,M.metal);
    g.box(x0-s*3,Y+5,z,1,7.6,22,C('5b9cbe'),M.glass);
    g.box(x0,Y+2.1,z,2.6,.55,17,C('935c35'));
    g.box(x0+s*3,Y+6.5,z+15,.4,13,.4,steel,M.metal);
    g.box(x0+s*3,Y+12,z+15,3.4,3.4,.6,C('ff8040'),M.light);
   }
   if(park){
    for(const n of [-1,0,1]){
     const xx=x+185*s,zz=z+n*83;
     g.box(xx,Y+1,zz,8,1.9,47,C('c0b498'),M.concrete);
     g.box(xx,Y+2.5,zz,7,1.8,45,C('346832'),leaf);
     for(let k=0;k<7;k++)g.box(xx,Y+3.7,zz+(k-3)*6,3.5,1.4,3.9,C((k+n)%2?'ed7560':'fac756'),M.paint);
    }
   }
   for(const a of [-1,1]){
    light(g,x+s*233,z+a*126,Y+.17,s*-1);
    light(g,x+a*126,z+s*233,Y+.17,-s,true);
   }
   for(let n=-2;n<=2;n++){
    let k=125+i*61+j*87+n*21+s*17;
    tree(g,x+s*222,Y+.26,z+71*n+25,23+salt(k)*15,k);
    tree(g,x+71*n-24,Y+.26,z+s*222,24+salt(k+8)*15,k+20);
   }
  }
  if(park&&!(region<0&&i===3&&j===1))for(let n=0;n<15;n++){
   let k=123+i*317+j*871+n;
   const a=k*2.4,r=156+salt(k)*40;
   tree(g,x+Math.sin(a)*r,Y+.26,z+Math.cos(a)*r,34+salt(k+44)*21,k);
  }
 }
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   if(Plazas.block(region,i,j))continue;
  const x=(i-3.5)*B,z=entry+(j+.5)*B;
  queue(x,z,386,soft?3290:7000,g=>blockBuildings(g,i,j,x,z,false));
  queue(x,z,386,soft?820:2100,g=>lot(g,i,j,x,z,false));
  queue(x,z,386,soft?275:1050,g=>{lot(g,i,j,x,z,true);blockBuildings(g,i,j,x,z,true)});
 }
 // Each avenue and cross street has two 14 ft lanes per direction.
 function segment(g,x,z,cross){
  const put=(offset,along,w,d,c,h=.13,m=M.line)=>plane(g,x+(cross?along:offset),Y+h,z+(cross?offset:along),cross?d:w,cross?w:d,c,m);
  put(0,0,60,B-60,asphalt,.08,M.asphalt);
  for(const s of [-1,1]){
   put(s*.74,0,.45,B-88,amber);
   put(s*29.36,0,.6,B-60,line);
   for(let k=-5;k<=5;k++)put(s*14.65,k*38,.45,14,line);
   put(s*15,s*215,29,1.7,line);
   for(let n=-4;n<=4;n++)put(n*6.6,s*231,3.45,13,line);
  }
 }
 const signalPoints=[];
 for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){
  const x=(i-4)*B,z=entry+j*B;
  queue(x,z,290,soft?1550:4000,g=>{
   plane(g,x,Y+.08,z,60,60,asphalt,M.asphalt);
   if(i<8)segment(g,x+B*.5,z,true);
   if(j<8)segment(g,x,z+B*.5,false);
  });
  signalPoints.push({x,z});
  queue(x,z,60,soft?720:1800,g=>{
   for(const s of [-1,1]){
    const lampX=x+34*s,lampZ=z+34*s;
    g.box(lampX,Y+11,lampZ,.67,22,.67,steel,M.metal);
    g.box(x+24*s,Y+21,lampZ,21,.52,.52,steel,M.metal);
    g.box(lampX,Y+21,z+24*s,.52,.52,21,steel,M.metal);
    // Separate signal heads for each direction, lit by the shared traffic controller.
    g.box(x+15*s,Y+18.6,lampZ,2.75,5,.86,C('252c32'));
    g.box(lampX,Y+18.6,z+15*s,.86,5,2.75,C('252c32'));
   }
  });
 }
 // Low-rise outer ring and treed edge of the playable district.
 for(let i=0;i<8;i++)for(const s of [-1,1]){
  const z=entry+(i+.5)*B,x=(i-3.5)*B;
  queue(s*limit,z,370,2400,g=>{
   plane(g,s*(limit+210),Y+.04,z,360,B,C('639a4c'),M.sand);
   for(let n=-1;n<=1;n++){
    building(g,s*(limit+160),z+170*n,115,130,Y,95+salt(i+n)*108,C('7895ab'),masonry);
    tree(g,s*(limit+55),Y,z+n*156,44,i*7+n,true);
   }
  });
  queue(x,s<0?entry:exit,380,2400,g=>{
   const a=s<0?entry:exit;
   for(let n=-2;n<=2;n++){
    if(s<0&&Math.abs(Math.abs(x+n*100)-1080)<45)continue;
    tree(g,x+n*100,Y,a+s*59,32+salt(i*3+n)*19,33*i+n,true);
   }
  });
 }
 // Turn boards show which streets continue through to the neighbouring cities.
 for(const crossZ of R.links)for(const approach of [1,-1]){
  const z=crossZ-approach*126;
  queue(0,z,80,1100,g=>{
   for(const s of [-1,1]){
    g.box(33*s,Y+14,z,.75,28,.75,steel,M.metal);
    const next=region+s;
    if(Math.abs(next)>1)continue;
    const x=s*16;
    board(g,x,Y+25,z-approach,29,10,line,approach,23);
    board(g,x,Y+25,z-1.2*approach,28.3,9.4,C('114c43'),approach);
    words(g,x,Y+26.8,z-1.45*approach,.69,R.names[next+1].toUpperCase(),line,approach);
    words(g,x,Y+22.65,z-1.45*approach,.46,approach*s<0?'NEXT LEFT':'NEXT RIGHT',C('fae998'),approach)
   }
   g.box(0,Y+27,z,66,.74,.9,steel,M.metal)
  });
 }
 // Sidewalk pedestrians walk each block perimeter, keeping vehicle lanes clear.
 const walkers=['e2a54d','e0d8c8','4a9a9f','45619a','cb6048','292f3c'].map((c,i)=>{
  const g=new Geo(),skin=C(['b77d56','e5b392','8a543d'][i%3]);
  g.box(0,3.54,0,1.5,2.05,.82,C(c),M.plain);
  g.box(0,4.97,0,.89,.98,.87,skin,M.plain);
  g.box(0,5.47,-.06,.95,.32,.91,C('382d28'));
  g.box(0,3.9,-.48,1.03,1.32,.26,C('39434a'));
  return upload(g)
 });
 const lower=new Geo(),upper=new Geo();
 lower.box(0,-1.12,0,.48,2.26,.54,C('283443'));
 lower.box(0,-2.24,.12,.55,.38,.81,C('181e24'));
 upper.box(0,-.95,0,.36,1.92,.43,C('5a6270'));
 const leg=upload(lower),arm=upload(upper);
 function crowds(x,z,time){
  if(z<entry-420||z>exit+420||Math.abs(x)>limit+540)return;
  const reach=soft?290:605;
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   if(Plazas.block(region,i,j))continue;
   const X=(i-3.5)*B,Z=entry+(j+.5)*B;
   if(Math.abs(X-x)>reach+240||Math.abs(Z-z)>reach+240)continue;
   for(let n=0;n<32;n++){
    const k=517*i+j*181+n*29,dir=n%2?1:-1,dist=(time*(3.35+salt(k)*1.98)*dir+salt(k+16)*1800+1800000)%1800;
    const a=Math.floor(dist/450),u=dist%450-225,w=225+(k%5-2)*1.45;
    const xx=X+[-w,u,w,-u][a],zz=Z+[u,w,-u,-w][a];
    if(Math.hypot(xx-x,zz-z)>reach)continue;
    const angle=a*pi/2+(dir<0?pi:0),beat=Math.sin(dist*1.48)*.42,y=Y+.62+Math.abs(beat)*.2;
    draw(walkers[k%walkers.length],xx,y,zz,angle);
    for(const d of [-1,1]){
     draw(leg,xx+d*.36*Math.cos(angle),y+2.45,zz-d*.36*Math.sin(angle),angle,0,beat*d);
     draw(arm,xx+d*.93*Math.cos(angle),y+4.45,zz-d*.93*Math.sin(angle),angle,0,-beat*d)
    }
   }
  }
 }
 const lights=['green','amber','red'].map((key,i)=>{
  const g=new Geo();
  g.box(0,(i-1)*1.55,0,1.45,1.34,.18,C(['35ff8a','ffbb37','ff3324'][i]),M.light);
  return upload(g);
 });
 return function render(x,z,yaw,height,time){
  if(z<13000||z>41800)return;
  x-=origin;
  if(height<150)crowds(x,z,time);
  const forwardX=Math.sin(yaw),forwardZ=Math.cos(yaw);
  for(const tile of tiles){
   const dx=tile.x-x,dz=tile.z-z,range=tile.range+tile.r;
   if(dx*dx+dz*dz>range*range||dx*forwardX+dz*forwardZ < -tile.r-110-height*2)continue;
   if(soft&&Math.abs(dx*forwardZ-dz*forwardX)>tile.r*2+250+Math.max(0,dx*forwardX+dz*forwardZ)*1.76+height*2)continue;
   if(!tile.mesh){const g=new Geo();tile.make(g);tile.mesh=upload(g,true);}
   draw(tile.mesh,0,0,0);
  }
  for(const p of signalPoints){
   if(Math.abs(x-p.x)>620||Math.abs(z-p.z)>620)continue;
   for(const s of [-1,1])for(const cross of [false,true]){
    const a=city.phase(time,cross);
    draw(lights[a==='red'?2:a==='amber'?1:0],p.x+(cross?33.42:15)*s,Y+18.6,p.z+(cross?15:33.42)*s,cross?pi/2:0);
   }
  }
 };
};
})();
