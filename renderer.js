/* Highway 89: dependency-free WebGL renderer. All dimensions are in feet. */
(() => {'use strict';
const PI=Math.PI, TAU=2*PI, mul=(a,b)=>a.map((x,i)=>x*b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=v=>{const m=Math.hypot(...v)||1;return v.map(x=>x/m)},dot=(a,b)=>a.reduce((x,y,i)=>x+y*b[i],0);
const col=(s)=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255), mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t), C=(s)=>col('#'+s);
function salt(n){let x=Math.sin(n*78.216+1.3)*35634.487;return x-Math.floor(x)}
const oldGrade=s=>24*Math.sin(s/560)+10*Math.sin(s/220)-6*Math.sin(s/1280)+(window.HighwayMountain?.grade(s)||0);
const grade=s=>City401.profile(s,oldGrade,City401.base);
const width=s=>s>=City401.taper?City401.width(s):window.HighwayMountain?.width(s)||12.6;
const hill=s=>Math.max(0,Math.min(1,(s-9230)/740,(15650-s)/550));
const blend=(a,b,t)=>a+(b-a)*t;
const ground=[.69,.39,.23], white=C('fff0d8'), yellow=C('ffbf39'), road=C('424447');
const M={plain:0,asphalt:1,sand:2,stone:3,paint:4,metal:5,glass:6,shadow:7,light:8,rubber:9,line:10,smoke:11,skid:12,dust:13,facade:14,concrete:15,connector:16};
class Geo{
 constructor(){this.a=[]}
 photo(a,b,c,d,mat,[l,t,r,h]=[0,0,1,1]){
  const i=this.a.length;
  this.q(a,b,c,d,[0,0,0],mat);
  if(this.a.length!==i+60){this.a.length=i;return}
  const uv=[[l,h],[l,t],[r,t],[l,h],[r,t],[r,h]];
  uv.forEach(([x,y],k)=>{this.a[i+k*10+6]=x;this.a[i+k*10+7]=y});
 }
 tri(a,b,c,color,mat=0){let n=norm(cross(sub(b,a),sub(c,a)));if(!n.some(Boolean))return;for(const p of [a,b,c])this.a.push(...p,...n,...color,mat);}
 q(a,b,c,d,co,m){this.tri(a,b,c,co,m);this.tri(a,c,d,co,m);}
 box(x,y,z,w,h,d,co,m=0){
  let a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;
  this.q([a,e,f],[a,e,g],[b,e,g],[b,e,f],co,m);
  this.q([a,c,g],[a,c,f],[b,c,f],[b,c,g],co,m);
  this.q([a,c,f],[a,e,f],[b,e,f],[b,c,f],co,m);
  this.q([b,c,g],[b,e,g],[a,e,g],[a,c,g],co,m);
  this.q([a,c,g],[a,e,g],[a,e,f],[a,c,f],co,m);
  this.q([b,c,f],[b,e,f],[b,e,g],[b,c,g],co,m);
 }
 cyl(x,y,z,r,t,co,m=0,axis=0,n=16,rTop=r){
  const p=(rad,k,side)=>{const q=k/n*TAU,a=rad*Math.cos(q),b=rad*Math.sin(q);return axis===0?[x+side,y+a,z+b]:axis===1?[x+b,y+side,z+a]:[x+a,y+b,z+side];};
  for(let i=0;i<n;i++){
   let a=p(r,i,-t/2),b=p(r,i+1,-t/2),c=p(rTop,i+1,t/2),d=p(rTop,i,t/2);
   this.q(a,b,c,d,co,m);this.tri(p(0,i,-t/2),b,a,co,m);this.tri(p(0,i,t/2),d,c,co,m);
  }
 }
 ellipse(x,y,z,rx,rz,co,m=0){for(let i=0;i<24;i++){let a=i*TAU/24,b=(i+1)*TAU/24;this.tri([x,y,z],[x+rx*Math.cos(b),y,z+rz*Math.sin(b)],[x+rx*Math.cos(a),y,z+rz*Math.sin(a)],co,m)}}
}
function mesa(g,x,y,z,w,h,d,seed){
 const n=10,bands=[[0,1],[.13,.9],[.32,.76],[.34,.72],[.42,.7],[.67,.58],[.70,.57],[.92,.45],[1,.39]];
 const ring=(j,k)=>{let a=k/n*TAU, f=bands[j][1]*(.78+.39*salt(seed+k%n*29));
 return [x+Math.cos(a)*w*f,y+bands[j][0]*h*(.92+.13*salt(seed+k%n*37)),z+Math.sin(a)*d*f];};
 for(let j=0;j<bands.length-1;j++)for(let k=0;k<n;k++){
  let co=mix(C(j===2||j===5?'844631':'bd744d'),C('d99e70'),salt(seed+j*4+k)*.65);
  g.q(ring(j,k),ring(j+1,k),ring(j+1,k+1),ring(j,k+1),co,M.stone);
 }
 for(let k=0;k<n;k++)g.tri([x,y+h,z],ring(8,k+1),ring(8,k),C('c98c61'),M.stone);
}
function shrub(g,x,y,z,scale,seed){
 const greens=['463c26','59603b','656345','77724c'];
 for(let k=0;k<6;k++){
  const a=k/6*TAU+seed, r=scale*(.4+.9*salt(seed+k)), bx=x+Math.cos(a)*r,bz=z+Math.sin(a)*r;
  const high=y+(1.25+.55*salt(seed+k*12))*scale, co=C(greens[k%4]), width=scale*.32;
  g.tri([x-width,y,z],[bx,high,bz],[x+width,y,z],co,0);g.tri([x,y,z-width],[bx,high,bz],[x,y,z+width],co,0);
 }
}
const glyph={
 F:['111','100','110','100','100'],U:['101','101','101','101','111'],
 E:['111','100','110','100','111'],L:['100','100','100','100','111'],P:['110','101','110','100','100'],A:['010','101','111','101','101'],R:['110','101','110','101','101'],K:['101','110','100','110','101'],
 H:['101','101','111','101','101'],O:['111','101','101','101','111'],S:['111','100','111','001','111'],I:['111','010','010','010','111'],T:['111','010','010','010','010'],M:['101','111','111','101','101'],B:['110','101','110','101','110'],' ':['000','000','000','000','000'],W:['101','101','111','111','101'],V:['101','101','101','101','010'],X:['101','101','010','101','101'],Z:['111','001','010','100','111'],J:['001','001','001','101','111'],Q:['111','101','101','111','001'], '-':['000','000','111','000','000'],C:['111','100','100','100','111'],D:['110','101','101','101','110'],N:['101','111','111','111','101'],G:['111','100','101','101','111'],Y:['101','101','010','010','010']
};
Object.assign(glyph,{
 '0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],
 '3':['111','001','111','001','111'],'4':['101','101','111','001','001'],'5':['111','100','111','001','111'],
 '6':['111','100','111','101','111'],'7':['111','001','010','010','010'],'8':['111','101','111','101','111'],
 '9':['111','101','111','001','111']
});
function fuelText(g,x,y,z,size,word='FUEL',ink=C('ffffe6'),side=1){
 const span=(word.length*4-1)*size*.5;
 for(let k=0;k<word.length;k++)for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(glyph[word[k]]?.[r]?.[c]==='1')
    g.box(x+((k*4+c+.5)*size-span)*side,y+(2-r)*size,z,size*.91,size*.92,.06,ink,M.light);
}
function routeSign(g,s){
 const side=s.side===-1?-1:1, x=s.x, y=s.y, z=s.z, K=s.kind;
 const brown=K==='turnout'||K==='service', shield=K==='shield', limit=K==='speed', warning=K==='warning';
 const pale=C('f2efe3'),dark=C('181f21'),back=shield||limit?pale:warning?C('efb855'):brown?C('604937'):C('185644');
 const ink=shield||limit||warning?dark:pale, wide=shield?3.1:limit||K==='mile'?2.7:8.5;
 const tall=shield?3.0:limit?3.8:K==='mile'?3.2:3.1, top=y+(wide>4?9.4:7.65),face=z-side*.165;
 g.box(x, (top+y)*.5,z,.25,top-y,.36,C('8e9493'),M.metal);
 if(wide>4)g.box(x+wide*.30,(top+y)*.5,z,.25,top-y,.36,C('8e9493'),M.metal);
 if(shield){
  const u=wide*.5,Y=top,T=tall,points=[[-u,-.75],[-u*.61,.12],[0,-.22],[u*.61,.12],[u,-.75],[u*.79,-1.86],[0,-T],[-u*.79,-1.86]];
  const p=(a,b)=>[x+a,Y+b,face];for(let i=0;i<points.length;i++)g.tri(p(0,-1.35),p(...points[i]),p(...points[(i+1)%points.length]),back,M.paint);
  fuelText(g,x,top-.77,face-side*.057,.132,'US',ink,side);
  fuelText(g,x,top-1.81,face-side*.057,.265,'89',ink,side);
  return;
 }
 g.box(x,top-tall*.5,z,wide+.12,tall+.12,.18,ink,M.paint);
 g.box(x,top-tall*.5,face,wide-.12,tall-.12,.10,back,M.paint);
 const line=(txt,l,max)=>fuelText(g,x,top-l,face-side*.08,Math.min(max,(wide-.26)/Math.max(1,(txt.length*4-1))),txt,ink,side);
 if(limit){line('SPEED',.62,.125);line('LIMIT',1.38,.132);line(String(s.limit),2.52,.27);}
 else if(K==='mile'){line('MILE',.79,.13);line(String(s.mile??s.name),2.02,.192);}
 else{line(s.name,1.04,.24);line(s.line2??(K==='turnout'?'TURNOUT AHEAD':K==='stopbox'?'STOP HERE':''),2.12,.17);}
}
function fuelIcon(g,x,y,z,q){
 const co=C('fff5d2');
 g.box(x-.26*q,y-.67*q,z,1.28*q,.18*q,.05,co);
 g.box(x-.34*q,y+.02*q,z,.92*q,1.38*q,.05,co);
 g.box(x-.34*q,y+.27*q,z-.043,.61*q,.49*q,.055,C('2b6651'));
 g.box(x+.51*q,y-.31*q,z,.62*q,.12*q,.05,co);
 g.box(x+.78*q,y+.03*q,z,.13*q,.77*q,.05,co);
 g.box(x+.62*q,y+.45*q,z,.31*q,.13*q,.05,co);
}
function fuelStation(g,track,st){
 const z=st.z, x=track(z), y=grade(z), shell=C('e6ddc7'), green=C('2e6c58'),shade=C('303c3c');
 const lane=(offset,l,r)=>[track(z+offset)+l,grade(z+offset)+.08,z+offset];
 for(let k=-124;k<124;k+=10){const ra=Math.max(0,Math.min(1,(124-Math.abs(k))*.037)),rb=Math.max(0,Math.min(1,(124-Math.abs(k+10))*.037));
    g.q(lane(k,12.63),lane(k+10,12.63),lane(k+10,13+rb*68),lane(k,13+ra*68),C('696464'),M.asphalt);}
 for(let k=-84;k<84;k+=7){
   for(const l of [15.3,30.8])g.q(lane(k,l),lane(k+4.9,l),lane(k+4.9,l+.24),lane(k,l+.24),C('8adba8'),M.line);
 }
 for(let k=-78;k<=78;k+=39)g.q(lane(k,15.3),lane(k+.24,15.3),lane(k+.24,31.04),lane(k,31.04),shell,M.line);
 g.box(x+32.1,y+3.5,z-66,.3,7,.36,shade,M.metal);
 g.box(x+32.1,y+7.2,z-66,5.7,2.23,.30,green,M.paint);
 fuelText(g,x+32.1,y+7.2,z-66.19,.24,'PARK');
 for(const j of [-1,1])g.box(x+32.4,y+.13,z+87*j,3.1,.22,12,C('c3b4a0'),M.stone);
 for(const a of [-1,1]){
  g.box(x+36,y+6.2,z+28*a,.65,12.4,.65,C('aaa594'),M.metal);
  g.box(x+53,y+6.2,z+28*a,.65,12.4,.65,C('aaa594'),M.metal);
 }
 g.box(x+44,y+12.59,z,34,1.63,87,shade,M.metal);
 g.box(x+44,y+13.49,z,34.4,.30,87.5,green,M.paint);
 g.box(x+44,y+12.5,z-43.57,34.1,1.12,.14,green,M.paint);
 fuelText(g,x+44,y+12.6,z-43.68,.19);
 for(const j of [-34,-17,0,17,34]){
   const py=grade(z+j);
   g.box(x+31.9,py+.22,z+j,2.1,.38,5.4,C('bdb4a3'),M.stone);
   g.box(x+32.3,py+1.99,z+j,1.58,3.55,2.2,green,M.paint);
   g.box(x+31.45,py+2.85,z+j,.17,1.29,1.75,shell,M.paint);
   g.box(x+31.34,py+2.99,z+j,.08,.46,1.29,C('27463c'),M.glass);
   g.box(x+31.23,py+2.91,z+j+.24,.06,.20,.5,C('d8f1b5'),M.light);
   g.box(x+32.11,py+1.68,z+j+1.19,.21,1.36,.16,C('1f2425'),M.rubber);
   g.box(x+31.85,py+1.08,z+j+1.24,.30,.16,.18,C('1f2425'),M.rubber);
   g.box(x+32.91,y+11.75,z+j,.38,.12,4.6,shell,M.light);
 }
 g.box(x+63,y+4.65,z+2,22,9.3,49,shell,M.stone);
 g.box(x+63,y+9.49,z+2,23.5,.54,51,green,M.paint);
 for(let i=-2;i<=2;i++){g.box(x+51.91,y+4.65,z+i*7.4,.12,4.41,5.3,C('4c646d'),M.glass);}
 const s=z-172,sx=track(s)+18,sy=grade(s);
 g.box(sx,sy+4.7,s,.52,9.4,.58,C('8d8d7e'),M.metal);
 g.box(sx,sy+10.3,s,7.15,4.20,.37,green,M.paint);
 g.box(sx,sy+12.46,s,7.28,.14,.40,C('d8e8ca'),M.light);
 fuelIcon(g,sx-2.13,sy+10.67,s-.219,1.05);fuelText(g,sx+.87,sy+10.73,s-.225,.268);
 g.box(sx+.79,sy+9.20,s-.225,2.8,.17,.1,C('ffdd90'),M.light);
}
const airfields=()=>window.HighwayRunways||[];
function nearAirfield(x,z,rx=0,rz=rx){
 return airfields().some(r=>z+rz>=r.from-190&&z-rz<=r.to+120&&x+rx>=r.x-r.half-(r.id==='cityWest'?285:95)&&x-rx<=r.x+r.half+(r.id==='summit'?400:r.tanker?315:cityHospitals[r.id]?285:200));
}
function nearRecoverySite(x,z,rx=0,rz=rx){
 return (window.HighwayRecoverySites||[]).some(q=>Number.isFinite(q?.x)&&Math.abs(q.x-x)<Math.max(54,(q.radius||80)*.77)+rx&&Math.abs(q.z-z)<Math.max(64,(q.radius||86)*.8)+rz);
}
function recoveryTerrain(x,z,base){
 let y=null,weight=0;
 const sites=window.HighwayRecoverySites||[];
 for(const q of sites){
  if(!Number.isFinite(q?.x)||!Number.isFinite(q.y))continue;
  const chute=q.kind==='wreck'&&sites.some(st=>st.kind==='ledge'&&Math.abs(st.z-q.z)<220);
  const slide=chute?Math.max(0,Math.min(1,((x-q.x)*-94+(z-q.z)*67)/(94*94+67*67))):0;
  const raw=q.rough||q.kind==='ledge'||chute, radius=raw?Math.max(19,q.radius||29):Math.max(72,q.radius||90);
  const distance=Math.hypot(x-q.x+94*slide,z-q.z-67*slide),f=Math.max(0,Math.min(1,(radius+(raw?24:34)-distance)/(raw?34:72)));
  if(f>weight){y=q.y-20*slide;weight=f;}
 }
 if(y===null)return base;
 const f=weight*weight*(3-2*weight);
 return blend(base,y-.45,f);
}
const runwayDigits={
 1:['01100','11100','01100','01100','01100','01100','11111'],
 3:['11111','00011','00011','01111','00011','00011','11111'],
 6:['11111','11000','11000','11111','11011','11011','11111'],
 8:['11111','11011','11011','11111','11011','11011','11111']
};
function placeMesh(dest,model,x,y,z,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 for(let i=0;i<model.a.length;i+=10){
  const [a,b,d,nx,ny,nz,cr,cg,cb,m]=model.a.slice(i,i+10);
  dest.a.push(x+a*c+d*s,y+b,z+d*c-a*s,nx*c+nz*s,ny,nz*c-nx*s,cr,cg,cb,m);
 }
}
function emergencyCone(g,x,z){
 const y=grade(z);
 g.box(x,y+.13,z,1.4,.23,1.40,C('392a22'),M.rubber);
 g.cyl(x,y+.82,z,.63,1.38,C('f07430'),M.paint,1,10,.17);
 g.cyl(x,y+1,z,.44,.29,C('eee4ca'),M.light,1,10,.35);
}
function incidentSet(g,r){
 const left=r.id==='cityIncident'?-1:1,mid=r.pickupZ??r.from+410,wx=r.x+left*(r.half+36),gy=grade(mid);
 for(let z=mid-106;z<mid+106;z+=21){
  const a=[wx-31,grade(z)+.36,z],b=[wx-31,grade(z+21)+.36,z+21],c=[wx+31,grade(z+21)+.36,z+21],d=[wx+31,grade(z)+.36,z];
  g.q(a,b,c,d,C('6d6863'),M.asphalt);
 }
 // Vehicles are staged safely to the side of the usable landing strip.
 placeMesh(g,auto(C('9f654a'),false),wx+1,gy+.35,mid-4,.87);
 placeMesh(g,auto(C('2e4e5c'),true),wx+13,gy+.34,mid+15,-.46);
 const parked=ambulanceRig();
 placeMesh(g,parked.g,wx-left*13,gy+.38,mid-27,-.31*left);
 placeMesh(g,parked.lr,wx-left*13,gy+.38,mid-27,-.31*left);
 placeMesh(g,parked.lb,wx-left*13,gy+.38,mid-27,-.31*left);
 g.box(wx+1.4,gy+4.43,mid-4,3.1,.16,1.32,C('555250'),M.metal);
 g.box(wx+1,gy+2.3,mid-9.55,2.4,.5,.16,C('715349'),M.metal);
 for(const d of [-1,1]){
   g.box(wx+d*11,gy+4.4,mid+19,.72,.78,.58,d>0?C('ff6742'):C('5eb0fe'),M.light);
   g.box(wx+d*12.2,gy+.42,mid-11,5.1,.24,3.8,C('ed963d'),M.paint);
 }
 const stretcherX=wx-left*6,stretcherZ=mid-6;
 g.box(stretcherX,gy+2.26,stretcherZ,2.12,.28,5.5,C('d59150'),M.paint);
 g.box(stretcherX,gy+2.54,stretcherZ,1.68,.28,4.75,C('eee8d4'),M.paint);
 for(const dz of [-1.8,1.8])g.box(stretcherX,gy+1.15,stretcherZ+dz,.39,2.16,.43,C('85898a'),M.metal);
 for(let i=0;i<9;i++)emergencyCone(g,wx-left*20,mid-55+i*13);
 for(const [x,d] of [[wx-9,6],[wx+12,-9],[wx-5,-5]]){
  const z=mid+d,y=grade(z);
  g.box(x,y+1.4,z,.61,2.3,.43,C('516263'));
  g.box(x,y+3.48,z,.84,1.2,.55,C('e7a050'),M.paint);
  g.box(x,y+4.48,z,.63,.58,.66,C('b08161'),M.paint);
 }
 const signX=r.x+left*(r.half+15),sz=mid-95,sy=grade(sz);
 g.box(signX,sy+4.2,sz,.33,8.4,.36,C('86817a'),M.metal);
 g.box(signX,sy+8.2,sz,11.2,2.95,.31,C('9f542d'),M.paint);
 fuelText(g,signX,sy+8.2,sz-.21,.37,'RESCUE');
}
const cityHospitals={
  mesa:{name:'RED MESA CITY HOSPITAL',style:'glass',side:1,wall:'d4d8d8',metal:'516d7a',ink:'235a6e'},
  cityWest:{name:'CANYONVIEW MEDICAL CENTER',style:'brick',side:-1,wall:'a35e49',metal:'3f4f55',ink:'384e6a'},
  cityGeneral:{name:'DESERT VALLEY GENERAL',style:'white',side:1,wall:'e4dcc8',metal:'3e626b',ink:'214953'}
};
function hospitalSign(g,x,y,z,w,h,text,co){
 g.box(x,y,z,w,h,.72,co,M.paint);
 const size=Math.min(h/6.7,w/(4*text.length+2));
 fuelText(g,x,y,z-.44,size,text);
}
function hospitalWindows(g,x,y,z,w,d,floors,c,paired=false){
 for(let i=0;i<floors;i++){
  const y0=y+7.6+i*9.7,h=4.24;
  const n=Math.max(2,Math.floor((w-8)/(paired?9.25:7))),dx=(w-12)/n;
  for(let j=0;j<n;j++){
   const x0=x-w*.5+6+j*dx+.76,lit=salt(i*71+j*43+x+z)>.78, co=lit?C('bda989'):c;
   g.q([x0,y0,z-d/2-.15],[x0,y0+h,z-d/2-.15],[x0+dx-1.2,y0+h,z-d/2-.15],[x0+dx-1.2,y0,z-d/2-.15],co,M.facade);
   if(paired&&j%2===0)g.q([x0,y0,z+d/2+.15],[x0+dx-1.2,y0,z+d/2+.15],[x0+dx-1.2,y0+h,z+d/2+.15],[x0,y0+h,z+d/2+.15],co,M.facade);
  }
  for(const side of [-1,1]){
   const nd=Math.max(2,Math.floor(d/9)),step=d/nd,xx=x+side*(w*.5+.16);
   for(let k=0;k<nd;k++){
    const z0=z-d*.5+k*step+1.4,z1=z0+step-2.4, q=[[xx,y0,z0],[xx,y0+h,z0],[xx,y0+h,z1],[xx,y0,z1]];
    if(side<0)q.reverse();g.q(...q,salt(k*141+i*37+z)>.91?C('b8aa8e'):c,M.facade);
   }
  }
 }
}
function clinicBlock(g,x,y,z,w,h,d,wall,metal,glass,style){
 g.box(x,y+h/2,z,w,h,d,wall,M.stone);
 g.box(x,y+h+.82,z,w+1.4,1.65,d+1.4,metal,M.metal);
 hospitalWindows(g,x,y,z,w,d,Math.floor((h-10.4)/9.7),glass,style==='glass');
 if(style==='brick'||style==='palace')for(let a=7;a<h-2;a+=19.4)g.box(x,y+a,z-d/2-.13,w,.46,.24,C('d3b699'),M.stone);
 if(style==='white')for(let a=8;a<h-2;a+=9.7)g.box(x,y+a+.2,z-d/2-.16,w,.48,.29,C('ede8db'),M.stone);
 if(style!=='palace'){
  for(const k of [-1,0,1]){
   g.box(x+k*w*.22,y+h+.9,z+3,10,1.5,9,C('747b7b'),M.metal);
   g.box(x+k*w*.22,y+h+1.77,z+3,8.8,.29,7.8,C('3c5054'),M.metal);
  }
  g.box(x+w*.23,y+h+3.5,z-d*.21,.49,5.95,.46,C('849798'),M.metal);
  g.box(x+w*.23,y+h+6.45,z-d*.21,.43,.39,.38,C('ef6655'),M.light);
 }
}
function hospitalTrees(g,x,z,count,span,evergreen=false){
 for(let i=0;i<count;i++){
   const px=x+(i/(count-1)-.5)*span,zz=z+salt(px*16+i)*14,yy=grade(zz),hh=8+salt(i*9+z)*5.9;
   g.cyl(px,yy+hh*.38,zz,.64,hh*.77,C('745b42'),M.paint,1,7,.41);
   if(evergreen){
    g.cyl(px,yy+hh*.87,zz,hh*.36,hh*.91,C('49685e'),M.paint,1,8,.44);
    g.cyl(px,yy+hh*1.16,zz,hh*.27,hh*.8,C('385e51'),M.paint,1,8,.30);
   }else{
    const co=salt(px+zz)>.45?C('6c8259'):C('849269');
    g.cyl(px,yy+hh*.72,zz,hh*.3,hh*.44,co,M.paint,1,9,hh*.36);
    g.cyl(px,yy+hh*.95,zz,hh*.36,hh*.33,co,M.paint,1,9,hh*.15);
   }
 }
}
function hospitalAccess(g,x,sz,w,d,h,accent){
 const y=grade(sz),z=sz-d*.5;
 g.box(x,y+8.7,z-8,w*.54,1.38,20,accent,M.metal);
 for(const side of [-1,1]){
  g.box(x+side*w*.23,y+3.99,z-15,.83,8,.82,C('cad1cd'),M.metal);
  g.box(x+side*w*.082,y+3.4,z-.3,w*.151,5.7,.55,C('365664'),M.facade);
 }
 g.box(x,y+4.1,z-.71,.31,6.4,.15,C('d7ded6'),M.metal);
 g.box(x,y-0.04,z-24,w*.72,.53,51,C('777b7a'),M.asphalt);
 for(let i=0;i<8;i++)g.box(x+(i-3.5)*2.92,y+.243,z-27,1.15,.09,8.35,C('e4deca'),M.line);
}
function hospitalParking(g,x,z,span,seed){
 const y=grade(z);
 g.box(x,y+.11,z,span,.23,45,C('676d6c'),M.asphalt);
 for(let i=0;i<11;i++){
  const xx=x+(i-5)*(span*.084);
  g.box(xx,y+.251,z, .35,.040,21,C('e2e5d2'),M.line);
  if(salt(i*55+seed)<.32)continue;
  const co=C(['6c7777','4d627e','a87668','a0a7a5','aabaad'][(i+seed)%5]);
  g.box(xx+2.2,y+1.83,z+1.7,5.4,2.44,10.7,co,M.paint);
  g.box(xx+2.2,y+3.24,z+1.32,4.81,1.95,7.3,C('476571'),M.facade);
  g.box(xx+2.2,y+4.16,z+.97,4.57,.34,6.49,co,M.paint);
  for(const ss of [-1,1])g.box(xx+2.2+ss*1.88,y+1.78,z-3.69,1.19,.39,.15,C('a64b42'),M.light);
 }
}
function civicSkyline(g,x,z,style){
 for(let i=0;i<12;i++){
  const dX=(i%4)*48+salt(i*91+z)*16,dZ=(Math.floor(i/4)-1)*110+salt(i*62+z)*20;
  const xx=x+dX,sz=z+dZ,y=grade(sz),he=20+salt(i*157+z)*74,w=28+salt(i*49)*12,d=35+salt(i*31)*24;
  const color=style==='brick'?C(i%2?'b87d66':'aa8a75'):C(i%2?'a5a9ac':'b3b6b4');
  g.box(xx,y+he*.5,sz,w,he,d,color,M.stone);
  g.box(xx,y+he+.38,sz,w+1.1,.76,d+1.1,C('6f7b7c'),M.metal);
  for(let fl=5;fl<he-3;fl+=9){g.box(xx,y+fl,sz-d*.5-.1,w-5,3,.16,C('526b75'),M.facade);g.box(xx-w*.5-.10,y+fl,sz,.16,3,d-5,C('536a6c'),M.facade);}
 }
}
function cityHospital(g,r,design){
 const {style,side,name}=design,wall=C(design.wall),metal=C(design.metal),accent=C(design.ink),glaze=C(style==='glass'?'3d6879':style==='brick'?'526f74':'527381'),x=r.x+side*(r.half+144),z=r.to-355,y=grade(z);
 const k=(a)=>x+side*a, px=k(20);
 const s=style==='glass'?[123,72,90]:style==='brick'?[155,48,88]:[118,99,102];
 clinicBlock(g,x,y,z,...s,wall,metal,glaze,style);
 if(style==='glass'){
   clinicBlock(g,k(66),grade(z+45),z+45,80,48,103,C('bdc9ca'),metal,glaze,style);
   g.box(x,y+36,z-47.1,41,49,4.1,C('3f6679'),M.facade);
   for(let j=-4;j<=4;j++)g.box(x+j*4.7,y+35.1,z-49.24,.32,48,.47,C('a6bbc0'),M.metal);
   for(let j=0;j<7;j++)g.box(x,y+14+j*7,z-49.28,41,.28,.41,C('9aaeb1'),M.metal);
 }else if(style==='brick'){
   clinicBlock(g,k(94),grade(z+35),z+35,76,32,100,C('ad765c'),metal,glaze,style);
   clinicBlock(g,k(90),grade(z-47),z-47,69,24,69,C('ad765c'),metal,glaze,style);
   g.box(k(65),y+17,z-37,40,10,13,C('457079'),M.facade);
   g.box(x,y+50.7,z,102,5.8,62,C('875f52'),M.stone);
 }else{
   clinicBlock(g,k(-60),grade(z-29),z-29,85,31,78,C('e1e0d4'),metal,glaze,style);
   clinicBlock(g,k(31),grade(z+46),z+46,140,68,86,C('d2d2c4'),metal,glaze,style);
   for(let i=-4;i<=4;i++)g.box(x+i*11.9,y+49,z-s[2]/2-.57,.79,89,1.13,C('ced4ca'),M.stone);
 }
 hospitalAccess(g,x,z,s[0],s[2],s[1],accent);
 hospitalSign(g,x,y+16.2,z-s[2]*.5-1.4,Math.min(s[0]-16,102),5.7,name,accent);
 const edX=k(s[0]*.30),edZ=z-s[2]*.5-4;
 g.box(edX,y+4.4,edZ,15,7.2,8.4,accent,M.paint);
 hospitalSign(g,edX,y+7.51,edZ-4.32,15,1.76,'EMERGENCY',C('842f35'));
 hospitalParking(g,px,z-113,116,style==='glass'?1:style==='brick'?2:3);
 hospitalTrees(g,px,z-143,8,123);hospitalTrees(g,x,z+76,7,110);
 const bound=style==='brick'?x-225:x+154;
 civicSkyline(g,bound,z+88,style);
 const rigX=r.x+side*(r.half+18),rigZ=r.to-144,rY=grade(rigZ);
 g.box(rigX,rY+5.2,rigZ,.48,10.4,.58,metal,M.metal);
 hospitalSign(g,rigX,rY+10,rigZ,style==='white'?21:18,4.1,name,accent);
}
function roofHip(g,x,y,z,w,d,rise,c,trim){
 const a=x-w*.5,b=x+w*.5,l=z-d*.5,r=z+d*.5,f=z-d*.18,t=z+d*.18;
 const ridge1=[x,y+rise,f],ridge2=[x,y+rise,t],al=[a,y,l],ar=[a,y,r],bl=[b,y,l],br=[b,y,r];
 g.q(al,ar,ridge2,ridge1,c,M.metal);g.q(br,bl,ridge1,ridge2,c,M.metal);
 g.tri(bl,al,ridge1,c,M.metal);g.tri(ar,br,ridge2,c,M.metal);
 g.box(x,y-.45,z,w+.55,.71,d+.9,trim,M.stone);
}
function palaceMedical(g,r){
 const x=r.x+r.half+208,z=r.to-336,y=grade(z)+157, limestone=C('e4d4b6'),trim=C('d7c5a2'),slate=C('526865'),deep=C('3d5155'),warm=C('a68d76'),glaze=C('405f65');
 // Terraced mountain limestone pedestal, with a flat formal arrival court.
 mesa(g,x,grade(z)-5,z,209,152,197,7333);
 for(let i=0;i<5;i++){
  const bw=306-i*23,bd=232-i*19;
  g.box(x,y-43+i*9.45,z+4,bw,11.65,bd,i%2===0?C('9f8570'):warm,M.stone);
  g.box(x,y-37+i*9.45,z+4,bw+2.0,1.28,bd+2.0,trim,M.stone);
 }
 g.box(x,y+1,z,232,2.35,157,C('9da39a'),M.asphalt);
 clinicBlock(g,x,y+2.1,z,103,64,79,limestone,trim,glaze,'palace');
 roofHip(g,x,y+68,z,108,84,21,slate,trim);
 for(const side of [-1,1]){
  const xx=x+side*77,zz=z+10;
  clinicBlock(g,xx,y+1.8,zz,63,42,69,limestone,trim,glaze,'palace');
  roofHip(g,xx,y+47,zz,69,74,14.5,slate,trim);
  for(const dz of [-27,32]){
   const tx=x+side*104,tz=z+dz;
   clinicBlock(g,tx,y+2.12,tz,25,67,27,limestone,trim,glaze,'palace');
   g.box(tx,y+72,tz,29,2.35,31,trim,M.stone);
   roofHip(g,tx,y+73.4,tz,32,34,23,deep,trim);
   g.cyl(tx,y+96.1,tz,1.13,2.42,C('b28e5e'),M.metal,1,12,.18);
  }
  for(let i=0;i<2;i++)g.box(x+side*(38+i*11.6),y+12.0,z-38.9,2.06,18.5,2.3,limestone,M.stone);
 }
 for(let i=-4;i<=4;i++)g.box(x+i*8.24,y+13.8,z-48.65,1.65,20.7,1.65,limestone,M.stone);
 g.box(x,y+23.5,z-46.3,78,3.97,16.4,trim,M.stone);
 g.box(x,y+9.2,z-40.02,20,13.3,.94,glaze,M.facade);
 g.box(x,y+53.12,z-39.76,35,10.38,.44,deep,M.metal);
 hospitalSign(g,x,y+52.7,z-40.36,35,7,'SUMMIT CROWN MEDICAL',deep);
 const top=y+83.5;
 g.box(x,top+9.6,z,39.25,20.7,31.5,limestone,M.stone);
 hospitalWindows(g,x,top,z,39.25,31.5,1,glaze);
 roofHip(g,x,top+20.5,z,43.2,37.2,29.1,deep,trim);
 g.cyl(x,top+52.1,z,1.11,7.4,C('b58d5c'),M.metal,1,12,.145);
 for(let j=0;j<6;j++){
  const hz=z-111+j*6.5,hw=64-j*2.6,yy=y-6+j*1.37;
  g.box(x,yy,hz,hw,1.61,9,trim,M.stone);
 }
 for(const side of [-1,1]){
  for(let j=0;j<5;j++){
   const xx=x+side*(79+j*5),hz=z-83+j*9,yy=y+2.06;
   g.cyl(xx,yy+5.3,hz,4.5,10.7,C('49695a'),M.paint,1,8,.35);
   g.cyl(xx,yy+8,hz,3.4,8.8,C('597968'),M.paint,1,8,.24);
  }
 }
 const px=x-93,pz=z+55,py=y+2.25;
 g.box(px,py+.19,pz,47,.36,47,C('46555a'),M.asphalt);
 for(const xx of [-8,8])g.box(px+xx,py+.384,pz,2.9,.06,24,C('efe8ce'),M.line);
 g.box(px,py+.39,pz,16,.061,2.8,C('efe8ce'),M.line);
 for(const ax of [-19,19])for(const bz of [-19,19])g.box(px+ax,py+.46,pz+bz,.58,.28,.59,C('fff0bc'),M.light);
 const road=window.HighwayRoadNetwork?.roads?.length?[]:[ [r.x+r.half+33,grade(z-148)+.72,z-148],[x-115,y-91,z-149],[x-170,y-63,z+38],[x-142,y-26,z+81],[px,y+1.78,z+39] ];
 for(let j=0;j<road.length-1;j++){
   const a=road[j],b=road[j+1],d=sub(b,a),rgt=norm([d[2],0,-d[0]]),width=6.85;
   const at=(p,k)=>p.map((v,i)=>v+k*rgt[i]);
   g.q(at(a,-width),at(b,-width),at(b,width),at(a,width),C('595d5c'),M.asphalt);
 }
 const rx=r.x+r.half+17,rz=r.to-144,by=grade(rz);
 g.box(rx,by+5,rz,.48,10,.46,slate,M.metal);
 hospitalSign(g,rx,by+9.8,rz,20,4.25,'SUMMIT CROWN MEDICAL',deep);
}
function missionStopGeometry(r,z0){
 if(r.freight){
  const g=new Geo(),off=r.side,tc=C('5de3c9');
  const line=(u,a,v,b,c)=>{const p=(x,z)=>[trackStop(z)+off+x,(r.lot?Plazas.get(r.lot).height(...Plazas.get(r.lot).local(trackStop(z)+off+x,z)):grade(z))+.43,z];g.q(p(u,a),p(u,b),p(v,b),p(v,a),c,M.line)};
  const trackStop=z=>r.x-off+r.offset(z);
  if(r.half>35){
   for(const s of [-1,1]){
    line(s*r.half-.65,z0-r.length,s*r.half+.65,z0+r.length,tc);
    for(let n=-r.half;n<r.half;n+=11)line(n,z0+s*r.length-.47,n+7,z0+s*r.length+.47,tc)
   }
   return g
  }
  for(let d of [-1,1]){
   for(let z=z0-r.length;z<z0+r.length;z+=10)line(d*r.half-.32,z,d*r.half+.32,z+6,tc);
   const edge=z0+d*r.length;
   line(-r.half,edge-.75,r.half,edge+.75,tc);
  }
  return g;
 }
 const g=new Geo(),p=(x,z)=>[r.x+x,grade(z)+.91,z],targetColor=r.incident?C('ffc277'):C('83fff0'),inner=Math.min(31,r.half*.64);
 function stripe(z1,z2,x1,x2){g.q(p(x1,z1),p(x1,z2),p(x2,z2),p(x2,z1),targetColor,M.line);}
 // Both approach directions lead to the same fixed stopping box.
 for(const side of [-1,1]){
  stripe(z0-31,z0-28,Math.min(side*inner,side*(inner-11)),Math.max(side*inner,side*(inner-11)));
  stripe(z0+28,z0+31,Math.min(side*inner,side*(inner-11)),Math.max(side*inner,side*(inner-11)));
  stripe(z0-30,z0-14,side*inner-1.05,side*inner+1.05);
  stripe(z0+14,z0+30,side*inner-1.05,side*inner+1.05);
  const x=r.x+side*(r.half+6),y=grade(z0);
  for(const dz of [-25,25]){
   g.box(x,y+1.8,z0+dz,2.4,3.6,1.65,C('616762'),M.metal);
   g.box(x,y+4.0,z0+dz,2.7,.83,1.75,targetColor,M.light);
  }
 }
 for(const dir of [-1,1]){
  for(let i=0;i<3;i++){
   const s=z0+dir*(65+i*40),t=dir*-16;
   g.tri(p(-10,s),p(0,s+t),p(10,s),targetColor,M.line);
   g.tri(p(10,s),p(0,s+t),p(-10,s),targetColor,M.line);
  }
 }
 return g;
}
function rescueBeacon(color){
 const g=new Geo(),co=C(color),bright=mix(co,C('fff5d4'),.47);
 // An oversized in-game position flag above the field is legible from short final.
 const p=(x,y,z)=>[x,y,z];
 for(const yaw of [0,Math.PI/2]){
  const a=(x,y)=>p(x*Math.cos(yaw),y,x*Math.sin(yaw));
  const top=a(0,105),l=a(-9,91),right=a(9,91),point=a(0,76);
  g.tri(top,l,right,bright,M.light);g.tri(right,l,top,bright,M.light);
  g.tri(l,point,right,co,M.light);g.tri(right,point,l,co,M.light);
 }
 g.cyl(0,39,0,1.02,72,co,M.light,1,8,.37);
 for(let i=0;i<3;i++)g.cyl(0,10.2+i*20.3,0,1.95-i*.24,1.2,bright,M.light,1,10,1.80-i*.25);
 return g;
}
function flightPin(canvas){
 const doc=canvas.ownerDocument;
 if(!doc?.createElement||!canvas.insertAdjacentElement)return ()=>{};
 const pin=doc.createElement('div');
 pin.id='sceneMissionPin';pin.setAttribute('aria-hidden','true');
 Object.assign(pin.style,{position:'absolute',zIndex:'0',pointerEvents:'none',maxWidth:'min(70vw,280px)',padding:'6px 9px',border:'1px solid #88efd994',
  background:'#142837e9',color:'#ddfffb',font:'800 11px/1.3 system-ui,sans-serif',letterSpacing:'.055em',borderRadius:'7px',textAlign:'center',
  transform:'translate(-50%,-50%)',boxShadow:'0 3px 15px #08101c66',display:'none'});
 canvas.insertAdjacentElement('afterend',pin);
 return (m,r,stopZ,label,hereX,hereZ,active,dir)=>{
  if(!active||!r||canvas.hidden){pin.style.display='none';return;}
  const x=r.x,y=(Number.isFinite(r.y)?r.y:grade(stopZ))+(Number.isFinite(r.y)?53:105),z=stopZ;
  const lr=m[3]*x+m[7]*y+m[11]*z+m[15], nx=m[0]*x+m[4]*y+m[8]*z+m[12],ny=m[1]*x+m[5]*y+m[9]*z+m[13];
  const dx=lr>.01?nx/lr:Math.sign(nx||dir||1)*1.9,dy=lr>.01?ny/lr:0;
  const axial=Math.hypot(hereX-x,hereZ-z),outside=lr<=.01||Math.abs(dx)>.87||Math.abs(dy)>.68;
  const offset=outside?(dx<-.1?'◀ ':dx>.1?'▶ ':dy>0?'▲ ':'▼ '):'◆ ',meters=axial*.3048;
  const units=meters>=950?(meters*.001).toFixed(1)+' km':Math.round(meters)+' m';
  const color=r.incident?'#ffc37f':'#9ffff0';
  pin.style.display='block';pin.style.color=color;
  const edge=Math.min(35,50-15200/Math.max(320,canvas.clientWidth));pin.style.left=(50+Math.max(-edge,Math.min(edge,45*dx)))+'%';
  pin.style.top=(50-Math.max(-23,Math.min(25,41*dy)))+'%';
  pin.textContent=offset+(label||(r.incident?'PICKUP':'LANDING'))+' · '+r.name+' · '+units;
 };
}
function hospitalCampus(g,r){
 if(r.id==='summit')palaceMedical(g,r);else cityHospital(g,r,cityHospitals[r.id]||cityHospitals.mesa);
}
function dispatchBase(g,r){
 const cold=r.id==='mountainBase', x=r.x+r.half+121,z=r.from+169,y=grade(z)+.56;
 const wall=C(cold?'a4afa9':'ddd9ce'),roof=C(cold?'3e5b5f':'765d59'),glaze=C('416271'),navy=C('214b70');
 g.box(x,y-.17,z,118,.74,87,C('747e7d'),M.asphalt);
 g.box(x,y+8.2,z,65,16.4,46,wall,M.stone);
 g.box(x,y+16.9,z,69,1.47,48,roof,M.metal);
 g.box(x,y+12.58,z-23.21,40,3.7,.28,navy,M.paint);
 fuelText(g,x,y+12.6,z-23.43,.97,'EMS BASE');
 for(const side of [-1,1]){
   g.box(x+side*19,y+6.8,z-23.12,16,9.6,.45,glaze,M.glass);
   g.box(x+side*27,y+6.9,z-23.442,.36,9.8,.12,wall,M.metal);
   g.box(x+side*14,y+6.9,z-23.440,.27,9.8,.14,wall,M.metal);
 }
 g.box(x,y+4.14,z-23.17,9,8.35,.58,glaze,M.glass);
 g.box(x,y+4.1,z-23.49,.25,7.97,.16,wall,M.metal);
 g.box(x+28,y+19,z+11,4.62,6.64,4.6,roof,M.metal);
 g.box(x+28,y+24.6,z+11,.39,5.1,.44,C('777c7b'),M.metal);
 g.box(x+28,y+27.3,z+11,.58,.54,.58,C('ff6148'),M.light);
 const signX=r.x+r.half+18, signZ=r.from+124,signY=grade(signZ);
 g.box(signX,signY+4.3,signZ,.31,8.6,.39,C('829c96'),M.metal);
 g.box(signX,signY+8.7,signZ,11,3.72,.35,navy,M.paint);
 fuelText(g,signX,signY+8.78,signZ-.24,.32,'EMS BASE');
}
function runways(track){
 const g=new Geo(),tarmac=C('45484b'),apron=C('6c7072'),edgeColor=C('eee9d6'),whiteLight=C('fff3cf'),greenLight=C('80ffc5'),redLight=C('ff4934'),blueLight=C('888dff'),control=C('6b7779'),ink=C('273a3e');
 for(const r of airfields()){
  const {x,from,to,half}=r,mainHeight=.74;
  if(r.incident)incidentSet(g,r);else if(r.base)dispatchBase(g,r);else if(r.id==='summit'||!!cityHospitals[r.id])hospitalCampus(g,r);
  const pt=(x,z,h)=>[x,grade(z)+h,z];
  const strip=(a,b,l,u,co,m=M.asphalt,h=mainHeight)=>g.q(pt(l,a,h),pt(l,b,h),pt(u,b,h),pt(u,a,h),co,m);
  const line=(a,b,l,u,co=edgeColor,h=mainHeight+.052)=>strip(a,b,l,u,co,M.line,h);
  for(let z=from;z<to;z+=46){
   const n=Math.min(z+46,to);
   strip(z,n,x-half-6,x+half+6,C('9a8671'),M.sand,mainHeight-.16);
   if(r.base||r.incident){
    const pad=half+48,dz=r.id==='mountainIncident'?158:41;
    strip(z,n,x-pad,x+pad,C('aa8363'),M.sand,.25);
    for(const side of [-1,1]){
     const a=[pt(x+side*pad,z,.22),pt(x+side*pad,n,.22),pt(x+side*(pad+36),n,-11-hill(n)*26),pt(x+side*(pad+36),z,-11-hill(z)*26)];
     const b=[a[3],a[2],pt(x+side*(pad+139),n,-19-hill(n)*dz),pt(x+side*(pad+139),z,-19-hill(z)*dz)];
     if(side<0){a.reverse();b.reverse();}
     g.q(...a,C('9a775d'),M.sand);g.q(...b,C('7f6656'),M.sand);
    }
   }
   strip(z,n,x-half,x+half,tarmac);
   strip(z,n,x-half+2.28,x-half+2.93,edgeColor,M.line,mainHeight+.03);
   strip(z,n,x+half-2.93,x+half-2.28,edgeColor,M.line,mainHeight+.03);
   if(z>from+190&&z<to-205)line(z,Math.min(n-13,to-185),x-.91,x+.91);
   if(Math.round((z-from)/46)%2===0){
    for(const side of [-1,1]){
     const u=x+side*(half+2.23),y=grade(z)+1.1;
     g.box(u,y-.18,z,.54,.53,.48,C('514e46'),M.metal);
     g.box(u,y+.17,z,.5,.23,.49,z>to-278||z<from+278?C('ffe499'):whiteLight,M.light);
    }
   }
  }
  for(const dir of [1,-1]){
   const threshold=dir===1?from:to;
   for(let k=-5;k<=5;k++){
    const l=x+k*(half-7)/5.2;
    if(k!==0)line(Math.min(threshold+dir*19,threshold+dir*78),Math.max(threshold+dir*19,threshold+dir*78),l-1.55,l+1.55);
    const y=grade(threshold)+mainHeight+.27;
    g.box(l,y,threshold+dir*2,.56,.24,.52,greenLight,M.light);
    g.box(l+1.1,y,threshold-dir*2,.49,.24,.50,redLight,M.light);
   }
   const text=dir===1?'36':'18';
   for(let n=0;n<2;n++)for(let row=0;row<7;row++)for(let col=0;col<5;col++){
    if(runwayDigits[text[n]][row][col]!=='1')continue;
    const px=x+(n*19+col*2.7-16)*dir,z=threshold+dir*(148-row*5.6);
    line(z-2.85,z+2.85,px-1.4,px+1.4);
   }
   for(const side of [-1,1]){
    const tx=x+side*24,rz=threshold+dir*284;
    for(let k=0;k<2;k++)line(rz-24,rz+24,tx+k*9.65-3.2,tx+k*9.65+3.2);
    const aim=threshold+dir*392;
    line(aim-39,aim+39,x+side*27-6.3,x+side*27+6.3);
    for(let j=1;j<=6;j++){
     const az=threshold-dir*j*44,y=grade(az)+.37;
     for(const i of [-5,0,5]){
      if(j>3&&i!==0)continue;
      g.box(x+i,y,az,.74,.34,.73,j===1&&i!==0?redLight:whiteLight,M.light);
     }
    }
   }
  }
  const ap=x+half+96,az=from+420;
  for(let z=az-135;z<az+185;z+=40){
   strip(z,z+40,x+half+5,ap+127,apron,M.asphalt,.57);
   line(z,z+40,x+half+35,x+half+36.2,C('f4ce75'),.633);
  }
  for(const a of [az-88,az+88]){
   for(let k=0;k<4;k++)line(a+3.6*k,a+3.6*k+1.4,ap-35,ap+29,C('f6ce64'),.67);
   for(let b=0;b<5;b++)g.box(x+half+15+b*41,grade(a)+.88,a,.48,.27,.48,blueLight,M.light);
  }
  for(let h=0;h<2;h++){
   const hx=ap+80,hz=az+(h-.5)*138,y=grade(hz)+.55;
   g.box(hx,y+12,hz,53,24,86,h?C('8f9894'):C('a6a39b'),M.metal);
   const a=hx-27,b=hx+27,lo=hz-43.9,hi=hz+43.9;
   g.q([a,y+23,lo],[a,y+23,hi],[hx,y+33,hi],[hx,y+33,lo],control,M.metal);
   g.q([hx,y+33,lo],[hx,y+33,hi],[b,y+23,hi],[b,y+23,lo],control,M.metal);
   g.tri([a,y+24,lo],[hx,y+33,lo],[b,y+24,lo],control,M.paint);
   g.tri([b,y+24,hi],[hx,y+33,hi],[a,y+24,hi],control,M.paint);
   g.box(a-.23,y+9.81,hz,.42,18.6,61,ink,M.paint);
   for(let k=-3;k<=3;k++)g.box(a-.49,y+10,hz+k*8.7,.13,18.5,.48,control,M.metal);
   for(let j=0;j<4;j++)g.box(a-.54,y+16,hz+(j-1.5)*15.2,.15,2.26,8.8,C('31666d'),M.glass);
   if(h===0)g.box(a-.5,y+21,hz,.21,.42,25.8,whiteLight,M.light);
  }
  const sx=x+half+36,sz=from+99,gy=grade(sz);
  g.box(sx,gy+10,sz,.42,20,.42,control,M.metal);
  for(let k=0;k<4;k++)g.cyl(sx-2.05-1.75*k,gy+19.8-.30*k,sz,1.8-.38*k,1.78,k%2===0?redLight:edgeColor,M.paint,0,12,1.44-.35*k);
  g.box(sx,gy+20.37,sz,.33,.34,.33,redLight,M.light);
  if(r.tanker){
   const tx=ap+121,tz=from+650,ty=grade(tz)+.53;
   const white=C('e8e5d8'),blue=C('537e90');
   g.box(tx,ty+19,tz,15,38,16,control,M.concrete);
   for(let k=0;k<5;k++)g.box(tx-7.55,ty+7+k*5.1,tz+.6,.18,1.8,4.8,blue,M.glass);
   g.box(tx,ty+42,tz,27,8.6,23,ink,M.glass);
   g.box(tx,ty+47,tz,30,.9,26,white,M.paint);
   g.box(tx-3,ty+51,tz,1.1,8,1.1,control,M.metal);
   g.box(tx-3,ty+55.7,tz,1.7,1.1,1.2,redLight,M.light);
   for(let k=0;k<3;k++){
    const fz=from+750+k*33,fx=ap+92,fy=grade(fz);
    g.cyl(fx,fy+10.2,fz,12,19,white,M.metal,1,24,12);
    g.cyl(fx,fy+20.6,fz,12,2.3,blue,M.paint,1,24,9.6);
    g.box(fx-12,fy+8,fz,1.4,14,3.2,control,M.metal);
   }
   continue; // The airport uses the shared driveable connector.
  }
  // Connect the strip to the local highway using a short paved ramp.
  const exit=from+280,roadX=track(exit)+11;
  for(let i=0;i<11;i++){
   const f=i/11,n=(i+1)/11,ax=blend(roadX,x-half+4,f),bx=blend(roadX,x-half+4,n);
   const az=exit-195*(1-f)+22*Math.sin(f*Math.PI),bz=exit-195*(1-n)+22*Math.sin(n*Math.PI);
   g.q(pt(ax,az-13,.48),pt(ax,az+13,.48),pt(bx,bz+13,.48),pt(bx,bz-13,.48),apron,M.asphalt);
   g.q(pt(ax,az-.44,.55),pt(ax,az+.44,.55),pt(bx,bz+.44,.55),pt(bx,bz-.44,.55),yellow,M.line);
  }
 }
 return g;
}
let cutRoads=null,cutCache=null;
function roadCut(){
 const roads=window.HighwayRoadNetwork?.roads;
 if(roads&&roads===cutRoads&&cutCache)return cutCache;
 if(!roads?.length)return (x,z,y)=>y;
 const grid=new Map(),size=184,key=(x,z)=>x+':'+z;
 for(const r of roads){
  const pts=r.points||[],radius=(r.halfWidth||8)+(r.kind==='mountain'?153:107);
  for(let j=1;j<pts.length;j++){
   const a=pts[j-1],b=pts[j],dx=b.x-a.x,dz=b.z-a.z,len=Math.max(.01,dx*dx+dz*dz),item={a,b,dx,dz,len,radius};
   for(let x=Math.floor((Math.min(a.x,b.x)-radius)/size);x<=Math.floor((Math.max(a.x,b.x)+radius)/size);x++)
    for(let z=Math.floor((Math.min(a.z,b.z)-radius)/size);z<=Math.floor((Math.max(a.z,b.z)+radius)/size);z++){
      const k=key(x,z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(item);
    }
  }
 }
 cutRoads=roads;cutCache=(x,z,y)=>{
  let out=y;
  for(const {a,b,dx,dz,len,radius} of grid.get(key(Math.floor(x/size),Math.floor(z/size)))||[]){
   const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/len)),dist2=(x-a.x-dx*t)**2+(z-a.z-dz*t)**2;
   if(dist2>=radius*radius)continue;
   const taper=Math.max(0,Math.min(1,(.99-Math.sqrt(dist2)/radius)*3.15)),
    pan=blend(a.y,b.y,t)-.36;
   if(pan<out)out=Math.min(out,blend(y,pan,taper*taper*(3-2*taper)));
  }
  return out;
 };return cutCache;
}
const coreFrom=-1100,coreTo=18124;
function highway(track){
 const g=new Geo(), first=coreFrom,last=coreTo, step=18, cut=roadCut(),continuity=window.HighwayContinuityData;
 const edge=(s,x,h=0)=>[track(s)+x,grade(s)+h,s];
 for(let z=first;z<last;z+=step){
  const r=Math.min(last,z+step),i=Math.round(z/step), w=width(z),wr=width(r), h=hill(z),hh=hill(r);
  const stripe=(l,u,y,co,m,lr=l,ur=u)=>g.q(edge(z,l,y),edge(r,lr,y),edge(r,ur,y),edge(z,u,y),co,m);
  for(const side of [-1,1]){
   const mount=side<0?[[0,0],[15,-33],[47,-126],[120,-192],[270,-221],[900,-276],[2200,-333]]:[[0,0],[14,4],[27,45],[78,88],[205,132],[900,170],[2200,185]];
   const plain=[16,28,55,160,420,900,2200];
   const face=(s,h,w,j)=>{
    const [dst,up]=mount[j], d=blend(plain[j],dst+w+1.65,h);
    const y=blend(j===0?-.22:-2+3*Math.sin(s/120+d*.027),up-.29+(j>0?5*Math.sin(s/70+d*.146)+3.5*Math.sin(s/27+d*.3):0),h);
    const xx=track(s)+side*d;
    const lot=Plazas.inLot(xx,s);
    if(lot&&side===1)return [xx,Math.min(grade(s)-2,lot.height(...lot.local(xx,s))-1.5),s];
    return [xx,recoveryTerrain(xx,s,cut(xx,s,grade(s)+(nearAirfield(xx,s,410,78)||nearRecoverySite(xx,s,78,30)?Math.min(y,-.58):y))),s];
   };
   for(let j=0;j<mount.length-1;j++){
    let vs=[face(z,h,w,j),face(r,hh,wr,j),face(r,hh,wr,j+1),face(z,h,w,j+1)];
    if(side<0)vs.reverse();
    const pale=side<0?C('856955'):C('977860');
    const grey=mix(pale,C(j%3===1?'604b45':'b09072'),.48+salt(Math.floor(i/5)*13+j)*.19);
    g.q(...vs,mix(ground,grey,h),h>.68&&j>0&&j<5?M.stone:M.sand);
   }
   if(side<0&&h>.8){
    const stream=(s,o)=>[track(s)-204+Math.sin(s/73)*14+o,grade(s)-220,s];
    g.q(stream(z,-21),stream(r,-21),stream(r,20),stream(z,20),C(i%3===1?'51818a':'3e6f84'),M.sand);
   }
  }
  const shoulder=blend(16,w+1.65,h),nextShoulder=blend(16,wr+1.65,hh);
  const style=continuity?.highwayInfo(z),pavedEdge=style?.shoulder==='paved', shoulderColor=pavedEdge?C('5c5d5a'):C('957860');
  stripe(-shoulder,-w,-.12,shoulderColor,pavedEdge?M.asphalt:M.sand,-nextShoulder,-wr);
  stripe(w,shoulder,-.12,shoulderColor,pavedEdge?M.asphalt:M.sand,wr,nextShoulder);
  // One coplanar surface: strips share edges so wheel polish cannot z-fight.
  let pavement=-w,nextPavement=-wr;
  for(const lane of [-.67,-.31,.31,.67]){
   const l=w*lane,u=wr*lane;
   stripe(pavement,l-.32,.038,road,M.asphalt,nextPavement,u-.32);
   stripe(l-.32,l+.32,.038,C('3e4043'),M.asphalt,u-.32,u+.32);
   pavement=l+.32;nextPavement=u+.32;
  }
  stripe(pavement,w,.038,road,M.asphalt,nextPavement,wr);
  stripe(-w+.55,-w+.95,.084,white,M.line,-wr+.55,-wr+.95);
  stripe(w-.95,w-.55,.084,white,M.line,wr-.95,wr-.55);
  if(style?.marking==='broken'){if(Math.floor(z/18)%3===0)stripe(-.24,.24,.091,yellow,M.line);}
  else{stripe(-.48,-.2,.091,yellow,M.line);stripe(.18,.46,.091,yellow,M.line);}
  if(style?.rumble&&i%3===0)for(const side of [-1,1])stripe(side*w-.105,side*w+.105,.054,C('424544'),M.paint,side*wr-.105,side*wr+.105);
  for(let k=0;k<(h>.4?1:5);k++){
   let s=z+salt(i*14+k)*step,side=k%2===0?1:-1,d=17+Math.pow(salt(i*6+k*7),1.43)*165,xx=track(s)+side*d, yy=grade(s)-.42;
   if(nearAirfield(xx,s,8)||nearRecoverySite(xx,s,10))continue;
   if(salt(i*7+k*3)>.25)shrub(g,xx,yy,s,.45+salt(i*2+k)*1.25,i*13+k);
   else if(d>24){const sz=.32+salt(i+k*35)*1.55;mesa(g,xx,yy-.65,s,sz*2,sz,sz*1.4,i+k*27);}
  }
  if(i%8===0&&h<.4){let side=i%16===0?1:-1,xx=track(z)+side*15.4;
   g.box(xx,grade(z)+1.2,z,.32,2.4,.5,C('e6d7be'));g.box(xx,grade(z)+2.13,z-.27,.23,.38,.07,C('ffd779'),M.light);
  }
 }
 for(let i=-4;i<78;i++){
  let s=i*230+salt(i+5)*180;
  for(const side of [-1,1]){
   const w=44+salt(i*2+side)*145, dis=205+salt(i*11+side)*280;
   if(side===1&&Plazas.sites.some(p=>p.mountain&&Math.abs(p.Z-s)<460))continue;
   if(hill(s)>.6){
    const peak=side>0?grade(s)+63:grade(s)-225, dist=side>0?79+salt(i*111)*47:260+salt(i*33)*130;
    if(!nearAirfield(track(s)+side*dist,s,w+58,180)&&!nearRecoverySite(track(s)+side*dist,s,75,95))mesa(g,track(s)+side*dist,peak,s,side>0?41:w,104+salt(i*15+side)*206,49+salt(i*19)*121,i*17+side);
   } else if(!nearAirfield(track(s)+side*dis,s,w+58,176)&&!nearRecoverySite(track(s)+side*dis,s,77,85))mesa(g,track(s)+side*dis,grade(s)-8,s,w,34+salt(i*17+side)*153,38+salt(i*81)*96,i*17+side);
   const bx=track(s)+side*(680+salt(i*3)*470);if(!nearAirfield(bx,s+130,w*1.8+58,160))mesa(g,bx,-24,s+130,w*1.8,65+salt(i*77)*232,125,i*2+side);
  }
 }
 const guard=C('a09e93'),roadOpenings=(window.HighwayRoadNetwork?.roads||[]).map(r=>r.entry).filter(Boolean),branchGap=(z,side)=>side===1&&Plazas.sites.some(p=>p.mountain&&Math.abs(p.Z-z)<290)||roadOpenings.some(q=>q.side===side&&Math.abs(q.z-z)<42);
 for(const zone of continuity?.railZones??[])for(let s=zone.from;s<zone.to;s+=15){
   if(branchGap(s,zone.side))continue;
   const k=s+15, x=track(s)+zone.side*(width(s)+1.0),b=track(k)+zone.side*(width(k)+1.0);
   const y=grade(s),by=grade(k);g.box(x,y+1.19,s,.25,2.38,.42,C('767978'),M.metal);
   g.q([x,y+1.49,s],[x,y+1.96,s],[b,by+1.96,k],[b,by+1.49,k],guard,M.metal);
 }
 for(let s=675;s<1250;s+=10){if(branchGap(s,-1))continue;const x=track(s)-15,y=grade(s);
   if(s%20===5)g.box(x,y+1.07,s,.26,2.18,.55,C('665a4a'));
   g.q([x,y+1.18,s],[x,y+1.68,s],[track(s+10)-15,grade(s+10)+1.68,s+10],[track(s+10)-15,grade(s+10)+1.18,s+10],guard,M.metal);
 }
 for(const h of window.TruckHazards||[]){
  for(const side of (h.barrier===1?[1]:h.barrier===2?[-1,1]:[])){
   for(let z=h.start;z<h.end;z+=14){
    if(branchGap(z,side))continue;
    const x=track(z)+side*(h.barrier===1?11.8:12.35), y=grade(z);
    if(h.barrier===1){
     g.box(x,y+.91,z,1.44,1.82,11.6,C('c4ab87'),M.stone);
     g.box(x-side*.73,y+1.26,z,.08,.28,11.1,C('bf6a33'),M.paint);
     for(const d of [-1,1])g.box(x-side*.805,y+1.19,z+d*3.6,.07,.49,1.1,C('fff1c8'),M.light);
    }else{
     const r=z+14,xx=track(r)+side*12.35;
     g.box(x,y+1.0,z,.33,2.0,.6,C('888072'),M.metal);
     g.q([x,y+1.2,z],[x,y+1.8,z],[xx,grade(r)+1.8,r],[xx,grade(r)+1.2,r],C('a2a09a'),M.metal);
    }
   }
  }
  const l=h.start-125,x=track(l)+17,y=grade(l);
  g.box(x,y+2.4,l,.33,4.8,.39,C('8d8272'),M.metal);
  g.box(x,y+5.7,l,4.1,2.37,.3,C('d57829'),M.paint);
  g.box(x,y+5.83,l-.19,2.81,.24,.06,C('47301b'));
  g.box(x,y+5.24,l-.19,1.91,.22,.06,C('47301b'));
 }
 // Cliff-side rail, tight-bend reflectors, and bridge supports.
 for(let z=9620;z<15300;z+=13){
   const r=z+13,y=grade(z),dy=grade(r),a=track(z)-width(z)-.73,b=track(r)-width(r)-.73;
   if(!branchGap(z,-1)){
    g.box(a,y+1.19,z,.38,2.38,.52,C('4c4a4b'),M.metal);
    g.q([a+.06,y+1.5,z],[a+.06,y+2.29,z],[b+.06,dy+2.29,r],[b+.06,dy+1.5,r],C('a5afb0'),M.metal);
    if(Math.floor(z/13)%4===0)g.box(a+.18,y+2.27,z,.22,.20,.76,yellow,M.light);
    if((z>11970&&z<12230)&&(Math.floor(z/13)%4===0)){
     g.box(a+.42,y-4,z,.64,10,.91,C('696667'),M.stone);
     g.box(a+.42,y-.62,z,.88,.74,9.8,C('888984'),M.metal);
    }
   }
   if(Math.floor(z/13)%6===0&&!branchGap(z,1)){
    const x=track(z)+width(z)+1.23,back=z-.37;
    g.box(x,y+1.38,z,.3,2.76,.46,C('5d5755'),M.metal);
    g.box(x,y+2.7,z,2.65,1.8,.48,C('463f34'),M.paint);
    const dir=(track(r+30)-2*track(r)+track(r-30))<0?-1:1;
    for(let j=0;j<2;j++){
     const d=x+(j-.5)*1.16;
     g.q([d-dir*.35,y+3.34,back],[d+dir*.11,y+3.34,back],[d+dir*.62,y+2.72,back],[d+dir*.16,y+2.72,back], yellow,M.light);
     g.q([d+dir*.16,y+2.72,back],[d+dir*.62,y+2.72,back],[d+dir*.11,y+2.08,back],[d-dir*.35,y+2.08,back], yellow,M.light);
    }
   }
 }
 for(const st of window.HighwayFuelStops||[])fuelStation(g,track,st);
 for(const sign of continuity?.details??[])routeSign(g,sign);
 for(const r of continuity?.roads??[])for(const sign of r.signs??[])routeSign(g,sign);
 if(continuity){
  const b=continuity.contract;
  for(const side of [-1,1])g.box(b.x+9.2*side,b.y+.25,b.z,.22,.09,34,C('f3d898'),M.line);
  for(const side of [-1,1])g.box(b.x,b.y+.25,b.z+16.9*side,18.4,.09,.23,C('f3d898'),M.line);
 }
 const shed=16300,sx=track(shed)+50,y=grade(shed);
 g.box(sx,y-.07,shed,69,.22,169,C('5f5b57'),M.asphalt);
 g.box(sx+10,y+9,shed+32,53,18,56,C('8b7964'),M.stone);g.box(sx+10,y+18.4,shed+32,57,1.15,60,C('8e5543'),M.metal);
 for(let k=-1;k<2;k++){g.box(sx+10+k*15,y+6,shed+3.87,10,11,.26,C('484449'),M.metal); for(let l=0;l<9;l++)g.box(sx+10+k*15,y+1+l*1.13,shed+3.71,10,.05,.05,C('8b8479'));}
 for(const s of [475,2290,4970,7910,9410,15040,15960]){const x=track(s)+16.6,y=grade(s);
   g.box(x,y+3.55,s,.36,7.1,.4,C('8b8d82'),M.metal);
   g.box(x,y+7.65,s,5.4,3.7,.3,white);
   g.box(x,y+7.65,s-.19,5,3.3,.09,C(s>7000?'237056':'225578'));
   g.box(x,y+8.23,s-.27,3.2,.22,.05,white);g.box(x,y+7.66,s-.27,2.4,.20,.05,white);g.box(x,y+7.11,s-.27,1.75,.18,.05,white);
 }
 return g;
}
// Broad relief for sight-seeing; the delivery road retains its detailed mesh.
function landscape(track,central,skipDetail=false){
 const g=new Geo(),step=central?130:260, minZ=-22000,maxZ=54500, cut=roadCut();
 const bands=central?[0,28,66,140,330,700,1280,2205]:[2090,2450,3180,4240,5570,7300,9900,13550,17700,23000,30700];
 function groundPoint(z,side,d){
  const h=hill(z),bend=track(z) || 0, hillside=Math.min(1,d/900);
  const low=grade(z)+(.00632*d)*Math.sin(z/2050+side*.4);
  const p=(d-2200),outer=Math.max(0,p/2170);
  const folds=outer*(62*Math.sin(d/936+z/507)+58*Math.sin(d/2375-z/2485)+35*Math.cos(z/1884+d/1557));
  const core=h*hillside*(side===1?139:-244)+(1-h)*hillside*(24*Math.sin(z/580+d/404)+29*Math.sin(z/2100-d/490));
  const valley=outer*Math.sin(d/820+z/1780),rib=outer*40*Math.abs(Math.sin(z/845+d/638));
  const xx=bend+side*d;
  const base=recoveryTerrain(xx,z,cut(xx,z,(nearAirfield(xx,z,530,285)||nearRecoverySite(xx,z,118,162))?grade(z)-.68:low+folds+core+valley*44+rib));
  const roadBed=window.HighwayOcean&&z>=35960&&z<=47570?base:Math.min(base,grade(z)-5.2);
  let y=central&&d<=28?roadBed:base;
  if(z>19300&&z<35450&&d<Routes89.step+5700)y=Math.min(y,grade(z)-2.8);
  return [xx,window.HighwayOcean?.terrain(xx,y,z)??y,z];
 }
 for(let chunk=minZ;chunk<maxZ;chunk+=step){
  let z=chunk,r=chunk+step;
  if(skipDetail){
   if(z>=coreFrom&&r<=coreTo)continue;
   else if(z<coreFrom&&r>coreFrom)r=coreFrom;
   else if(z<coreTo&&r>coreTo)z=coreTo;
  }
  const i=Math.round(chunk/step);
  for(const side of [-1,1]){
   for(let j=0;j<bands.length-1;j++){
    const a=bands[j],b=bands[j+1],terrainJitter=d=>d<2206?0:Math.sin(z/1690+d/688+side)*Math.min(160,d*.024);
    const va=groundPoint(z,side,a+terrainJitter(a)), vb=groundPoint(z,side,b+terrainJitter(b));
    const rv=d=>d<2206?0:Math.sin(r/1690+d/688+side)*Math.min(160,d*.024);
    const v=[va,groundPoint(r,side,a+rv(a)),groundPoint(r,side,b+rv(b)),vb];if(side<0)v.reverse();
    const ridge=j%4===1||j%4===2, h=0.25+salt(i*8+j*112+side)*.52;
    const palette=j>=4&&side>0?C('ad8567'):j>=5&&side<0?C('916a59'):ridge?C('b47854'):C('c18961');
    const green=Math.min(1,Math.max(0,(z-18500)/1800),Math.max(0,(35960-z)/1400));
    const co=mix(mix(ground,palette,h),mix(C('366842'),C('8ca859'),h),green);
    g.q(...v,co,M.sand);
   }
  }
 }
 if(!central){
  for(let z=-15000;z<43200;z+=720){
   for(const side of [-1,1]){
    for(let k=0;k<3;k++){
     const seed=(z+15000)*.007+k*53+side*7, o=2720+k*1750+salt(seed)*1450,s=z+salt(seed+32)*630;
     const p=groundPoint(s,side,o),w=184+salt(seed+19)*390,d=148+salt(seed+87)*321;
     const height=99+k*89+salt(seed+27)*430;
     if(s<19000||s>35500)mesa(g,p[0],p[1]-13,s,w,height,d,seed+3);
    }
   }
  }
 }
 return g;
}
function pavedNetwork(track,aerial=false){
 const g=new Geo(),net=window.HighwayRoadNetwork?.roads||[];
 const paved=C('55585a'),shoulder=C('777a74'),cement=C('b1b1a4'),curb=C('d1d5c8'),yellow=C('dec479'),white=C('eee9d4'),green=C('5c8375'),post=C('78827b');
 const kindTone={connector:C('56595a'),city:C('53585b'),campus:C('62676b'),mountain:C('55585a')};
 const entries=net.map((r,i)=>({r,i,p:(r.points||[]).filter(q=>Number.isFinite(q.x)&&Number.isFinite(q.z)&&Number.isFinite(q.y))})).filter(q=>q.p.length>1);
 const bins=new Map(),cell=37,xy=(x,z)=>x+':'+z;
 if(!aerial)for(const e of entries)for(let j=0;j<e.p.length-1;j++){
  const a=e.p[j],b=e.p[j+1],pad=e.r.halfWidth+7;
  for(let x=Math.floor((Math.min(a.x,b.x)-pad)/cell);x<=Math.floor((Math.max(a.x,b.x)+pad)/cell);x++)
   for(let z=Math.floor((Math.min(a.z,b.z)-pad)/cell);z<=Math.floor((Math.max(a.z,b.z)+pad)/cell);z++){
    const k=xy(x,z);if(!bins.has(k))bins.set(k,[]);bins.get(k).push([a,b,pad,e.i]);
   }
 }
 function meeting(p,id){
  if(Math.abs(p.x-track(p.z))<width(p.z)+11&&p.y-grade(p.z)<2.2)return true;
  for(const [a,b,rad,i] of bins.get(xy(Math.floor(p.x/cell),Math.floor(p.z/cell)))||[]){
   if(i===id||Math.abs(a.y-p.y)>3.1)continue;
   const vx=b.x-a.x,vz=b.z-a.z,l=Math.max(.01,vx*vx+vz*vz),t=Math.max(0,Math.min(1,((p.x-a.x)*vx+(p.z-a.z)*vz)/l));
   const d2=(a.x+t*vx-p.x)**2+(a.z+t*vz-p.z)**2;
   if(d2<rad*rad)return true;
  }
  return false;
 }
 function roadSign(p,title,tag,yaw=0){
  const signCo=tag==='main'?C('234d6a'):C('3d655d'),signW=tag==='main'?16.4:14.5,top=p.y+12.8;
  if(Math.abs(yaw)<.48){
   for(const side of [-1,1])g.box(p.x+side*(signW*.26),p.y+4.66,p.z,.33,9.32,.42,post,M.metal);
   g.box(p.x,top-1.9,p.z,signW,4.7,.40,signCo,M.paint);
   g.box(p.x,top+.54,p.z,signW+.27,.16,.43,C('e2ded1'),M.paint);
   const label=title.toUpperCase().replace(/[^A-Z -]/g,'').trim().slice(0,24)||'HOSPITAL';
   fuelText(g,p.x,top-1.30,p.z-.264,Math.min(.31,signW/(4*label.length+2)),label);
   fuelText(g,p.x,top-2.90,p.z-.264,.231,tag==='main'?'HOSPITAL':'EMERGENCY');
  }else{
   g.box(p.x,p.y+4.7,p.z,.34,9.4,.34,post,M.metal);
   g.box(p.x,top-1.69,p.z,2.6,3.05,2.6,signCo,M.paint);
   g.box(p.x,top-1.80,p.z-1.36,1.72,.32,.13,white,M.light);
   g.box(p.x,top-1.80,p.z+1.36,1.72,.32,.13,white,M.light);
   g.box(p.x-.68,top-1.80,p.z-1.36,.29,1.68,.13,white,M.light);
   g.box(p.x+.68,top-1.80,p.z-1.36,.29,1.68,.13,white,M.light);
  }
 }
 function basis(p,i){
  const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,t=Math.hypot(dx,dz)||1;
  return [dz/t,0,-dx/t];
 }
 for(const e of entries){
  const {r,i,p}=e, half=r.halfWidth||8,kind=r.kind||'city',city=kind==='city'||kind==='campus',mountain=kind==='mountain',offset=.067+i*.0072;
  const tangent=p.map((_,j)=>basis(p,j)),flags=aerial?[]:p.map(q=>meeting(q,i));
  const lng=[0];for(let j=1;j<p.length;j++)lng.push(lng[j-1]+Math.hypot(p[j].x-p[j-1].x,p[j].z-p[j-1].z));
  function widthAt(j){
   const t=lng[j]||0;
   return half+(r.entry&&t<32?2.1*(1-t/32):0);
  }
  const pos=(j,x,h=0)=>[p[j].x+tangent[j][0]*x,p[j].y+offset+h,p[j].z+tangent[j][2]*x];
  function strip(a,b,lb,rb,lf,rf,h,color,mat){g.q(pos(a,lb,h),pos(b,lf,h),pos(b,rf,h),pos(a,rb,h),color,mat);}
  function warp(a,b,t,w,h){const left=pos(a,w,h),right=pos(b,w,h);return left.map((d,i)=>blend(d,right[i],t));}
  const stride=aerial?(mountain?4:5):1;
  for(let j=0;j<p.length-1;j+=stride){
   const b=Math.min(j+stride,p.length-1),w=widthAt(j),wr=widthAt(b);
   strip(j,b,-w,w,-wr,wr,0,kindTone[kind]||paved,M.connector);
   if(aerial)continue;
   const joined=flags[j]||flags[b];
   if(!joined){
    strip(j,b,-w+.62,-w+.96,-wr+.62,-wr+.96,.068,white,M.line);
    strip(j,b,w-.96,w-.62,wr-.96,wr-.62,.068,white,M.line);
    if(mountain){
      strip(j,b,-.43,-.13,-.43,-.13,.070,yellow,M.line);strip(j,b,.13,.43,.13,.43,.070,yellow,M.line);
    }else{
     const phase=lng[j]%33;
     if(phase<16)g.q(warp(j,b,0,-.23,.070),warp(j,b,Math.min(1,(16-phase)/Math.max(.001,lng[b]-lng[j])),-.23,.070),warp(j,b,Math.min(1,(16-phase)/Math.max(.001,lng[b]-lng[j])),.23,.070),warp(j,b,0,.23,.070),yellow,M.line);
    }
   }
   for(const side of [-1,1]){
    const a=side*w,bx=side*wr,l=side<0?-1:0,t=side<0?0:1,walk=city?3.25:1.48;
    if(!joined){
     strip(j,b,a+l*walk,a+t*walk,bx+l*walk,bx+t*walk,city?.12:-.036,city?cement:shoulder,city?M.concrete:M.sand);
     if(city)strip(j,b,a+l*.38,a+t*.38,bx+l*.38,bx+t*.38,.25,curb,M.concrete);
    }
    if(mountain){
     const at=pos(j,a+side*.54,-.17),bt=pos(b,bx+side*.54,-.17),
       ax=[at[0]+tangent[j][0]*side*5.1,Math.max(grade(at[2])-2.1,at[1]-26.0),at[2]+tangent[j][2]*side*5.10],
       bz=[bt[0]+tangent[b][0]*side*5.1,Math.max(grade(bt[2])-2.1,bt[1]-26.0),bt[2]+tangent[b][2]*side*5.10];
     if(side<0)g.q(at,bt,bz,ax,C('8e7d6a'),M.stone);else g.q(ax,bz,bt,at,C('908572'),M.stone);
     if(!joined){
      const aa=pos(j,a+side*.81,2.32),bb=pos(b,bx+side*.81,2.32),ap=pos(j,a+side*.81,1.61),bp=pos(b,bx+side*.81,1.61);
      if(side<0)g.q(ap,aa,bb,bp,post,M.metal);else g.q(bp,bb,aa,ap,post,M.metal);
      if(j%3===0)g.box(aa[0],aa[1]-1.18,aa[2],.49,2.35,.44,post,M.metal);
      if(j%7===0)g.box(bb[0],bb[1],bb[2],.48,.23,.49,yellow,M.light);
     }
    }
   }
   if(city&&!joined&&j%13===0){
    const p0=pos(j, (j%26===0?-1:1)*(w+3),.12);
    g.box(p0[0],p0[1]+4.9,p0[2],.31,9.8,.38,post,M.metal);
    g.box(p0[0],p0[1]+9.97,p0[2],.98,.26,.65,white,M.light);
   }
  }
  if(aerial)continue;
  if(r.entry&&!r.continuity){
   const side=r.entry.side<0?-1:1,x=track(r.entry.z-35)+side*(width(r.entry.z-35)+6.0);
   roadSign({x,z:r.entry.z-35,y:grade(r.entry.z-35)},r.label||'HOSPITAL','main');
  }
  if(r.hospitalId&&kind==='campus'){
   const end=p.length-1,o=pos(end,half+6,.08);
   roadSign({x:o[0],y:o[1],z:o[2]},r.label||'HOSPITAL','campus');
   const v=p[end],back=Math.max(0,end-2);
   for(let i=0;i<7;i++){const l=-half*.70+i*(half*.21);strip(back,end,l,l+.73,l,l+.73,.08,white,M.line);}
   const a=pos(end,-half,.08),b=pos(end,half,.08),c=pos(back,-half,.08),d=pos(back,half,.08);
   if(Math.hypot(a[0]-c[0],a[2]-c[2])>5){
    const gap=.56;const l=c.map((q,i)=>blend(q,a[i],gap)),u=d.map((q,i)=>blend(q,b[i],gap));
    const v0=c.map((q,i)=>blend(q,a[i],gap+.061)),v1=d.map((q,i)=>blend(q,b[i],gap+.061));
    g.q(l,v0,v1,u,C('f6f1db'),M.line);
   }
  }
  for(const sign of r.continuity?[]:r.signs||[])if(Number.isFinite(sign.x)&&Number.isFinite(sign.z))roadSign({x:sign.x,z:sign.z,y:sign.y??grade(sign.z)},sign.name||r.label,sign.kind||'branch',sign.yaw||0);
 }
 return g;
}
function oceanGeometry(){
 const geo=new Geo();
 const material=m=>m==='water'?M.paint:(M[m]??M.paint);
 window.HighwayOcean?.draw({
  box:(x,y,z,w,h,d,c,m)=>geo.box(x,y,z,w,h,d,C(c),material(m)),
  quad:(a,b,c,d,color,m)=>geo.q(a,b,c,d,C(color),material(m)),
  line:(a,b,w,color,m)=>{
   const v=norm(sub(b,a)),e=mul(norm(cross(v,Math.abs(v[1])>.9?[1,0,0]:[0,1,0])),w*.5),f=mul(norm(cross(v,e)),w*.5);
   const off=(p,u,v)=>p.map((n,i)=>n+e[i]*u+f[i]*v);
   const q=[[1,1],[-1,1],[-1,-1],[1,-1]];
   for(let j=0;j<4;j++){const r=q[j],s=q[(j+1)%4];geo.q(off(a,...r),off(b,...r),off(b,...s),off(a,...s),C(color),material(m));}
  },
 });
 return geo;
}
function skylineRelief(track){
 const g=new Geo();
 // Layered sandstone ridges are visual only, away from pavement, terminals and rescue objects.
 const belts=[
  [-4100,8300,1350,185,420], [7600,17700,1280,271,705],
  [15500,19100,1830,228,522], [47750,59200,1510,174,384]
 ];
 for(const [from,to,offset,minH,maxH] of belts){
  for(const side of [-1,1]){
   for(let z=from;z<=to;z+=540){
    const seed=z*.073+side*78, x=track(z)+side*(offset+salt(seed)*880);
    const y=grade(z)+(z>=8400&&z<=15400?(side>0?78:-165):-24);
    const h=minH+salt(seed+21)*(maxH-minH), w=152+salt(seed+17)*410,d=240+salt(seed+43)*270;
    mesa(g,x,y-22,z,w,h,d,seed+8);
    if((z-from)%1080===0)mesa(g,x+side*(330+salt(seed+67)*190),y-89,z+244,w+88,h*.92+82,d+119,seed+80);
   }
  }
 }
 return g;
}
function routeBeyond(track){
 const g=new Geo();
 const hw=window.HighwayContinuityData;
 for(const [first,last] of [[hw?.bounds.renderMinZ??-13410,coreFrom],[coreTo,hw?.bounds.renderMaxZ??38950]]){
  for(let z=first;z<last;z+=17){
   if(z>=34800&&z<34817)z=34800;
   if(z>=19700&&z<34800)continue;
   const r=Math.min(last,z+17,z<19700?19700:Infinity);
   const at=(s,x,h)=>[track(s)+x,grade(s)+h,s];
   const strip=(l,u,h,co,m)=>g.q(at(z,l,h),at(r,l,h),at(r,u,h),at(z,u,h),co,m);
   strip(-16.1,-12.6,-.11,C('5c5d5a'),M.asphalt);strip(12.6,16.1,-.11,C('5c5d5a'),M.asphalt);
   strip(-12.6,12.6,.038,road,M.asphalt);
   strip(-12.05,-11.63,.084,white,M.line);strip(11.63,12.05,.084,white,M.line);
   if(!hw||hw.highwayInfo(z).marking==='double'){stripePair();}
   else if(Math.floor(z/17)%3===0)strip(-.24,.24,.097,yellow,M.line);
   function stripePair(){strip(-.47,-.19,.092,yellow,M.line);strip(.19,.47,.092,yellow,M.line);}
  }
 }
 return g;
}
function scenicRoad(track){
 const g=new Geo(),hw=window.HighwayContinuityData, first=hw?.bounds.renderMinZ??-13410,last=hw?.bounds.renderMaxZ??38950;
 const at=(z,side,h)=>[track(z)+side,grade(z)+h,z];
 for(let z=first;z<last;z+=26){
  if(z>=19700&&z<34800)continue;if(z>=34800&&z<34826)z=34800;
  const r=Math.min(z+26,last,z<19700?19700:Infinity),w=width(z),wr=width(r),style=hw?.highwayInfo(z);
  const stripe=(a,b,c,d,y,color,mat)=>g.q(at(z,a,y),at(r,c,y),at(r,d,y),at(z,b,y),color,mat);
  const d=style?.shoulder==='paved'?3.15:1.65;
  for(const side of [-1,1]){
   const a=side*w,b=side*(w+d),c=side*wr,v=side*(wr+d);
   stripe(Math.min(a,b),Math.max(a,b),Math.min(c,v),Math.max(c,v),-.10,C('69605a'),M.asphalt);
  }
  stripe(-w,w,-wr,wr,.040,road,M.asphalt);
  stripe(-w+.58,-w+1.25,-wr+.58,-wr+1.25,.11,white,M.line);
  stripe(w-1.25,w-.58,wr-1.25,wr-.58,.11,white,M.line);
  if(style?.marking==='broken'){
   if(Math.floor((z-first)/26)%3===0)stripe(-.40,.40,-.40,.40,.11,yellow,M.line);
  }else{
   stripe(-.70,-.24,-.70,-.24,.11,yellow,M.line);
   stripe(.24,.70,.24,.70,.11,yellow,M.line);
  }
 }
 return g;
}
const tire=C('232124'),black=C('27292e'),metal=C('b7bec2'), rust=C('781b13'), red=C('af3325'), glass=C('2c4958');
function wheel(g,x,y,z,r){
 g.cyl(x,y,z,r,1.04,tire,M.rubber);const f=x+Math.sign(x)*.562;
 g.cyl(f,y,z,r*.59,.09,metal,M.metal);g.cyl(f+Math.sign(x)*.08,y,z,r*.29,.18,C('747a7b'),M.metal);
 for(let k=0;k<8;k++)g.cyl(f+Math.sign(x)*.14,y+r*.42*Math.cos(k*TAU/8),z+r*.42*Math.sin(k*TAU/8),.075,.1,black,M.metal,0,6);
}
function heavyRecoveryRig(){
 const g=new Geo(),cabDash=new Geo(),light=new Geo(),gear=new Geo(),amber=C('d68b29'),lightAmber=C('eead4d'),ivory=C('e4e5d7'),metal=C('626d70'),black=C('2c3638'),windows=C('385b6b');
 g.box(0,3.46,-.38,9.32,1.49,32.7,black,M.metal);
 g.box(0,2.93,15.46,10.72,1.32,1.34,metal,M.metal);
 g.box(0,5.19,12.5,9.74,3.24,6.63,amber,M.paint);
 g.box(0,6.96,12.4,8.95,.35,6.93,lightAmber,M.paint);
 g.box(0,5.19,15.95,6.21,2.41,.28,black,M.paint);
 for(let i=0;i<9;i++)g.box(0,4.26+i*.23,16.11,5.91,.083,.068,metal,M.metal);
 g.box(0,7.06,6.12,9.25,6.8,6.67,ivory,M.paint);
 g.box(0,11.6,6.18,9.65,.94,6.92,amber,M.paint);
 g.box(0,8.72,9.50,8.48,2.63,.23,windows,M.glass);g.box(0,8.72,9.65,.24,2.74,.19,black,M.metal);
 g.box(0,4.48,-8.22,10.19,1.69,16.9,metal,M.metal);
 g.box(0,5.83,-11.42,10.23,.92,9.29,amber,M.paint);
 g.box(0,6.91,-1.6,5.26,5.01,5.03,amber,M.paint);
 g.cyl(0,9.33,-4.2,4.36,.83,black,M.metal,1,12,4.21);
 // Slewing deck and visible heavy lifting A-frame.
 for(const side of [-1,1]){
  const x=side*2.16;
  const a=[x-.66,9.13,-1],b=[x+.66,9.13,-1],c=[x+.67,14.38,-9.65],d=[x-.67,14.38,-9.65];
  g.q(a,b,c,d,lightAmber,M.paint);g.q(d,c,b,a,amber,M.paint);
  g.q([a[0],a[1]-.9,a[2]],a,d,[d[0],d[1]-.9,d[2]],metal,M.metal);
  g.q(b,[b[0],b[1]-.9,b[2]],[c[0],c[1]-.9,c[2]],c,metal,M.metal);
  g.box(x,9.46,-2.39,2.3,1.75,3.55,amber,M.paint);
  g.box(x,14.10,-9.7,2.27,1.2,2.16,amber,M.paint);
  g.box(side*4.74,5.91,-7.03,.29,2.49,11.4,amber,M.paint);
  g.box(side*4.91,6.32,-7.03,.093,.51,11.5,ivory,M.paint);
  g.box(side*4.68,8.35,7.10,.27,2.27,4.24,windows,M.glass);
  g.box(side*4.93,6.53,7.21,.21,.31,.94,metal,M.metal);
  g.box(side*5.13,8.53,8.54,.81,.88,.61,black,M.paint);
  g.box(side*4.09,5.43,16.09,1.03,.68,.28,ivory,M.light);
  g.box(side*4.58,5.22,-16.25,.62,.58,.33,C('ed583a'),M.light);
  for(let j=0;j<5;j++)g.box(side*(1.07+j*.71),4.12,-16.48,.39,1.46,.21,j%2?black:lightAmber,M.light);
  light.box(side*3.03,12.18,7.85,2.04,.43,1.04,C('ffc35d'),M.light);
  light.box(side*4.83,6.49,-15.97,.37,.48,.32,C('ff833c'),M.light);
  for(const z of [10.8,2.55,-6.61,-13.03]){
   wheel(gear,side*4.17,1.79,z,1.8);
   gear.box(side*3.34,2.36,z,.53,.72,.48,metal,M.metal);
  }
  g.box(side*4.93,3.91,-10.69,1.02,.47,10.7,black,M.paint);
  g.box(side*4.66,3.85,10.18,1.02,.49,5.83,black,M.paint);
 }
 g.box(0,14.18,-10.55,5.55,1.25,2.91,metal,M.metal);
 g.box(0,12.75,-11.71,2.62,1.06,2.4,black,M.metal);
 g.cyl(0,9.85,-8.85,1.19,3.89,black,M.metal,0,12,1.19);
 g.box(0,5.77,-16.31,6.43,1.49,.29,black,M.paint);
 fuelText(g,0,5.77,-16.55,.235,'RECOVERY');
 g.box(0,11.79,7.79,7.46,.48,1.30,black,M.metal);
 g.box(0,12.01,7.83,7.23,.29,1.11,amber,M.paint);
 cabDash.box(0,6.93,9.06,8.88,1.1,1.79,black,M.paint);
 cabDash.box(0,6.89,8.01,7.26,.58,.35,metal,M.metal);
 cabDash.box(-1.46,7.35,7.5,2.3,.52,.24,windows,M.glass);
 cabDash.cyl(-2.1,7.15,7.14,.68,.25,black,M.rubber,2,16,.72);
 for(const side of [-1,1])cabDash.box(side*4.24,8.68,9.42,.32,4.08,.28,ivory,M.paint);
 return {g,cabDash,light,gear};
}
function recoveryRotor(span){
 const blade=new Geo(),rotorMetal=C('626869'),tip=C('f4be60'),dark=C('303b3c');
 blade.cyl(0,0,0,1.34,.82,rotorMetal,M.metal,1,14,1.15);
 for(let k=0;k<4;k++){
  const t=k*TAU/4, dir=[Math.sin(t),Math.cos(t)], cross=[Math.cos(t),-Math.sin(t)];
  const at=(len,w,y)=>[dir[0]*len+cross[0]*w,y,dir[1]*len+cross[1]*w];
  function panel(a,b,y,co){blade.q(at(a,-1.17,y),at(b,-1.12,y),at(b,1.02,y),at(a,.86,y),co,M.paint);blade.q(at(a,.86,y-.13),at(b,1.02,y-.13),at(b,-1.12,y-.13),at(a,-1.17,y-.13),co,M.paint);}
  panel(1.82,span-3.4,.293,dark);panel(span-3.4,span,.295,tip);
  blade.q(at(1.8,-1.17,.29),at(span,-1.12,.29),at(span,-1.12,.12),at(1.8,-1.17,.12),rotorMetal,M.metal);
 }
 return blade;
}
function rotorMast(size=1,down=false){
 const g=new Geo(),steel=C('849698'),frame=C('333e42'),amber=C('b9884c');
 g.cyl(0,.36,0,2*size,.66,amber,M.paint,1,14,1.74*size);
 if(down)g.box(0,1.053,0,2.28*size,1.06,1.2*size,frame,M.metal);
 else {
  g.cyl(0,1.84*size,0,.51*size,3.30*size,steel,M.metal,1,12,.53*size);
  g.cyl(0,2.97*size,0,.99*size,1.13*size,frame,M.metal,1,12,.74*size);
 }
 return g;
}
function recoveryPeople(){
 const g=new Geo(),rail=C('b8b5a1'),orange=C('db9048'),warm=C('b58c75'),dark=C('3e5360'),yellow=C('fad180');
 // Approved game abstraction: a bright rescue basket and an occupant with no graphic injury.
 g.box(0,.42,0,3.54,.28,6.37,orange,M.paint);
 for(const a of [-1,1]){
  g.box(a*1.71,.93,0,.16,1.05,6.41,rail,M.metal);
  g.box(0,.93,a*3.2,3.48,1.05,.16,rail,M.metal);
  for(let i=-2;i<=2;i++)g.box(a*1.79,1.51,i*1.18,.13,.74,.14,orange,M.paint);
 }
 g.box(-.68,1.02,.37,.58,.69,2.77,dark,M.paint);
 g.box(-.68,1.16,-.36,.79,.86,1.21,orange,M.paint);
 g.box(-.66,1.18,-1.25,.61,.61,.64,warm,M.paint);
 g.box(-.66,1.48,-1.26,.73,.23,.70,yellow,M.paint);
 g.box(.65,1.03,.46,.68,.53,2.64,C('746d62'),M.paint);
 g.box(.64,1.14,-.85,.63,.47,.66,warm,M.paint);
 g.box(.64,1.42,-.88,.73,.19,.70,yellow,M.paint);
 for(const side of [-1,1]){
  const p=[side*1.54,1.59,0],q=[0,3.51,0];
  for(const t of [-1,1])g.q([p[0],p[1],t*.12],[q[0],q[1],t*.12],[q[0]+.10,q[1],t*.12],[p[0]+.10,p[1],t*.12],rail,M.metal);
 }
 g.cyl(0,3.64,0,.32,.29,orange,M.metal,1,10,.24);
 return g;
}
function recoveryLoadTruck(){
 const g=new Geo(),sm=C('5a6f70'),cream=C('bbb9ad'),dark=C('3a4549'),debris=C('846c59'),yellow=C('d69e51');
 // Larger stranded truck with a bent front plate and mismatched service panels.
 g.box(0,2.05,-.33,7.62,1.19,18.8,dark,M.metal);
 g.box(-.13,4.46,-3.1,7.89,4.12,11.4,sm,M.paint);
 g.box(.35,6.94,4.29,7.83,6.29,7.81,cream,M.paint);
 g.box(.28,7.74,8.25,6.31,2.48,.20,C('4c6b76'),M.glass);
 g.box(-.41,3.58,8.81,6.85,.70,.37,debris,M.metal);
 g.box(-2.75,5.22,8.55,1.22,.63,.20,yellow,M.light);
 g.box(-.14,6.84,-3.2,7.82,.39,11.15,cream,M.metal);
 g.box(.14,3.6,-8.83,6.52,.32,.32,cream,M.paint);
 for(let k=0;k<5;k++)g.box(-3.56+k*1.76,5.04,-8.97,.13,3.61,.23,yellow,M.metal);
 for(const side of [-1,1]){
   for(const z of [-6.1,4.4])wheel(g,side*3.41,1.55,z,1.57);
   g.box(side*3.89,5.27,-3.3,.28,.43,10.9,yellow,M.paint);
 }
 g.cyl(0,10.5,.52,.57,.34,yellow,M.metal,1,12,.52);
 return g;
}
function damagedRescueTruck(){
 const g=recoveryLoadTruck();
 // Fold chassis and cab nose asymmetrically, tilt the impact-side wheels.
 for(let i=0;i<g.a.length;i+=10){
  const [x,y,z,nx,ny,nz]=g.a.slice(i,i+6), nose=Math.min(1,Math.max(0,(z-1)/8)), crush=nose*(.53+.47*Math.max(0,x)/4.3);
  g.a[i]=x-crush*(1.3+(y-5)*.19)+Math.sin(z*.7)*.19;
  g.a[i+1]=y-crush*(1.17+(Math.max(0,x)*.20));
  g.a[i+2]=z-crush*(2.18+.49*Math.sin(x*1.3+y*.2));
  if(g.a[i+3]===nx&&Math.abs(nz)>.7&&z>7){g.a[i+3]=.14;g.a[i+4]=ny+.12;}
  if(g.a[i+9]===M.glass){g.a[i+6]*=.38;g.a[i+7]*=.42;g.a[i+8]*=.43;}
 }
 const metal=C('211e1b'),char=C('342924'),glass=C('b6c2bb');
 g.box(-.7,3.25,7.84,4.9,.57,.45,metal,M.metal);
 g.q([-1.2,5.49,3.22],[2.99,4.9,3.41],[2.48,4.15,7.45],[-2.10,4.49,8.08],char,M.metal);
 g.tri([-.93,7.03,7.57],[-2.7,7.65,7.91],[-2.21,6.11,7.95],metal,M.metal);
 g.tri([-2.82,7.62,7.92],[-2.16,6.19,7.964],[-3.08,6.39,8.05],glass,M.glass);
 g.tri([-2.15,6.14,7.969],[-1.10,7.24,7.67],[-1.79,6.04,7.89],glass,M.glass);
 g.tri([2.96,4.23,3.11],[3.98,3.48,3.64],[3.22,2.46,1.85],C('534139'),M.metal);
 return g;
}
function wreckFlare(phase){
 const g=new Geo(),heat=[C('ff662a'),C('ff8925'),C('fff1a0')];
 for(let i=0;i<5;i++){
  const x=(salt(i+82)-.5)*4.4,z=(salt(i+123)-.5)*4.4,r=.56+salt(i+phase*17)*.67,h=2.6+salt(i*11+phase*13)*4.4;
  g.cyl(x,.54*h,z,r,h,heat[i%2],M.light,1,5,.035);
  g.cyl(x-.10,h*.29,z,r*.59,h*.61,heat[2],M.light,1,5,.025);
 }
 return g;
}
function wreckSmoke(size,seed){
 const g=new Geo(),tone=mix(C('3f362f'),C('625750'),seed*.17);
 for(let i=0;i<4;i++)g.cyl((salt(i+seed*31)-.5)*size,size*(i*.087),(salt(i+30+seed*17)-.5)*size,
  size*(.61+salt(i+17)*.24),size*(.63+salt(i+33)*.30),tone,M.smoke,1,7,size*.39);
 return g;
}
function posedRescuePoint(p,r,b,origin=true){
 const pa=Math.cos(b),pb=Math.sin(b),ra=Math.cos(r),rb=Math.sin(r);
 const [x,base,z]=p,y=base-(origin?4.6:0), h=y*pa-z*pb;
 return [x*ra-h*rb,x*rb+h*ra+(origin?4.6:0),y*pb+z*pa];
}
function railwayTrack(){
 const g=new Geo(),steel=C('84908d'),rust=C('695447');
 for(let i=-13;i<=13;i++){
  const z=i*8;
  const bend=4*Math.sin(i*.24), rise=-.32-Math.abs(i)*.056;
  g.box(bend,rise,z,14.8,1.25,8.05,C(i%2?'6b6559':'777063'),M.stone);
  for(let j=0;j<3;j++)g.box(bend,.34+rise,z+(j-1)*2.54,10.15,.46,.71,C(j%2?'5d4938':'514031'),M.stone);
  for(const side of [-1,1]){
   const a=[bend+side*2.52,.97+rise,z-4],b=[4*Math.sin((i+1)*.24)+side*2.52,.97+rise-.04,z+4];
   if(i===0 && side===-1){b[0]+=1.9;b[1]+=.82;}
   const face=(x,y)=>[x[0]+y[0],x[1]+y[1],x[2]];
   g.q(face(a,[-.18,0]),face(b,[-.18,0]),face(b,[.18,0]),face(a,[.18,0]),steel,M.metal);
   g.q(face(a,[.18,0]),face(b,[.18,0]),face(b,[.18,-.38]),face(a,[.18,-.38]),rust,M.metal);
  }
 }
 return g;
}
function railRescueCar(engine){
 const g=new Geo(),body=C(engine?'9e542c':'a15c43'),red=C(engine?'bd732e':'b87753'),char=C('3b3e3c'),steel=C('6c7470'),warm=C('e1b965'),glass=C('354d53');
 const n=engine?26:30;
 g.box(0,3.4,0,9.7,1.58,n,steel,M.metal);
 g.box(0,2.52,0,7.5,1.3,n-3,char,M.metal);
 for(const side of [-1,1])for(const bogie of [-1,1])for(const axle of [-1,1]){
  const z=bogie*(n*.308)+axle*2.76;
  g.cyl(side*3.11,1.64,z,1.53,.53,char,M.metal,0,12,1.53);
  g.cyl(side*3.37,1.64,z,.85,.14,steel,M.metal,0,10,.79);
 }
 g.box(0,8.12,engine?-1.8:0,8.81,8.0,engine?n-5:n-1,body,M.paint);
 g.box(0,12.52,engine?-1.8:0,9.28,.65,engine?n-4:n-.45,red,M.metal);
 for(const side of [-1,1]){
  g.box(side*4.48,5.34,0,.17,.40,n-1,warm,M.paint);
  for(let i=-4;i<=4;i++)g.box(side*4.49,8.63,i*2.6,.22,6.07,.23,red,M.metal);
  if(engine)g.box(side*4.42,9.44,7.4,.23,2.26,3.15,glass,M.glass);
  else{
   g.box(side*4.62,8.28,0,.22,6.58,7.5,char,M.metal);
   for(let i=0;i<8;i++)g.box(side*4.78,5.74+i*.68,0,.19,.23,6.93,red,M.metal);
  }
 }
 for(const d of [-1,1]){
  g.box(0,2.91,d*(n*.51),2.35,.85,1.94,char,M.metal);
  g.box(0,4.13,d*(n*.489),9.22,.4,.31,warm,M.metal);
  if(engine&&d===1){
   g.box(0,6.5,n*.444,7.11,5.7,2.3,red,M.paint);
   g.box(0,8.73,n*.49,4.54,1.73,.26,glass,M.glass);
   for(const x of [-2.0,2.0])g.box(x,5.57,n*.49,.81,.59,.24,C('fff3bf'),M.light);
  }
 }
 g.cyl(0,12.92,0,.69,.40,steel,M.metal,1,10,.46);
 return g;
}
function recoveryCargo(){
 const g=new Geo(),gold=C('bd8346'),steel=C('647b84');
 g.box(0,1.39,0,5.46,2.71,6.04,gold,M.paint);
 for(const x of [-2.15,2.15])g.box(x,2.8,0,.32,.17,6.37,steel,M.metal);
 g.cyl(0,3.51,0,.28,1.2,steel,M.metal,1,12,.28);
 return g;
}
function winchCable(a,b){
 const g=new Geo(),v=norm(sub(b,a)),h=norm(cross(v,Math.abs(v[1])>.88?[1,0,0]:[0,1,0])),r=norm(cross(v,h));
 const steel=C('d1d4c2'),rope=C('a9a08b');
 for(let i=0;i<6;i++){
  const t=i*TAU/6,u=(i+1)*TAU/6;
  const p=(q,t)=>q.map((d,j)=>d+.20*(h[j]*Math.cos(t)+r[j]*Math.sin(t)));
  g.q(p(a,u),p(a,t),p(b,t),p(b,u),i%2?steel:rope,M.metal);
 }
 return g;
}
function equipmentCrate(kind){
 const g=new Geo(),white=C('e8ebd4'),metal=C('71818a'),black=C('345061'),
   paint=kind==='crane'?C('d49947'):kind==='crawler'?C('bc7d3c'):C('587f82');
 const w=kind==='crane'?4.35:3.97,d=kind==='crawler'?5.12:4.24;
 g.box(0,.23,0,w+.49,.46,d+.67,metal,M.metal);
 g.box(0,1.32,0,w,2.02,d,paint,M.paint);
 g.box(0,2.48,0,w+.11,.32,d+.18,metal,M.metal);
 for(const s of [-1,1]){
  g.box(s*(w*.37),1.30,0,.28,2.38,d+.08,black,M.paint);
  g.box(s*(w*.37),2.68,0,.27,.11,d+.14,black,M.paint);
  g.box(s*(w*.42),.21,d*.54,.72,.22,.18,white,M.light);
  g.box(s*(w*.42),.21,-d*.54,.72,.22,.18,white,M.light);
 }
 const label=kind==='crane'?'CRANE':kind==='crawler'?'CRAWLER':'SLING';
 fuelText(g,0,1.62,-d*.50-.072,.142,label);
 return g;
}
function trackedGear(g,x,z,width,length){
 const shell=C('394446'),tread=C('252b2f'),steel=C('70776e');
 g.box(x,.795,z,width,1.59,length,tread,M.rubber);
 for(const dir of [-1,1]){
  for(let i=-3;i<=3;i++)g.cyl(x+dir*width*.51,.74,z+i*length/8.2,.43,.12,steel,M.metal,0,10,.43);
 }
 for(let j=-5;j<=5;j++){
  g.box(x,1.63,z+j*length*.087,width+.22,.127,.19,shell,M.metal);
  g.box(x,.05,z+j*length*.087,width+.22,.100,.16,shell,M.metal);
 }
}
function rescueCrawler(folded=false){
 const g=new Geo(),amber=C('d68e34'),cap=C('f0b95c'),metal=C('606c70'),glass=C('365160'),black=C('394647');
 for(const d of [-1,1])trackedGear(g,d*3.49,0,1.73,11.8);
 g.box(0,1.9,-.09,7.07,1.22,10.33,metal,M.metal);
 g.box(0,3.03,-1.79,6.5,1.63,6.91,amber,M.paint);
 g.box(1.49,4.42,-.95,3.47,2.35,3.89,cap,M.paint);
 g.box(1.43,4.47,.93,2.86,1.61,.15,glass,M.glass);
 g.box(3.28,4.46,-1.03,.09,1.61,3.24,glass,M.glass);
 g.box(1.43,5.64,-.98,3.61,.28,4.13,metal,M.metal);
 g.box(-2.10,4.32,-1.97,.61,3.25,.61,metal,M.metal);
 const ba=folded?3.55:2.30,end=folded?7.5:8.3;
 for(const d of [-1,1]){
  g.box(d*3.32,ba,4.30,.49,.49,5.9,metal,M.metal);
  g.box(d*3.92,2.39,4.88,.65,.41,.73,C('fff0c7'),M.light);
 }
 g.box(0,ba-.66,end-.03,8.08,1.82,.72,black,M.metal);
 g.box(0,ba+.30,end+.12,8.08,.22,.27,cap,M.paint);
 for(let i=-4;i<=4;i++)g.box(i*.82,ba-1.58,end+.32,.67,.30,.71,metal,M.metal);
 return g;
}
function fieldCrane(boomOnly=false){
 const g=new Geo(),steel=C('68747b'),dark=C('333c44'),amber=C('d99b43'),hazard=C('edb553'),white=C('e5eee3'),glass=C('3b5f6f');
 const link=(a,b,width,co)=>{
  const right=norm(cross(sub(b,a),[1,0,0])),u=right.map(v=>v*width),front=[width,0,0];
  const p=(o,ax,by)=>o.map((v,j)=>v+front[j]*ax+u[j]*by);
  g.q(p(a,1,-1),p(b,1,-1),p(b,1,1),p(a,1,1),co,M.metal);
  g.q(p(a,-1,1),p(b,-1,1),p(b,-1,-1),p(a,-1,-1),co,M.metal);
  g.q(p(a,1,1),p(b,1,1),p(b,-1,1),p(a,-1,1),co,M.metal);
  g.q(p(a,-1,-1),p(b,-1,-1),p(b,1,-1),p(a,1,-1),co,M.metal);
 };
 if(!boomOnly){
 for(const d of [-1,1])trackedGear(g,d*4.01,-1.5,1.64,13.3);
 g.box(0,2.04,-1.48,8.11,1.21,13.0,dark,M.paint);
 g.cyl(0,3.02,.29,3.59,.68,steel,M.metal,1,14,3.57);
 g.box(0,4.36,0,7.86,2.49,8.92,amber,M.paint);
 g.box(2.30,5.79,.78,3.69,3.49,4.79,white,M.paint);
 g.box(2.28,6.26,3.23,3.27,2.04,.22,glass,M.glass);
 g.box(4.16,6.25,.79,.19,2.04,4.02,glass,M.glass);
 g.box(0,4.08,-5.03,7.86,2.69,3.03,amber,M.paint);
 for(let i=-3;i<=3;i++)g.box(i*1.0,4.25,-6.63,.60,1.61,.27,i%2?dark:hazard,M.paint);
 for(const d of [-1,1]){
  for(const z of [-4.92,3.23]){
   g.box(d*5.8,2.35,z,5.7,.42,.74,amber,M.paint);
   g.box(d*8.43,1.63,z,.48,2.7,.52,steel,M.metal);
   g.box(d*8.44,.32,z,1.63,.46,1.47,dark,M.metal);
  }
 }
 }
 if(boomOnly)g.cyl(0,4.9,-2,2.7,1.2,steel,M.metal,1,12,2.1);
 const foot=[-1.32,6.0,-3.35],joint=[-1.32,19.1,8.6],end=[-1.32,29.2,16.8];
 link(foot,joint,.79,amber);link(joint,end,.57,hazard);
 link([.96,4.86,-.48],[-.60,13.04,4.98],.29,steel);
 g.cyl(end[0],end[1],end[2],.95,.77,dark,M.metal,0,14,.95);
 link([-1.32,29.2,17.07],[-1.32,24.03,17.07],.14,steel);
 g.box(-1.32,23.44,17.07,.67,.89,.76,amber,M.metal);
 g.cyl(-1.32,23.0,17.08,.44,.38,dark,M.metal,0,10,.46);
 g.box(2.31,7.72,.86,.78,.22,.60,C('ffd090'),M.light);
 return g;
}
function reducedMesh(mesh,scale){
 const g=new Geo();g.a=mesh.a.map((v,i)=>i%10<3?v*scale:v);return g;
}
function recoveryTrafficScene(){
 const g=new Geo(),haze=C('a1b1a7'),amber=C('c27d35'),white=C('dfdfcf');
 // Tool trailer/response truck and portable crash-site rail.
 for(const d of [-1,1]){
   wheel(g,d*3.02,1.32,-5.86,1.31);wheel(g,d*3.02,1.32,4.14,1.31);
   g.box(d*3.04,4.74,4.68,.17,1.83,4.16,C('385165'),M.glass);
 }
 g.box(0,2.45,-.25,7.12,1.17,17.91,haze,M.metal);
 g.box(0,4.52,-3.67,7.22,3.74,9.74,amber,M.paint);
 g.box(0,4.7,5.03,6.4,4.26,6.71,white,M.paint);
 g.box(0,5.23,8.45,5.62,1.89,.24,C('3d5b68'),M.glass);
 g.box(0,5.12,-8.62,6.41,.59,.27,C('d1c6a9'),M.paint);
 g.box(0,6.69,5.05,4.61,.43,1.29,C('ffb855'),M.light);
 return g;
}
function ledgeGround(){
 const g=new Geo(),n=13;
 const p=(i,f,y)=>{const a=i/n*TAU,r=.78+.27*salt(614+i%n*13);return [Math.cos(a)*33*r*f,y,Math.sin(a)*26*r*f];};
 for(let i=0;i<n;i++){
  const co=mix(C('80644b'),C('bc9a72'),salt(i+399)*.68);
  g.tri([0,.015,0],p(i+1,1,.027),p(i,1,.027),co,M.sand);
  g.q(p(i,1,.027),p(i+1,1,.027),p(i+1,1.16,-1.54),p(i,1.16,-1.54),co,M.stone);
 }
 for(let i=0;i<34;i++){
  const x=(salt(i+214)-.5)*59,z=(salt(i+551)-.5)*44,r=.11+salt(i+311)*.86;
  if(Math.hypot(x/28,z/22)<1)g.cyl(x,.08+r*.13,z,r,r*.28,C(i%2?'b39473':'715942'),M.stone,1,5,r*.64);
 }
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const x=side*(27+salt(82+i*7)*4),z=(i-1.5)*10.6;
  mesa(g,x,-1,z,1.9+salt(i+78)*2.8,1.02+salt(i+58)*3.9,2.09+salt(i+28)*3.46,190+i+side*9);
 }
 return g;
}
function liftRock(){
 const g=new Geo();
 mesa(g,0,0,0,4.8,5.4,5.3,712);mesa(g,2.6,-.1,1.7,2.0,2.05,2.88,717);
 return g;
}
function stagingPad(){
 const g=new Geo(),yellow=C('fbc374'),metal=C('8c9897'),stone=C('827765'),charcoal=C('555e63'),red=C('a85d3f');
 g.box(0,-1.13,0,65.22,2.49,91.8,stone,M.stone);
 g.box(0,.14,0,63.54,.27,88.12,charcoal,M.asphalt);
 for(const side of [-1,1]){
  g.box(side*23.1,.30,0,.72,.10,69.2,yellow,M.line);
  g.box(side*23.1,.28,-16.8,.84,.10,3.11,yellow,M.line);
  for(const z of [-39.2,38.4]){
   g.box(side*28.05,1.68,z,.96,3.16,.90,metal,M.metal);
   g.box(side*28.05,3.42,z,1.18,.42,1.13,yellow,M.light);
  }
 }
 g.box(21.3,4.75,-36.4,10.83,3.56,1.18,red,M.paint);
 fuelText(g,21.3,4.75,-37.13,.31,'STAGING');
 g.box(18.42,1.93,-36.4,.36,4.03,.43,metal,M.metal);g.box(24.66,1.93,-36.4,.36,4.03,.43,metal,M.metal);
 for(let i=0;i<10;i++){
  const s=(i+.5)/10,x=15+(i%2)*3.0,z=-28+s*57;
  g.cyl(x,.99,z,.68,1.36,i%3?C('c77a38'):C('edb750'),M.paint,1,9,.17);
  g.cyl(x,1.22,z,.42,.29,C('eee3c7'),M.light,1,9,.29);
 }
 return g;
}
function recoverySiteMeshes(){
 const pad=new Geo(),safe=new Geo(),warm=C('ffbc56'),teal=C('89ffda'),soil=C('666d70');
 for(const [g,co] of [[pad,warm],[safe,teal]]){
  g.ellipse(0,.24,0,27,30,soil,M.asphalt);
  for(let i=0;i<32;i++){
   const a=i*TAU/32,b=(i+1)*TAU/32;
   if(i%4===3)continue;
   const at=(r,t)=>[r*Math.cos(t),.35,r*Math.sin(t)];
   g.q(at(19,a),at(19,b),at(20.6,b),at(20.6,a),co,M.line);
  }
  for(const j of [-1,1])for(const k of [-1,1]){
   g.box(j*24,1.27,k*24,2.55,2.55,2.48,C('586367'),M.paint);
   g.box(j*24,2.75,k*24,2.67,.48,2.40,co,M.light);
  }
 }
 for(const j of [-1,1]){
  safe.box(j*4,.34,0,1.48,.11,13.4,teal,M.line);
  pad.box(0,.365,j*3.67,12.1,.09,1.62,warm,M.line);
 }
 safe.box(0,.352,0,8.9,.095,1.52,teal,M.line);
 return {pad,safe};
}
function downThrust(amount){
 const g=new Geo(),h=1.5+amount*11.3,y=2.43,orange=C('ff7b31'),blue=C('90ecff'),white=C('fff0b0');
 for(const side of [-1,1])for(const z of [-5.75,5.06]){
  const x=2.31*side;
  g.cyl(x,y-.38,z,.58,.4,C('53656d'),M.metal,1,12,.64);
  g.cyl(x,y-h*.50-.31,z,.08,h,orange,M.light,1,12,.61);
  g.cyl(x,y-h*.28-.36,z,.064,h*.55,white,M.light,1,10,.47);
  g.cyl(x,y-h*.14-.26,z,.09,h*.25,blue,M.light,1,10,.39);
 }
 return g;
}
function touchdownDust(scale){
 const g=new Geo();
 for(let i=0;i<5;i++){
  const t=i*TAU/5.0,x=Math.cos(t)*scale*.62,z=Math.sin(t)*scale*.77,a=scale*(.31+salt(i*117)*.43);
  g.cyl(x,a*.35,z,a,.36+a*.45,C('b5a087'),M.dust,1,8,a*.71);
 }
 return g;
}
function ambulanceRig(){
 const g=new Geo(),lr=new Geo(),lb=new Geo(),jet=new Geo(),dash=new Geo();
 const ivory=C('e9eae2'),trim=C('bec9c6'),maroon=C('aa3128'),orange=C('e66b42'),blue=C('246683'),glass=C('2f5664'),bumper=C('3c4749');
 g.box(0,2.36,-.44,7.52,1.01,25,bumper,M.metal);
 g.box(0,5.51,-5.02,8.48,6.88,14.92,ivory,M.paint);
 g.box(0,9.06,-5.15,8.41,.34,14.35,trim,M.metal);
 g.box(0,5.74,4.92,7.62,5.55,6.71,ivory,M.paint);
 g.box(0,4.13,9.7,7.58,2.31,4.31,ivory,M.paint);
 g.box(0,5.38,9.42,7.45,.30,4.72,trim,M.metal);
 g.box(0,2.39,12,7.77,.65,.54,bumper,M.metal);
 g.box(0,4.18,11.91,4.06,1.51,.25,bumper,M.paint);
 for(let i=0;i<6;i++)g.box(0,3.62+i*.19,12.073,3.79,.066,.065,trim,M.metal);
 g.box(0,6.47,8.34,6.87,2.27,.24,glass,M.glass);
 g.box(0,6.49,8.48,.17,2.23,.07,ivory,M.paint);
 g.box(0,7.93,5.78,7.51,.28,5.2,ivory,M.paint);
 g.box(0,2.51,-12.68,8.29,.57,.45,bumper,M.metal);
 g.box(0,7.45,-12.48,8.18,1.28,.15,maroon,M.paint);
 fuelText(g,0,7.48,-12.59,.198,'EMS');
 g.box(0,5.62,-12.58,.18,4.19,.091,trim,M.metal);
 g.box(0,8.22,2.02,6.87,.42,1.3,bumper,M.paint);
 g.box(0,8.96,1.1,5.06,.29,1.97,trim,M.metal);
 for(const side of [-1,1]){
  g.box(7.59/2*side,6.35,5.17,.13,2.17,4.19,glass,M.glass);
  g.box(side*3.99,6.52,7.01,.47,.76,.62,bumper,M.paint);
  g.box(side*4.27,5.68,-4.96,.15,.76,14.71,maroon,M.paint);
  g.box(side*4.31,5.14,-4.97,.09,.19,14.68,orange,M.paint);
  g.box(side*4.31,7.36,-1.66,.08,1.48,4.7,glass,M.glass);
  g.box(side*4.30,7.29,-8.35,.07,1.69,1.72,blue,M.paint);
  g.box(side*4.37,7.28,-8.35,.065,1.13,.28,ivory,M.light);
  g.box(side*4.37,7.28,-8.35,.065,.28,1.13,ivory,M.light);
  g.box(side*2.03,6.15,-12.61,2.62,1.15,.18,glass,M.glass);
  g.box(side*3.69,4.18,-12.66,.54,1.22,.21,maroon,M.light);
  g.box(side*2.75,4.47,12.06,1.21,.91,.30,C('fff1c4'),M.light);
  g.box(side*2.52,2.52,12.31,.82,.29,.10,C('ecc596'),M.light);
  g.cyl(side*3.23,2.32,-8.81,.68,3.02,blue,M.metal,2,16,.77);
  jet.cyl(side*3.23,2.26,-11.96,.11,5.6,C('ff9c4a'),M.light,2,12,.64);
  jet.cyl(side*3.23,2.27,-11.10,.06,4.0,C('fff1b9'),M.light,2,12,.46);
  const lamp=(side===1?lr:lb),color=side===1?C('ff5439'):C('459eff');
  lamp.box(side*1.32,9.27,1.11,2.53,.37,1.39,color,M.light);
  lamp.box(side*3.30,8.63,-12.45,1.08,.51,.23,color,M.light);
  lamp.box(side*2.96,3.44,12.12,.57,.44,.21,color,M.light);
  g.box(side*1.37,9.215,1.1,2.53,.22,1.35,side===1?maroon:blue,M.glass);
 }
 dash.box(0,4.91,7.52,7.46,.89,1.81,bumper,M.paint);
 dash.box(0,4.94,6.64,6.85,.54,.21,trim,M.metal);
 dash.box(0,5.23,6.45,3.1,.45,.22,blue,M.glass);
 dash.box(-1.9,5.18,6.20,.68,.61,.51,bumper,M.paint);
 dash.cyl(-1.9,5.63,5.95,.66,.14,bumper,M.rubber,2,16);
 dash.box(3.59,6.4,8.23,.21,3.1,.27,trim,M.metal);
 dash.box(-3.59,6.4,8.23,.21,3.1,.27,trim,M.metal);
 return {g,lr,lb,jet,dash};
}
function ambulanceWheels(side){
 const g=new Geo(),x=3.32*side;
 for(const z of [8.6,-8.3]){
   wheel(g,x,1.36,z,1.36);
   g.box(side*2.71,1.96,z,.47,1.09,.44,C('5c6870'),M.metal);
   g.box(side*2.83,1.46,z,1.08,.23,.27,C('77828a'),M.metal);
 }
 return g;
}
function landingGear(side,trailer){
 const g=new Geo(),co=C('70787a'),size=trailer?1.57:1.64,jobs=trailer?[-12.9,-17]:[23,11,6.9];
 for(const z of jobs){
  const x=side*(trailer?3.47:3.43),y=size;
  wheel(g,x,y,z,size);
  g.box(side*2.43,y+.75,z,.51,1.57,.46,co,M.metal);
  g.box(side*2.52,y+.27,z,1.42,.30,.32,C('444b4b'),M.metal);
  g.box(side*2.43,y+1.32,z,.38,.57,.36,C('bbc3bd'),M.metal);
 }
 return g;
}
function rig(soft){
 const g=new Geo(),t=new Geo(),s=new Geo(),l=new Geo();
 g.box(0,2.7,8,7.5,1.15,32,black);g.box(0,2.5,27,8.6,1.06,.74,metal,M.metal);
 g.box(0,5,23.2,7.72,3,7.3,red,M.paint);g.box(0,6.65,23,6.8,.56,7.6,red,M.paint);
 g.box(0,5.45,26.9,5.55,3.64,.38,metal,M.metal);g.box(0,5.44,27.13,4.97,3.13,.11,black);
 for(let i=0;i<13;i++)g.box(0,4.12+i*.218,27.21,4.93,.075,.09,metal,M.metal);
 for(const d of [-1,1]){
   g.box(d*3.57,4.76,27.09,1.44,1.06,.43,metal,M.metal);g.box(d*3.57,4.78,27.34,1.04,.69,.07,C('ffe2a5'),M.light);
   g.box(d*3.38,5.95,23.6,1.7,.63,6.65,rust,M.paint);
   g.box(d*3.7,3.7,17.3,1.7,.42,5.4,metal,M.metal);
   g.cyl(d*3.72,3.72,13.2,1.12,4.2,metal,M.metal,2,20);
   g.cyl(d*4.13,7.58,15.7,.28,7.43,metal,M.metal,1,12);
   g.cyl(d*4.13,11.29,15.7,.31,.17,black,M.metal,1,12);
   g.box(d*4.52,8.2,21.2,1.1,.17,.18,metal,M.metal);
   g.box(d*5.05,8.59,21.2,.88,1.1,.21,metal,M.metal);
   g.box(d*5.05,8.59,21.06,.77,.93,.065,glass,M.glass);
   g.box(d*3.8,8.18,19.3,.15,1.75,2.9,glass,M.glass);g.box(d*3.92,5.69,18.2,.09,.16,.72,metal,M.metal);

 }
 g.box(0,7.22,17.6,7.5,6.75,7.15,red,M.paint);
 // Side windows and windshield have recessed frames.
 for(const d of [-1,1])g.box(d*3.82,8.54,19,.13,1.77,3.15,glass,M.glass);
 g.box(0,8.7,21.233,6.84,2.47,.18,black);g.box(0,8.69,21.35,6.41,2.1,.12,glass,M.glass);
 g.box(0,8.69,21.44,.16,2.21,.08,black);
 for(const d of [-1,1]){
  g.box(d*1.54,7.78,21.445,2.48,.08,.085,C('21262a'),M.metal);
  g.box(d*3.88,6.75,18.90,.068,.047,3.2,C('69232a'),M.paint);
  g.box(d*3.91,7.69,18.81,.09,.09,1.43,C('7e8788'),M.metal);
  for(let k=0;k<6;k++)g.box(d*(1.48+k*.30),6.97,24.30,.145,.055,2.34,C('64242b'),M.metal);
 }
 g.box(0,6.36,27.11,1.22,.49,.10,C('a3aaab'),M.metal);
 g.box(0,6.35,27.18,.72,.18,.045,C('6b2529'),M.paint);
 g.box(0,10.72,17.5,7.78,.45,7.6,red,M.paint);
 for(let k=-2;k<=2;k++)g.box(k*1.6,10.92,21,.36,.19,.4,C('ffa445'),M.light);
 g.box(0,8.65,12.45,7.65,6.22,3.5,rust,M.paint);
 // Sculpted roof fairing, rolled hood shoulders and polished wheel arches.
 const fleet=C('112b45'),flash=C('23deed'),chrome=C('c6d3d8');
 const profile=[[10.75,3.83,10.7,21.4],[11.35,3.73,10.7,19.9],[11.96,3.46,10.8,17.5],[12.19,3.25,10.9,15.4]];
 for(let i=1;i<profile.length;i++){
  const [a,b,c,d]=profile[i-1],[h,w,l,r]=profile[i];
  g.q([-b,a,d],[b,a,d],[w,h,r],[-w,h,r],red,M.paint);
  g.q([-b,a,c],[-w,h,l],[w,h,l],[b,a,c],rust,M.paint);
  for(const e of [-1,1]){
   const p=[[e*b,a,c],[e*w,h,l],[e*w,h,r],[e*b,a,d]];
   g.q(...(e===1?p:p.reverse()),red,M.paint)
  }
 }
 g.box(0,12.18,13.1,6.5,.07,4.5,red,M.paint);
 for(const side of [-1,1]){
  for(let k=0;k<12;k++){
   const pt=(r,n,x)=>[side*x,2.06+r*Math.sin(n*Math.PI/12),23.6+r*Math.cos(n*Math.PI/12)];
   const a=[pt(2.54,k,4.43),pt(2.54,k+1,4.43),pt(2.54,k+1,2.97),pt(2.54,k,2.97)];
   const b=[pt(2.54,k,4.45),pt(2.54,k+1,4.45),pt(2.34,k+1,4.45),pt(2.34,k,4.45)];
   g.q(...(side>0?a.reverse():a),red,M.paint);
   g.q(...(side>0?b.reverse():b),chrome,M.metal)
  }
  for(const z of [12,14.4])g.cyl(3.72*side,3.72,z,1.145,.16,black,M.rubber,2,16);
  g.box(side*3.85,8.39,12.56,.12,1.98,2.36,black);
  g.box(side*3.92,8.39,12.56,.06,1.77,2.09,glass,M.glass);
  g.box(side*3.91,6.52,15.95,.08,.21,10.09,chrome,M.metal);
  for(let n=0;n<3;n++)g.box(side*4.18,3.32+n*.75,18.3,1.19,.12,2.8,chrome,M.metal);
  g.box(side*3.88,7.34,20.89,.09,.86,.11,chrome,M.metal);
  g.box(side*3.88,5.65,23,.11,.22,5.9,chrome,M.metal)
 }
 // Ribbed trailer with door gear, safety tape, and under-run bar.
 t.box(0,7.65,-3.85,8.5,8.6,34.4,fleet,M.paint);
 t.box(0,12.03,-3.85,8.71,.27,34.65,C('d4cfbb'),M.metal);
 t.box(0,3.27,-3.85,8.76,.49,34.6,metal,M.metal);
 for(const d of [-1,1]){
  t.box(d*4.28,8.45,-3.85,.05,.42,34.35,C('8c3729'),M.paint);
  for(let j=0;j<18;j++){let z=-20.15+j*1.87;t.box(d*4.29,7.7,z,.12,8.01,.065,C('cdccc0'),M.metal);t.box(d*4.43,3.35,z,.06,.18,1.27,j%2?white:C('bb342e'),M.light);}
  t.box(d*3.37,3.39,-15.04,1.32,.40,7.07,C('676a6a'),M.metal);
  t.box(d*1.96,7.6,-21.13,4.0,8.22,.16,C('9b9e9e'),M.metal);
  for(let j=0;j<5;j++)t.box(d*(.49+.77*j),3.76,-21.38,.75,.19,.075,j%2?white:C('b62118'),M.light);
  t.box(d*1.98,9.93,-21.24,3.8,.93,.04,C('87312a'),M.paint);
  t.box(d*1.98,9.24,-21.24,3.8,.16,.04,C('dc9b46'),M.light);
  t.box(d*1.38,5.32,-21.41,1.25,.17,.16,metal,M.metal);
  t.box(d*1.95,7.4,-21.26,.14,7.9,.17,metal,M.metal);
  for(let h of [4.4,7.65,10.86])t.box(d*3.91,h,-21.29,.54,.13,.18,C('5a5953'),M.metal);
  t.box(d*3.48,2.73,-21.32,1.03,.57,.28,black);t.box(d*3.48,2.73,-21.49,.84,.35,.08,C('9e1915'),M.light);
  l.box(d*3.48,2.73,-21.55,.82,.32,.07,C('ff3d1b'),M.light);
 }
 t.box(0,7.65,-21.29,.10,8.4,.14,black);t.box(0,1.75,-21.41,8.13,.48,.56,metal,M.metal);
 for(let k=-1;k<=1;k++)t.box(k*.55,11.79,-21.37,.25,.13,.07,C('e94f29'),M.light);
 t.box(0,2.63,-21.47,1.22,.41,.07,white);t.box(-.48,2.63,-21.52,.17,.33,.06,C('436c8a'),M.paint);
 s.ellipse(0,.073,0,5.3,17.5,[0,0,0],M.shadow);
 if(soft){
  s.q([-12,.12,-28],[-12,.12,6],[2,.12,16],[4,.12,-16],[0,0,0],M.shadow);
 }
 for(const side of [-1,1]){
  for(let k=0;k<10;k++)t.box(side*2.1,4.75+k*.725,-21.23,3.82,.034,.05,C('737f86'),M.metal);
  t.box(side*3.98,7.68,-21.29,.065,8.07,.2,C('d9dedb'),M.metal);
  for(let k=0;k<4;k++)t.box(side*1.9,4.3+k*2.24,-21.37,.32,.19,.09,C('dedacf'),M.metal);
  for(let k=0;k<6;k++)t.box(side*3.29,12.19,-19.5+k*5.78,1.6,.036,.12,C('898e90'),M.metal);
  t.box(side*2.42,2.68,-21.36,.65,.28,.09,C('efbd79'),M.light);
 }
 // Livery is UV mapped around the moving trailer. Door locks remain visible.
 for(const d of [-1,1]){
  t.box(d*4.365,8.08,-3.85,.08,7.27,34.35,fleet,M.paint);
  t.box(d*4.43,5.01,-3.85,.05,.18,34.39,flash,M.light);
  const x=d*4.44,n=soft?12:1;
  for(let i=0;i<n;i++){
   const a=-3.85+d*(29.6*i/n-14.8),b=a+d*29.6/n;
   t.photo([x,6.25,a],[x,10.32,a],[x,10.32,b],[x,6.25,b],38,[.162+.808*i/n,.06,.162+.808*(i+1)/n,.288]);
  }
  for(const z of [-20,-13,-6,1,8,13])t.box(d*4.46,4.14,z,.08,.13,.32,C('ffb744'),M.light)
 }
 t.box(0,10.15,-21.52,7.78,1.59,.095,fleet,M.paint);
 t.photo([-3.84,9.49,-21.59],[-3.84,10.81,-21.59],[3.84,10.81,-21.59],[3.84,9.49,-21.59],38,[.162,.057,.97,.29]);
 t.box(0,9.36,-21.59,7.75,.096,.07,flash,M.light);
 return {g,t,s,l};
}
// Articulated game-only wing panels that sweep alongside the trailer when stowed.
function cargoWings(amount,medical=false){
 const g=new Geo(),silver=C('c3d4d9'),navy=C('234958'),dark=C('35444c'),red=C('b94830'),hingeX=4.08,hingeY=medical?6.18:9.05,hingeZ=medical?-.7:5.7;
 const a=(1-amount)*1.46,ca=Math.cos(a),sa=Math.sin(a);
 for(const side of [-1,1]){
  const turn=(span,lift,chord)=>{const size=medical?.67:1;return [(hingeX+(span*ca+chord*sa*(.15+.85*amount))*size)*side,hingeY+lift*size,hingeZ+(-span*sa+chord*ca)*size];};
  const face=(a,b,c,d,co,m=4)=>{if(side>0)g.q(a,b,c,d,co,m);else g.q(d,c,b,a,co,m);};
  const sections=[[0,0,3.61,-3.78],[4.3,.26,3.18,-3.61],[12.5,.64,1.5,-2.84],[20.2,1.05,-.56,-2.65],[22.45,1.24,-1.34,-2.58]];
  const edge=(j,k,thick=.14)=>{const [span,y,lead,trail]=sections[j];return turn(span,y+thick,blend(lead,trail,k));};
  for(let j=0;j<sections.length-1;j++){
   face(edge(j,0),edge(j+1,0),edge(j+1,1),edge(j,1),silver,M.metal);
   face(edge(j,1,-.18),edge(j+1,1,-.18),edge(j+1,0,-.18),edge(j,0,-.18),dark,M.paint);
   face(edge(j,0,-.18),edge(j+1,0,-.18),edge(j+1,0),edge(j,0),navy,M.paint);
   face(edge(j,1),edge(j+1,1),edge(j+1,1,-.18),edge(j,1,-.18),dark,M.metal);
   face(edge(j,.63,.18),edge(j+1,.63,.18),edge(j+1,.83,.18),edge(j,.83,.18),j<2?red:navy,M.paint);
  }
  face(edge(4,0),edge(4,0,-.18),edge(4,1,-.18),edge(4,1),dark,M.metal);
  const tip=turn(22.43,1.25,-2.14),end=[tip[0]+.43*side,tip[1]+amount*3.7+.33,tip[2]-.31];
  const rudA=[tip[0],tip[1],tip[2]+.96],rudB=[tip[0],tip[1],tip[2]-.92],rudC=[end[0],end[1],end[2]-.54],rudD=[end[0],end[1],end[2]+.26];
  g.q(rudA,rudB,rudC,rudD,navy,M.paint);g.q(rudD,rudC,rudB,rudA,navy,M.paint);
  const rgb=side<0?C('ff6867'):C('7bffc9');g.box(end[0],end[1]+.055,end[2],.35,.22,.57,rgb,M.light);
  for(const j of [-1,1]){
   const bolt=turn(.31,-.12,j*1.16);
   g.cyl(bolt[0],bolt[1],bolt[2],.215,.47,navy,M.metal,2,8);
  }
 }
 return g;
}
function interior(){
 const g=new Geo(),d=C('382e2a'), inset=C('171918'), brushed=C('8d8980');
 g.box(0,7.35,20.85,7.64,.66,1.78,d,M.paint);g.box(0,7.06,20.15,7.54,.94,.33,inset);g.box(0,7.72,21.42,7.45,.19,1.37,C('55302b'),M.paint);
 g.box(-3.66,9.7,21.73,.24,4.32,.25,d);g.box(3.66,9.7,21.73,.24,4.32,.25,d);g.box(0,11.35,21.62,7.46,.31,.38,d);
 g.box(-3.63,7.1,18.82,.31,1.4,4.31,d);g.box(3.63,7.1,18.82,.31,1.4,4.31,d);
 g.box(.94,7.33,19.95,2.04,.68,.18,C('1f2427'),M.paint);
 for(let i=0;i<5;i++){g.box(.21+i*.34,7.28,19.83,.17,.17,.13,brushed,M.metal);g.box(.21+i*.34,7.43,19.826,.05,.02,.036,C('e0a546'),M.light);}
 for(let k=0;k<3;k++){g.cyl(-2.42+k*.43,7.47,19.914,.18,.064,brushed,M.metal,2,20);g.cyl(-2.42+k*.43,7.47,19.874,.144,.045,C('132125'),M.glass,2,20);}
 return g;
}
function wheelCab(){
 const g=new Geo(),x=-1.9,y=7.24,z=19.42;
 g.cyl(x,y,z,.28,.19,C('211d1a'),M.rubber,2);g.cyl(x,y,z-.12,.102,.05,metal,M.metal,2,14);
 g.box(x,y,z,1.24,.095,.11,black);g.box(x,y-.33,z,.10,.66,.11,black);
 let r=.72;for(let i=0;i<32;i++){let a=i/32*TAU,b=(i+1)/32*TAU;
  const p=(t,dr,e)=>[x+(r+dr)*Math.cos(t),y+(r+dr)*Math.sin(t),z+e];
  g.q(p(a,-.062,-.07),p(b,-.062,-.07),p(b,.062,-.07),p(a,.062,-.07),black,M.rubber);
  g.q(p(a,.062,-.07),p(b,.062,-.07),p(b,.062,.07),p(a,.062,.07),tire,M.rubber);
 }
 return g;
}
function auto(color,truck,police=false){
 const g=new Geo();let d=truck?22:14,w=truck?8.2:6.5;
 g.box(0,1.3,0,w,.61,d,black);g.box(0,2.43,0,w,2,d-.7,color,M.paint);
 if(truck){g.box(0,5.95,-2.1,w-.12,6.47,16.9,color,M.paint);g.box(0,4.77,7.1,w-.23,4.05,5.21,color,M.paint);g.box(0,5.44,9.77,w-.78,1.3,.12,glass,M.glass);}
 else {g.box(0,3.57,-.85,w-.93,1.44,6.2,glass,M.glass);g.box(0,4.4,-.85,w-1.15,.19,5.08,color,M.paint);}
 for(const sg of [-1,1]){
 for(const z of [-d*.31,d*.31])wheel(g,sg*(w/2-.66),1.05,z,1.04);
 g.box(sg*(w*.32),2.53,d*.49,w*.26,.57,.22,C('fff1bc'),M.light);
 g.box(sg*(w*.32),2.44,-d*.49,w*.26,.49,.22,C('da271c'),M.light);
 }
 if(police){
   for(const side of [-1,1]){
    g.box(side*3.3,2.43,-.7,.12,1.74,5.17,white,M.paint);
    for(let i=0;i<6;i++)g.box(side*3.38,2.74,-2.46+i*.64,.06,.28,.37,C('243041'),M.paint);
   }
   g.box(0,4.61,-1.17,5.03,.22,.81,black,M.metal);
 }
 return g;
}

function tankerPlane(){
 const g=new Geo(),signal=new Geo(),gear=new Geo();
 const alloy=C('d2dadb'), stripe=C('25768b'), frame=C('5b6a70'),windowColor=C('163b56'),orange=C('ffb048');
 g.cyl(0,0,0,3.65,29,alloy,M.metal,2,24,3.45);
 g.cyl(0,-.18,17.5,3.45,6,alloy,M.metal,2,24,1.43);
 g.cyl(0,-.22,21.2,1.43,1.4,alloy,M.metal,2,24,.27);
 g.cyl(0,.41,-18,1.38,7,alloy,M.metal,2,24,3.65);
 for(const side of [-1,1]){
   g.box(side*3.34,-.46,2,.19,.7,26,stripe,M.paint);
   g.box(side*2.97,.86,15,.16,1.1,2.55,windowColor,M.glass);
   g.box(side*2.56,1.03,17.7,.24,1.01,2.35,windowColor,M.glass);
   const l=side;
   const A=[l*1.7,0,8],B=[l*28,1.08,-4],Cc=[l*28,1.02,-8.7],D=[l*1.8,-.2,-8.8];
   g.q(A,B,Cc,D,alloy,M.metal);g.q(D,Cc,B,A,frame,M.metal);
   g.q(A,[l*20,.84,-.7],[l*20,.81,-2.1],[l*2,0,6.72],stripe,M.paint);
   g.box(l*28,1.03,-6.4,.72,.59,4.24,alloy,M.metal);
   g.box(l*28.45,1.03,-5.8,.17,.46,.48,l>0?C('7efcaf'):C('ff6657'),M.light);
   g.q([0,.6,-12],[l*10.2,3.2,-18.8],[l*10.2,3.2,-20.4],[0,.6,-21.6],alloy,M.metal);
   g.q([0,.56,-20.9],[l*10.2,3.14,-20.3],[l*10.2,3.14,-18.8],[0,.56,-12],frame,M.metal);
   for(const x of [l*10.8,l*18.2]){
     g.box(x,-.98,-1.5,.57,2.42,2.1,alloy,M.metal);
     g.cyl(x,-2,.37,1.62,5.25,alloy,M.metal,2,16,1.72);
     g.cyl(x,-2,3.06,1.36,.11,frame,M.metal,2,18);
     g.cyl(x,-2,3.14,.51,.38,C('2a2e31'),M.metal,2,12);
   }
 }
 const A=[0,1.12,-10],B=[0,10.25,-19.4],Cc=[0,9.92,-21.75],D=[0,1.12,-22.1];
 g.q(A,B,Cc,D,stripe,M.paint);g.q(D,Cc,B,A,stripe,M.paint);
 g.box(0,9.97,-20.7,.29,.32,2.24,orange,M.light);
 g.box(0,-3.42,-5,.98,.54,2.86,frame,M.metal);
 signal.box(0,-3.76,-5,.46,.19,.49,orange,M.light);
 for(const [x,z,r] of [[0,13,.71],[-2.8,-4,.86],[2.8,-4,.86]]){
  gear.box(x,-3.02,z,.29,1.47,.28,alloy,M.metal);
  gear.cyl(x,-3.65,z,r,.43,C('23282a'),M.rubber,0,16,r);
 }
 return {g,signal,gear};
}
function hoseGeo(start,end,elapsed){
 const g=new Geo(),co=C('8a6b3b'),tip=C('fde7a6'),len=14;
 const middle=[(start[0]+end[0])*.5+4.1+Math.sin(elapsed*2.7)*.84,(start[1]+end[1])*.5-3.1,(start[2]+end[2])*.5-2.1];
 function p(t){const a=1-t;return start.map((v,i)=>a*a*v+2*a*t*middle[i]+t*t*end[i]);}
 function ring(t,axis,j){const v=p(t),r=t>.78?.23:.26,q=j*TAU/5,up=norm(cross(axis,[0,0,1])),right=norm(cross(axis,up));
   return v.map((n,i)=>n+r*(up[i]*Math.cos(q)+right[i]*Math.sin(q)));}
 for(let i=0;i<len;i++){
   const a=i/len,b=(i+1)/len,axis=norm(sub(p(b),p(a)));
   for(let j=0;j<5;j++)g.q(ring(a,axis,j),ring(a,axis,j+1),ring(b,axis,j+1),ring(b,axis,j),i>11||i===0?tip:co,M.metal);
 }
 return g;
}

const surfaceAtlas=[
 {file:'asphalt',uniform:'uAsphalt',tile:16},
 {file:'concrete',uniform:'uConcrete',tile:13},
 {file:'windows',uniform:'uFacade',tile:20},
 {file:'stone',uniform:'uStone',tile:20},
 {file:'plaza',uniform:'uMall'}, {file:'hq',uniform:'uHQ'}, {file:'towers',uniform:'uTower'}
];
function textureAssets(canvas,gl){
 const ImageCtor=canvas.ownerDocument?.defaultView?.Image??(typeof Image==='function'?Image:null);
 const tex=surfaceAtlas.map((entry,index)=>{
  const data={...entry,index:index<4?index:index+1,building:index>=4||index===2,image:null,pattern:null,texture:null};
  if(gl){
   data.texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,data.texture);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]));
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  }
  if(ImageCtor){
   const img=new ImageCtor();img.decoding='async';
   img.onload=()=>{
    if(!gl){data.image=img;return;}
    try{
     if(gl.isContextLost())return;
     gl.bindTexture(gl.TEXTURE_2D,data.texture);
     let pixels=img;
     if(index===0||index===2||index>=4){
      pixels=document.createElement('canvas');pixels.width=index>=4?2048:1024;pixels.height=index===4||index===5?1024:pixels.width;
      pixels.getContext('2d').drawImage(img,0,0,pixels.width,pixels.height)
     }
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
     const w=pixels.width,h=pixels.height;
     if(w&&h&&(w&(w-1))===0&&(h&(h-1))===0){
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
      gl.generateMipmap(gl.TEXTURE_2D);
      const ext=gl.getExtension('EXT_texture_filter_anisotropic');
      if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)||1));
     }else{
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
     }
    }catch(_){/* The neutral texture and procedural color are safe fallbacks. */}
   };
   const path='textures/'+entry.file+(['stone','concrete'].includes(entry.file)?'.webp':'.png');img.src=window.embedded89?.[path]||path;
  }
  return data;
 });
 return tex;
}
// Shared stand of deciduous trees. Render each crown once, then depth test its silhouette.
function treeAtlas(){
 const c=document.createElement('canvas');c.width=1024;c.height=512;
 const g=c.getContext('2d');
 let seed=4735;
 const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 for(let i=0;i<8;i++){
  g.save();g.translate((i%4)*256,Math.floor(i/4)*256);
  const tint=[93,105,86,97,115,79,110,100][i];
  const bark=(x,y,u,v,w)=>{
   g.lineCap='round';g.strokeStyle='#4a4034';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
   g.strokeStyle='#807362';g.lineWidth=w/3;g.beginPath();g.moveTo(x-w*.25,y);g.lineTo(u-w*.25,v);g.stroke()
  };
  bark(128,256,127,115,8);
  let clusters=[];
  for(let n=0;n<36;n++){
   const a=n*2.4,r=Math.sqrt(rnd()),x=128+Math.cos(a)*r*78,y=96+Math.sin(a)*r*64;
   const join=135+rnd()*58;bark(128,join,128+(x-128)*.62,(join+y)*.5,3.5);
   bark(128+(x-128)*.62,(join+y)*.5,x,y,2);
   clusters.push({x,y,size:18+17*rnd(),light:rnd()*9-y*.089,order:-y+rnd()*74})
  }
  clusters.sort((a,b)=>a.order-b.order);
  for(const {x,y,size,light} of clusters){
   const paint=(p,sat)=>'hsl('+(tint+p*.12)+','+sat+'%,'+Math.max(11,p)+'%)';
   g.fillStyle=paint(23+light,38);g.beginPath();g.arc(x,y,size*.78,0,TAU);g.fill();
   for(let j=0;j<385;j++){
    const a=rnd()*TAU,r=Math.sqrt(rnd()),dx=r*Math.cos(a),dy=r*Math.sin(a);
    const d=(rnd()*2.8+1.5)*(1-.31*r);
    g.fillStyle=paint(27+light-10*dy-dx*5+rnd()*13,33+29*rnd());
    g.beginPath();g.ellipse(x+dx*size,y+dy*size,d,d*.68,a,0,TAU);g.fill()
   }
  }
  g.restore()
 }
 return c
}
const geomVS='uniform vec3 uEye;attribute vec3 aPos,aNorm,aColor;attribute float aMat;uniform mat4 uVP;uniform vec3 uAt;uniform vec2 uYaw;uniform vec2 uBody;uniform vec3 uDamage;varying vec3 vWorld,vN,vColor,vLocal;varying float vMat,vWear;vec3 body(vec3 p){float a=uBody.x,b=uBody.y; vec3 q=vec3(p.x-a*p.y,p.y+a*p.x-b*p.z,p.z+b*p.y);return q;}vec3 yaw(vec3 p){return vec3(p.x*uYaw.y+p.z*uYaw.x,p.y,p.z*uYaw.y-p.x*uYaw.x);}void main(){vLocal=aPos;vec3 p=aPos;float edge=clamp((p.z*uDamage.z-1.)/6.,0.,1.);float dent=edge*uDamage.x*(.52+.48*clamp(.6+p.x*uDamage.y*.24,0.,1.));vWear=dent;p.z-=uDamage.z*dent*(1.96+.44*sin(p.x*2.4));p.y-=dent*(.43+.32*abs(sin(p.x*2.8+p.y)));p.x-=uDamage.y*dent*(.28+.43*sin(p.y*1.7));vWorld=yaw(body(p))+uAt;vN=yaw(body(aNorm));vColor=aColor;vMat=aMat;if(aMat>25.5&&aMat<33.5){float dx=aPos.x-aColor.x;vWorld.x-=dx;vec2 diff=uEye.xz-vWorld.xz;vWorld.xz+=dx*vec2(diff.y,-diff.x)/max(.01,length(diff));vColor=vec3(.5+dx/aColor.z,1.-(aPos.y-aColor.y)/aColor.z,aMat-26.);}gl_Position=uVP*vec4(vWorld,1.);}';
const geomFS='precision highp float;varying vec3 vWorld,vN,vColor,vLocal;varying float vMat,vWear;uniform vec3 uEye;uniform vec2 uPixel;uniform vec4 uTruck;uniform float uHaze,uRain,uDusk;uniform sampler2D uAsphalt,uConcrete,uFacade,uStone,uLeaves,uMall,uHQ,uTower;float luminance(vec3 c){return dot(c,vec3(.24,.69,.07));}float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float noise(vec2 p){vec2 u=fract(p);u=u*u*(3.-2.*u);vec2 i=floor(p);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),u.x),u.y);}void main(){float m=floor(vMat+.5); if(m>=35.){vec4 p=m==35.?texture2D(uMall,vColor.xy):(m!=37.?texture2D(uHQ,vColor.xy):texture2D(uTower,vColor.xy));if(p.a<.44)discard;vec3 haze=mix(vec3(.75,.82,.88),vec3(.23,.3,.46),uDusk);gl_FragColor=vec4(mix(p.rgb,haze,smoothstep(500.,6100.,distance(vWorld,uEye))*.8),1.);return;} if(m==34.){float lightness=.77+.29*max(0.,dot(normalize(vN),normalize(vec3(-.56,.58,-.45))));gl_FragColor=vec4(vColor*lightness,1.);return;} if(m>25.5){float k=floor(vColor.z+.5);vec2 uv=(vec2(mod(k,4.),floor(k*.25))+clamp(vColor.xy,.002,.998))/vec2(4.,2.);vec4 leaf=texture2D(uLeaves,uv);if(leaf.a<.41)discard;float h=1.-exp(-length(uEye-vWorld)*.000224);gl_FragColor=vec4(mix(leaf.rgb*(1.-.14*uRain-.32*uDusk),vec3(.72,.815,.87),h),1.);return;}if(m==13.){gl_FragColor=vec4(vColor,.16);return;}if(m==11.){gl_FragColor=vec4(.27,.24,.22,.17);return;}if(m==12.){gl_FragColor=vec4(.14,.132,.128,.64);return;}if(m==7.){float r=length(vLocal.xz/vec2(5.3,17.5));gl_FragColor=vec4(.10,.065,.042,.53*pow(max(0.,1.-r),.65));return;} vec3 n=normalize(vN),light=normalize(vec3(.46,.61,.64)),eye=normalize(uEye-vWorld),h=normalize(light+eye); vec2 p=vWorld.xz; vec3 color=vColor;float f=1.;float spec=0.;float camDist=length(uEye-vWorld);vec2 projection=abs(n.y)>.67?p:abs(n.x)>.66?vWorld.zy:vWorld.xy;if(m==1.||m==16.){float detail=1.-smoothstep(62.,1020.,camDist), tex=luminance(texture2D(uAsphalt,p*.0625).rgb)-.32;f=1.+detail*(tex*1.14+.085*noise(p*.98)-.037);  float tar=noise(vec2(p.x*.56+p.y*.012,p.y*.013));  f*=.93+.12*tar;  float wet=uRain*(.38+.62*smoothstep(.32,.67,noise(p*vec2(.24,.08))));  float fres=pow(1.-abs(dot(eye,n)),4.);  color=mix(color*.97,vec3(.42,.55,.68),wet*fres*.83);  f*=1.-.27*wet;spec+=wet*.7*pow(max(0.,dot(n,h)),26.);}if(m==2.){  float grains=luminance(texture2D(uStone,p*.047).rgb)-.5;  f=.76+.28*noise(p*.057)+.19*noise(p*.36)+(1.-smoothstep(50.,940.,camDist))*(.14*noise(p*1.65)+grains*.76);  color=mix(color,color*vec3(.75,.86,.94),noise(p*.012)*.67);  }if(m==3.){float tex=luminance(texture2D(uStone,projection*.05).rgb)-.5;float layers=noise(vec2((vWorld.y+.071*vWorld.x+.032*vWorld.z)*.082,(vWorld.x-vWorld.z)*.006));f=.84+.13*noise(p*.11)+.29*layers+(1.-smoothstep(75.,1110.,camDist))*tex*.66;}if(m==15.){float tex=luminance(texture2D(uConcrete,projection*.076923).rgb)-.5;f=1.+(1.-smoothstep(65.,1000.,camDist))*.45*tex;}if(m==4.){float facing=clamp(dot(n,eye),0.,1.);spec=pow(max(dot(n,h),0.),42.)*.32;color=mix(color,color*.86+vec3(.12,.15,.18),pow(1.-facing,3.)*.62);}if(m==5.){float sky=smoothstep(-.28,.56,reflect(-eye,n).y);color=mix(color*.68,color*vec3(1.13,1.21,1.24),sky);f=.90+.14*noise(vec2(vLocal.y*16.,vLocal.z*2.));spec=pow(max(dot(n,h),0.),34.)*.53;}if(m==6.||m==14.){if(m==14.)f*=1.+(luminance(texture2D(uFacade,projection*.05).rgb)-.5)*(.38*(1.-smoothstep(115.,1410.,camDist)));float sky=smoothstep(-.13,.74,reflect(-eye,n).y);color=mix(color*.62,vec3(.38,.53,.63),sky*.91);spec=pow(max(dot(n,h),0.),68.)*.48;}if(vWear>.08){float sc=noise(vec2((vLocal.x+vLocal.z)*8.5,(vLocal.y+vLocal.z*.11)*27.));color=mix(color,vec3(.22,.19,.175),vWear*smoothstep(.22,.69,sc)*.62);if(m==6.)color=mix(color,vec3(.26,.29,.29),vWear*.58);}if(m==9.)f=.82+.23*noise(vLocal.yz*7.);float sun=max(0.,dot(n,light));vec3 rgb=color*f*(vec3(.48,.541,.613)+sun*vec3(.71,.54,.386))+spec*vec3(1.,.88,.76);if(m==4.||m==5.){  vec3 ray=reflect(-eye,n);  vec3 env=mix(vec3(.36,.18,.105),vec3(.46,.68,.91),smoothstep(-.10,.14,ray.y));  env+=vec3(.22,.18,.14)*exp(-abs(ray.y)*11.);  env+=vec3(1.,.83,.54)*pow(max(0.,dot(ray,light)),74.)*.8;  rgb=mix(rgb,env,(m==5. ? .235 : .075)+.26*pow(max(.0,1.-abs(dot(n,eye))),3.));  rgb+=vec3(.95,.88,.81)*pow(max(0.,dot(h,n)),116.)*.58;  }  if(m>=17.&&m<=19.){  vec2 uv=vec2(abs(n.x)>.65?vWorld.z:vWorld.x, vWorld.y-40.)/vec2(m==19.?11.:8.,12.);  vec2 pane=fract(uv),cell=floor(uv);  float seed=hash(cell+floor(vWorld.xz*.003));  vec3 reflection=reflect(-eye,n);  float sky=smoothstep(-.18,.8,reflection.y+.05*noise(uv*.07));  vec3 horizon=mix(vec3(.11,.19,.26),vec3(.58,.76,.88),sky);  float reflected=noise(vec2(uv.x*.065,uv.y*.05))*.58+.04;  float facing=pow(1.-abs(dot(n,eye)),2.);  vec3 blue=mix(color*vec3(.65,.83,1.07),horizon,.19+facing*.53+reflected*.48);  blue*=.76+.28*seed+.19*sky;  float floorLight=hash(vec2(floor(cell.x/4.),cell.y)+floor(vWorld.xz*.003));  float lit=step(m==18.?.58:.76,seed+uDusk*(floorLight*.37-.025));  blue*=mix(vec3(1.),vec3(.38,.46,.63),uDusk);  vec3 interior=mix(blue,mix(vec3(1.,.69,.30),vec3(.85,.97,1.),step(.84,floorLight))*(.88+.31*seed),lit);  float border=m==19.?.14:.034;  float glassPane=step(border,pane.x)*step(border,1.-pane.x)*step(.08,pane.y)*step(m==19.?.32:.19,1.-pane.y);  vec3 frame=(m==19.?color*.87:color*.42)*(1.-.64*uDusk);  vec3 face=mix(frame,interior,glassPane);  if(m!=19.&&pane.y>.92)face=color*1.14;  if(m==17.&&mod(cell.x,6.)==0.&&pane.x<.16)face=vec3(.68,.75,.81);  rgb=mix(face,blue,smoothstep(1700.,6000.,camDist)*.49)*(.93+.21*sun);vec3 office=texture2D(uFacade,vec2(uv.x,-uv.y)*.125).rgb;rgb=mix(rgb,office*(.97+.17*sun),(.67+.22*uDusk)*(1.-.6*smoothstep(520.,4600.,camDist)));  }  if(m==20.)rgb*=.87+.3*noise(projection*1.7);  if(m>=21.&&m<=25.)rgb=color;  if(m==8.)rgb=color*1.17+vec3(.05,.023,.013);  if(m<17.&&m!=8.&&m!=10.)rgb*=mix(vec3(1.),vec3(.63,.7,.85),uDusk);  if(m==1.||m==16.){    vec2 toRoad=abs(mod(vWorld.xz-vec2(0.,30000.)+270.,540.)-270.);    float a=min(toRoad.x,toRoad.y);    float b=mod(max(toRoad.x,toRoad.y),135.);    rgb+=uDusk*vec3(.20,.124,.043)*(1.-smoothstep(0.,63.,length(vec2(a-32.,min(b,135.-b)))))*smoothstep(29980.,30080.,vWorld.z);  }float d=length(vWorld-uEye);float district=smoothstep(19100.,22000.,uEye.z)*(1.-smoothstep(34320.,36000.,uEye.z));float fog=1.-exp(-d*mix(mix(.00030,.000188,district),.000044,uHaze));rgb=mix(rgb,mix(mix(vec3(.75,.61,.53),mix(vec3(.73,.81,.86),vec3(.41,.43,.61),uDusk),district),vec3(.55,.69,.79),uHaze*.79),fog);if(m==1.||m==2.||m==16.||m==10.){  vec2 r=p-uTruck.xy;  vec2 q=vec2(dot(r,vec2(uTruck.w,-uTruck.z)),dot(r,uTruck.zw));  float ao=max(abs(q.x)-4.35,abs(q.y+1.5)-20.);  float shadow=1.-smoothstep(0.,1.8,ao);  for(int i=1;i<=3;i++){  vec2 b=r+vec2(.72,.99)*float(i)*3.8;  vec2 k=vec2(dot(b,vec2(uTruck.w,-uTruck.z)),dot(b,uTruck.zw));  shadow=max(shadow,(1.-smoothstep(-.4,1.,max(abs(k.x)-4.2,abs(k.y+3.8)-16.8)))*.76);  }  rgb*=1.-vec3(.46,.39,.31)*shadow*(1.-smoothstep(45.,145.,uEye.y-vWorld.y));  }  vec2 screen=gl_FragCoord.xy*uPixel-.5;  float lum=luminance(rgb);  rgb=mix(vec3(lum),rgb,1.08);  rgb=(rgb-.36)*1.105+.36;  rgb+=vec3(-.007,.012,.028)*(1.-smoothstep(.12,.58,lum));  rgb*=1.-.34*dot(screen,screen);  gl_FragColor=vec4(rgb,1.);}';
const skyVS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const skyFS=`precision highp float;
varying vec2 v;
uniform float uD,uLift,uStorm,uAspect,uDusk;
uniform sampler2D uPanorama;
void main(){
 vec2 uv=vec2(.5+uD/6.283185+(v.x-.5)*uAspect*.265,(1.-v.y)*1.5625+.1875-uLift*1.56);
 vec3 color=texture2D(uPanorama,uv).rgb;
 vec2 solar=(v-vec2(.5,.625-uLift))*vec2(uAspect,1.);
 solar.x-=atan(sin(.43-uD),cos(.43-uD))*.6;
 float r=length(solar);
 color+=vec3(1.,.75,.44)*(.34*exp(-r*8.0)+.38*exp(-r*38.0)+.66*(1.-smoothstep(.012,.017,r)));
 color=mix(color,vec3(.15,.22,.30)+color*.39,uStorm*.95);
 float band=1.-smoothstep(.0,.5,abs(v.y-.495+uLift));
 vec3 evening=mix(vec3(.022,.07,.18),vec3(.83,.38,.30),pow(band,3.5))+color*vec3(.13,.18,.35);
 color=mix(color,evening,uDusk);
 color*=1.-.12*dot(v-.5,v-.5);
 gl_FragColor=vec4(color,1.);
}`;

const mult=(a,b)=>{const m=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)m[c*4+r]+=a[k*4+r]*b[c*4+k];return m;};
function vp(eye,target,aspect,fov,roll,far=4800,near=.16){
 const f=norm(sub(target,eye)),u0=norm(cross(f,[f[2],0,-f[0]])),r0=norm([f[2],0,-f[0]]);
 const r=r0.map((a,i)=>a*Math.cos(roll)+u0[i]*Math.sin(roll)),u=u0.map((a,i)=>a*Math.cos(roll)-r0[i]*Math.sin(roll));
 const view=[r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,eye),-dot(u,eye),dot(f,eye),1];
 const q=1/Math.tan(fov/2),z=near;
 return mult([q/aspect,0,0,0,0,q,0,0,0,0,(far+z)/(z-far),-1,0,0,2*far*z/(z-far),0],view);
}
function software(canvas,textures,canopy){
 const ctx=canvas.getContext('2d',{alpha:false}), faces=[];
 const Matrix=canvas.ownerDocument?.defaultView?.DOMMatrix??(typeof DOMMatrix==='function'?DOMMatrix:null);
 // Repeating curtain-wall windows for the software renderer.
 const citySheets=[0,1,2,3,4,5].map(index=>{
  const style=index%3,night=index>2;
  const image=canvas.ownerDocument.createElement('canvas');image.width=384;image.height=384;
  const c=image.getContext('2d');
  c.fillStyle=night?(style===2?'#675448':'#091b31'):style===2?'#adc0ca':'#163652';c.fillRect(0,0,384,384);
  for(let j=0;j<12;j++)for(let i=0;i<16;i++){
   const x=i*24,y=j*32,k=j*16+i+style*211;
   const warm=salt(k)>(style===1?.61:.775)-(night?.36*salt(j*7+Math.floor(i/4)):0);
   const tone=warm?(salt(k+18)>.79?'#ceefff':salt(k+19)>.4?'#ffdc8d':'#ffac54'):night?'hsl('+(205+salt(k)*12)+' 49% '+(12+salt(k+73)*22)+'%)':'hsl('+(202+salt(k)*10)+' 36% '+(30+salt(k+73)*33)+'%)';
   c.fillStyle=tone;c.fillRect(x+1,y+2,style===2?17:22,style===2?19:25);
   if(warm){c.fillStyle='#fff7c3';c.fillRect(x+2,y+3,style===2?15:20,3);c.fillStyle='#253e5070';c.fillRect(x+11,y+3,1.7,20)}
   c.fillStyle=night?'#213953':style===2?'#71818d':'#689ab4';c.fillRect(x,y+29,24,2);
   if(style===0&&i%4===0){c.fillStyle=night?'#495972':'#9abbd6';c.fillRect(x,y,2,32);}
  }
  return {image,tile:142,building:true};
 });
 function stampPath(asset,poly,uv,fade){
  if(!Matrix||!asset?.image||!uv||poly.length!==3||fade<.009)return;
  if(!asset.pattern){try{asset.pattern=ctx.createPattern(asset.image,'repeat');}catch(_){return;}}
  const pattern=asset.pattern;
  if(!pattern?.setTransform)return;
  const [p0,p1,p2]=poly,[t0,t1,t2]=uv,u1=t1[0]-t0[0],u2=t2[0]-t0[0],v1=t1[1]-t0[1],v2=t2[1]-t0[1],det=u1*v2-u2*v1;
  if(Math.abs(det)<.006)return;
  const ax=((p1[0]-p0[0])*v2-(p2[0]-p0[0])*v1)/det,bx=((p2[0]-p0[0])*u1-(p1[0]-p0[0])*u2)/det,
   ay=((p1[1]-p0[1])*v2-(p2[1]-p0[1])*v1)/det,by=((p2[1]-p0[1])*u1-(p1[1]-p0[1])*u2)/det;
  if(!asset.building&&ax*ax+ay*ay+bx*bx+by*by<.00008)return;
  const mx=p0[0]-ax*t0[0]-bx*t0[1],my=p0[1]-ay*t0[0]-by*t0[1];
  pattern.setTransform(new Matrix([ax,ay,bx,by,mx,my]));
  ctx.save();ctx.globalAlpha=fade;ctx.globalCompositeOperation=asset.building?'source-over':'soft-light';ctx.fillStyle=pattern;ctx.fill();ctx.restore();
 }
 let twilight=0,matrix,eye,sw,sh,vision,airHaze,viewZ,time=0;
 function start(mat,at,dp,lift,haze,range,headingZ){
  matrix=mat;eye=at;sw=canvas.width;sh=canvas.height;faces.length=0;time=dp;vision=range;airHaze=haze;viewZ=headingZ;
  Sky89.paint(ctx,sw,sh,dp,sh*(.52+lift));
  twilight=H89.urbanLight(eye[2]);
  if(twilight>0){
   const g=ctx.createLinearGradient(0,0,0,sh*.63);
   g.addColorStop(0,'#061633f4');g.addColorStop(.41,'#182f63dc');g.addColorStop(.61,'#925878ba');g.addColorStop(.72,'#ef946188');g.addColorStop(.95,'#485976e0');
   ctx.globalAlpha=twilight;ctx.fillStyle=g;ctx.fillRect(0,0,sw,sh);ctx.globalAlpha=1
  }
 }
 function mesh(geo,isWorld){const pts=new Float32Array(geo.a);if(!isWorld)return {pts};
  const bins=new Map();for(let i=0;i<pts.length;i+=30){const z=(pts[i+2]+pts[i+12]+pts[i+22])/3,k=Math.floor(z/180);
   if(!bins.has(k))bins.set(k,[]);bins.get(k).push(i);}
  return {pts,bins};}
 function draw(o,x,y,z,yaw,r,p,dmg){
  const a=o.pts,s=Math.sin(yaw),c=Math.cos(yaw), m=matrix,scene=!!o.bins;
  function clipPoint(X,Y,Z){
   return [m[0]*X+m[4]*Y+m[8]*Z+m[12],m[1]*X+m[5]*Y+m[9]*Z+m[13],m[3]*X+m[7]*Y+m[11]*Z+m[15],X,Y,Z];
  }
  function deform(px,py,pz){
   const edge=Math.max(0,Math.min(1,(pz*dmg[2]-1)/6)), d=edge*dmg[0]*(.52+.48*Math.max(0,Math.min(1,.6+px*dmg[1]*.24)));
   return [px-dmg[1]*d*(.28+.43*Math.sin(py*1.7)),py-d*(.43+.32*Math.abs(Math.sin(px*2.8+py))),pz-dmg[2]*d*(1.96+.44*Math.sin(px*2.4))];
  }
  function push(i){
   const mat=a[i+9];let ax=a[i],ay=a[i+1],az=a[i+2];if(dmg[0]){[ax,ay,az]=deform(ax,ay,az);}
   const dx=ax-r*ay,dy=ay+r*ax-p*az,dz=az+p*ay;
   const tx=dx*c+dz*s+x,ty=dy+y,tz=dz*c-dx*s+z;
   if(scene&&Math.abs(tx-eye[0])>Math.max(2000,vision*.92))return;
   const nx=a[i+3]*c+a[i+5]*s,ny=a[i+4],nz=a[i+5]*c-a[i+3]*s;
   const dEye=nx*(eye[0]-tx)+ny*(eye[1]-ty)+nz*(eye[2]-tz);
   if(mat>=26&&mat<34){
    const lo=clipPoint(tx,ty,tz),hi=clipPoint(tx,ty+a[i+8],tz);
    if(lo[2]<2||hi[2]<2||lo[2]>vision)return;
    const x=sw*(.5+.5*lo[0]/lo[2]),y=sh*(.5-.5*lo[1]/lo[2]),h=y-sh*(.5-.5*hi[1]/hi[2]);
    if(h<2||x<-h||x>sw+h||y<0||y>sh+h)return;
    faces.push([lo[2],[x-h*.5,y-h,h,h],null,mat,4,null,null,null,faces.length]);return
   }
   if(dEye<0&&mat!==0&&mat!==7)return;
   const A=clipPoint(tx,ty,tz);
   const forward=Math.abs(tz-eye[2]),diff=Math.abs(tx-eye[0]);
   if(scene&&(forward>vision+1100||Math.abs(viewZ)>.7&&diff>480+forward*2.2+vision*.22))return;
   let raw=[A];for(const j of [i+10,i+20]){
    let ax=a[j],ay=a[j+1],az=a[j+2];if(dmg[0]){[ax,ay,az]=deform(ax,ay,az);}const u=ax-r*ay,v=ay+r*ax-p*az,w=az+p*ay;
    raw.push(clipPoint(u*c+w*s+x,v+y,w*c-u*s+z));
   }
   if(raw.every(t=>t[2]<.21))return;
   if(raw.some(t=>t[2]<.21)){const out=[];for(let k=0;k<raw.length;k++){let q=raw[k],v=raw[(k+1)%raw.length];
    if(q[2]>=.21)out.push(q);if((q[2]>=.21)!==(v[2]>=.21)){const t=(.21-q[2])/(v[2]-q[2]);out.push([q[0]+(v[0]-q[0])*t,q[1]+(v[1]-q[1])*t,.21]);}}raw=out;}
   if(!raw.length)return;
   if(raw.every(t=>t[0]>t[2]*1.04)||raw.every(t=>t[0]<-t[2]*1.04)||raw.every(t=>t[1]>t[2]*1.04)||raw.every(t=>t[1]<-t[2]*1.04))return;
   const poly=raw.map(t=>[sw*(.5+.5*t[0]/t[2]),sh*(.5-.5*t[1]/t[2])]);
   const area=Math.abs((poly[1][0]-poly[0][0])*(poly[2][1]-poly[0][1])-(poly[2][0]-poly[0][0])*(poly[1][1]-poly[0][1]));
   if(area<(mat===22?.02:scene&&(mat===1||mat===10)?.16:.62))return;
   if(mat>=35){
    const item=textures[mat===38?5:mat-31];
    if(raw.length===3&&item?.image){
     const uv=[i,i+10,i+20].map(j=>[a[j+6]*item.image.width,a[j+7]*item.image.height]);
     const depth=(raw[0][2]+raw[1][2]+raw[2][2])/3;
     faces.push([depth-(mat===38?27:mat===37?22:mat===36||mat===35?38:.4),poly,null,mat,4,item,uv,1,faces.length]);
    }
    return
   }
   const district=City401.inValley(eye[2]),windowed=mat>=17&&mat<=19,depth=raw.reduce((n,b)=>n+b[2],0)/raw.length, fog=1-Math.exp(-depth*blend(district?.000224:.00048,.000048,airHaze)), sun=Math.max(0,.46*nx+.61*ny+.64*nz);
   const v=(mat===34?.79+.31*Math.max(0,-.56*nx+.58*ny-.45*nz):mat===8?1.13:mat>=21?1:windowed?.9+sun*.26:mat===20?.82+sun*.53:.54+sun*.59)+(mat===5?.07:0);
   let fac=mat===2||mat===3?.94+salt(Math.floor(tz*.68)+Math.floor(tx*.25))*.15:mat===1?1+(salt(Math.floor(tz/18))-.5)*Math.max(.008,.032-depth*.000020):1;
   if(dmg[0]&&az*dmg[2]>2)fac*=1-dmg[0]*(.15+salt(i)*.38);const rgb=(district?[.72,.815,.87]:[.75-airHaze*.16,.61+airHaze*.057,.53+airHaze*.204]).map((k,j)=>Math.max(0,Math.min(255,Math.round((k*fog+a[i+6+j]*v*fac*(1-fog))*255))));
   if(mat===5||mat===4||mat===6){
    const ex=eye[0]-tx,ey=eye[1]-ty,ez=eye[2]-tz,mag=Math.max(.01,Math.hypot(ex,ey,ez)),nd=Math.max(0,(ex*nx+ey*ny+ez*nz)/mag);
    const sky=Math.min(1,Math.max(0,(2*ny*nd-ey/mag)*2.9+.62));
    const env=(mat===5?.23:mat===4?.10:.36)+.24*(1-nd)**3;
    for(let j=0;j<3;j++)rgb[j]=Math.round(blend(rgb[j],blend([100,70,51][j],[131,181,217][j],sky),env));
   }
   if(twilight&&mat!==8&&mat!==10&&mat<21)for(let k=0;k<3;k++)rgb[k]=Math.round(rgb[k]*(1-twilight*[.35,.29,.17][k]));
   const layer=scene&&mat===2?0:scene&&mat===1?1:scene&&mat===16?1.28:scene&&mat===15&&ty<=grade(tz)+.66?1.37:scene&&mat===10?2:mat===7||mat===12?3:4;
   let atlas=null,uv=null,blendAlpha=0;
   if(windowed&&raw.length===3&&area>55&&Matrix&&depth<4750){
    atlas=textures[2].image?textures[2]:citySheets[mat-17+(twilight>.4?3:0)];uv=raw.map(q=>[(Math.abs(nx)>.65?q[5]:q[3])*atlas.image.width/(mat===19?88:72),-(q[4]-40)*atlas.image.height/96]);blendAlpha=Math.max(.32,.86+.129*twilight-fog*.58);
   }else if(scene&&depth<700&&area>18&&Matrix){
    atlas=textures[mat===1||mat===16?0:mat===15?1:mat===14?2:mat===3||mat===2?3:-1];
    if(atlas?.image&&raw.length===3&&raw.every(q=>q.length===6)){
     const planar=Math.abs(ny)>.67, side=!planar&&Math.abs(nx)>.66, tw=(atlas.image.naturalWidth||atlas.image.width)/atlas.tile, th=(atlas.image.naturalHeight||atlas.image.height)/atlas.tile;
     uv=raw.map(q=>[(side?q[5]:q[3])*tw,(planar?q[5]:q[4])*th]);
     blendAlpha=(.82-Math.min(.82,depth*.00114))*Math.min(1,(area-18)/140);
    }
   }
   const signBias=mat>=21&&mat<=25?[0,5,-1,2,3][mat-21]:0;
   faces.push([depth-(mat===14?27:0)-signBias,poly,mat===7?'rgba(36,23,14,.24)':mat===12?'rgba(43,36,33,.53)':mat===13?'rgba(160,138,109,.18)':mat===11?'rgba(67,62,56,.17)':'rgb('+rgb.join(',')+')',mat,layer,atlas,uv,blendAlpha,faces.length]);
  }
  if(scene){const past=530+vision*Math.max(.20,Math.min(1,.59-viewZ*.55)),ahead=530+vision*Math.max(.20,Math.min(1,.59+viewZ*.55));const start=Math.floor((eye[2]-past)/180),end=Math.floor((eye[2]+ahead)/180);for(let k=start;k<=end;k++)for(const i of o.bins.get(k)||[])push(i);}
  else for(let i=0;i<a.length;i+=30)push(i);
 }
 function finish(){
  const textured=new Set(faces.filter(x=>x[6]&&!x[6].building&&x[7]>=.014).sort((a,b)=>a[0]-b[0]||a[8]-b[8]).slice(0,H89.quality==='high'?540:240).map(x=>x[8]));
  faces.sort((x,y)=>x[4]-y[4]||y[0]-x[0]||x[8]-y[8]);
  for(const [_,p,col,mat,order,asset,uv,blendAlpha,serial] of faces){if(mat>=26&&mat<34){const t=mat-26;ctx.drawImage(canopy,(t%4)*256,(t>>2)*256,256,256,...p);continue}ctx.beginPath();ctx.moveTo(...p[0]);for(let j=1;j<p.length;j++)ctx.lineTo(...p[j]);ctx.closePath();if(mat<35){ctx.fillStyle=col;ctx.fill()}
    if(mat===1||mat===2||mat===3||mat===15||mat===16||mat===20){ctx.strokeStyle=col;ctx.lineWidth=mat===1||mat===16?.76:.85;ctx.stroke();}
    if(asset?.building||textured.has(serial))stampPath(asset,p,uv,blendAlpha);
  }
  Sky89.lens(ctx,sw,sh);
 }
 return {start, mesh, draw, finish};
}
window.TruckWebGL=(canvas,track,colors)=>{
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true});
 const canopy=treeAtlas(),textures=textureAssets(canvas,gl),soft=gl?null:software(canvas,textures,canopy);
 function compile(type,code){let sh=gl.createShader(type);gl.shaderSource(sh,code);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}
 function program(v,f){let p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,v));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
 let skyDusk,leafMap,gp,sp,skyB,attr,ua,uni={},delta,lift,skyMap,skyAspect,skyWeather;
 if(gl){gp=program(geomVS,geomFS);sp=program(skyVS,skyFS);skyB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,skyB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 attr=['aPos','aNorm','aColor','aMat'].map(n=>gl.getAttribLocation(gp,n));ua=gl.getAttribLocation(sp,'a');
 for(const n of ['uVP','uAt','uYaw','uEye','uPixel','uTruck','uBody','uDamage','uHaze','uRain','uDusk',...surfaceAtlas.map(a=>a.uniform)])uni[n]=gl.getUniformLocation(gp,n);
 delta=gl.getUniformLocation(sp,'uD');lift=gl.getUniformLocation(sp,'uLift');
 skyDusk=gl.getUniformLocation(sp,'uDusk');skyAspect=gl.getUniformLocation(sp,'uAspect');skyWeather=gl.getUniformLocation(sp,'uStorm');
 leafMap=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,leafMap);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canopy);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 uni.uLeaves=gl.getUniformLocation(gp,'uLeaves');
 skyMap=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,skyMap);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,Sky89.cache);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 }
 function upload(g,isWorld=false){if(soft)return soft.mesh(g,isWorld);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.a),gl.STATIC_DRAW);return {b,n:g.a.length/10};}
 const world=upload(highway(track),true),outer=upload(landscape(track,false),true),skyline=upload(skylineRelief(track),true),
   oceanMesh=upload(oceanGeometry(),true),aerialTerrain=upload(landscape(track,true),true),outerBelt=upload(landscape(track,true,true),true),extendedRoute=upload(routeBeyond(track),true),airRibbon=upload(scenicRoad(track),true),airstrips=upload(runways(track),true),
   linkedRoads=upload(pavedNetwork(track),true),linkedFromAir=upload(pavedNetwork(track,true),true),
   wings=Array.from({length:21},(_,i)=>upload(cargoWings(i/20))),medWings=Array.from({length:21},(_,i)=>upload(cargoWings(i/20,true))),rigs=rig(soft),cab=upload(rigs.g),trailer=upload(rigs.t),shadow=upload(rigs.s), lamps=upload(rigs.l), dash=upload(interior()),dashWheel=upload(wheelCab());
 const drawShops=Plazas.scene({Geo,M,upload,draw,soft});
 const districts89=Routes89.ids.map(region=>window.HighwayCityScene({Geo,M,grade,track,upload,draw,glyph,soft,region}));
 const landmarkCache=new Map(),amberFlag=upload(rescueBeacon('ffc071')),mintFlag=upload(rescueBeacon('81ffdf')),guidePin=flightPin(canvas);
 const cars=colors.map(s=>[upload(auto(col(s),false)),upload(auto(col(s),true))]);
 const taxiBody=auto(C('ffaf0a'),false);
 taxiBody.box(0,4.83,-.67,2.95,.76,.95,C('fff1a1'),M.light);
 for(const v of [-1,1])taxiBody.box(3.26*v,2.37,-.5,.12,.56,8.1,black);
 const yellowCab=upload(taxiBody);
 const distantCars=[...colors,'#ffb517'].map(paint=>{
  const g=new Geo();g.box(0,1.95,0,6.52,2.72,14,col(paint),M.paint);
  g.box(0,3.91,-.5,5.71,1.49,7.45,C('19354e'),M.glass);
  for(const d of [-1,1]){
   g.box(2.28*d,2.63,7,1.57,.69,.25,C('fff1b9'),M.light);
   g.box(2.28*d,2.63,-7,1.57,.69,.25,C('fb3730'),M.light);
  }
  return upload(g)
 });
 const coaches=['dd8c22','c33d31','ae2537'].map((paint,variant)=>{
  const g=new Geo(),top=variant===2?13:9.8,ivory=C('e4ebe6'),c=C(paint),window=C('162c3f');
  g.box(0,top*.5+.8,0,8.65,top-1.6,34,variant===2?c:ivory,M.paint);
  g.box(0,2.7,0,8.77,2,34.25,c,M.paint);
  g.box(0,top+.39,-1,6.1,.77,23,ivory,M.metal);
  for(const level of variant===2?[6.4,10.8]:[6.8]){
   for(const d of [1,-1]){
    g.box(0,level,d*17.08,8.34,3.45,.18,window,M.glass);
    for(let i=-3;i<=3;i++)g.box(d*4.35,level,i*4.67,.1,3.3,4.29,window,M.glass);
   }
  }
  for(const d of [1,-1]){
   for(const u of [-11,10]){g.cyl(4*d,1.58,u,1.6,1.26,black,M.rubber,0,10);g.cyl(4.65*d,1.58,u,.84,.09,metal,M.metal,0,8)}
   g.box(d*3.5,2.5,17.19,1,.61,.12,C('fff9cf'),M.light);
   g.box(d*3.5,2.5,-17.19,1,.61,.12,C('f44429'),M.light);
  }
  g.box(0,top-.57,17.22,5.8,.61,.14,C('e6b74e'),M.light);
  return upload(g)
 });
 const patrol=upload(auto(C('191c24'),false,true));
 const leftLamp=new Geo(),rightLamp=new Geo();
 leftLamp.box(-1.26,4.86,-1.17,2.48,.31,.79,C('ff2716'),M.light);
 rightLamp.box(1.26,4.86,-1.17,2.48,.31,.79,C('267cff'),M.light);
 const patrolRed=upload(leftLamp),patrolBlue=upload(rightLamp);
 const blink=new Geo();for(const u of [-1,1])blink.box(u*2.1,2.44,-6.97,1.32,.44,.12,C('ff4021'),M.light);
 const tailLight=upload(blink);
 const shard=new Geo(), spark=new Geo(), sm1=new Geo(), sm2=new Geo(), mark=new Geo();
 shard.box(0,0,0,.70,.34,.59,C('554942'),M.metal);spark.box(0,0,0,.13,.17,.31,C('ffc764'),M.light);
 sm1.cyl(0,0,0,1.4,1.07,C('6f665d'),M.smoke,1,7,1.07);sm2.cyl(0,0,0,2.06,1.43,C('7e776c'),M.smoke,1,8,1.24);
 mark.box(0,0,0,.62,.011,7.91,C('343133'),M.skid);
 const debris=upload(shard),ember=upload(spark),smoke1=upload(sm1),smoke2=upload(sm2),skidMark=upload(mark),straight=[0,0,1];
 const jetBase=new Geo(),jetSmall=new Geo(),jetBig=new Geo();
 for(const side of [-1,1]){
   jetBase.cyl(side*3.72,1.87,9,.65,.49,C('4b5a61'),M.metal,1,12);
   jetBase.cyl(side*3.72,1.58,9,.52,.15,C('233239'),M.metal,1,12);
   jetBase.cyl(side*3.72,1.71,-14,.57,.44,C('4b5a61'),M.metal,1,12);
   for(const j of [9,-14]){
    jetSmall.cyl(side*3.72,-.16,j,.07,3.48,C('ff983c'),M.light,1,12,.55);
    jetSmall.cyl(side*3.72,.35,j,.02,2.32,C('fff1ae'),M.light,1,10,.41);
    jetBig.cyl(side*3.72,-1.21,j,.05,5.47,C('ff8b41'),M.light,1,13,.61);
    jetBig.cyl(side*3.72,-.09,j,.018,3.27,C('ffedac'),M.light,1,10,.42);
   }
 }
 const nozzles=upload(jetBase),shortJet=upload(jetSmall),longJet=upload(jetBig);
 const aircraft=tankerPlane(), tankerBody=upload(aircraft.g),tankerBeacon=upload(aircraft.signal),tankerWheels=upload(aircraft.gear),hoseBuffer=gl?.createBuffer();
 const revGeo=new Geo();for(const u of [-1,1])revGeo.box(u*2.45,2.53,-21.56,.61,.34,.065,C('f9f3d5'),M.light);
 const reverseLights=upload(revGeo),gearMeshes=[[-1,1].map(d=>upload(landingGear(d,false))),[-1,1].map(d=>upload(landingGear(d,true))),[-1,1].map(d=>upload(ambulanceWheels(d)))];
 const downward=Array.from({length:7},(_,i)=>upload(downThrust(i/6))),landDust=Array.from({length:3},(_,i)=>upload(touchdownDust(.65+i*.83)));
 const emergency=ambulanceRig(),medBody=upload(emergency.g),medLR=upload(emergency.lr),medLB=upload(emergency.lb),medJet=upload(emergency.jet),medDash=upload(emergency.dash);
 const recoveryRig=heavyRecoveryRig(),rrBody=upload(recoveryRig.g),rrDash=upload(recoveryRig.cabDash),rrLight=upload(recoveryRig.light),rrGear=upload(recoveryRig.gear),
       mainRotor=upload(recoveryRotor(27)),frontRotor=upload(recoveryRotor(20)),stowedMast=upload(rotorMast(1,true)),
       tallMast=upload(rotorMast(1.51)),smallMast=upload(rotorMast(1.14)),rrSites=recoverySiteMeshes();
 const rrSource=upload(rrSites.pad),rrSafe=upload(rrSites.safe),rrLedge=upload(ledgeGround()),rrRock=upload(liftRock()),rrTruckCrane=upload(fieldCrane(true)),rrStage=upload(stagingPad()),rrCrawler=upload(rescueCrawler()),rrDeckCrawler=upload(reducedMesh(rescueCrawler(true),.57)),
       rrCrane=upload(fieldCrane()),rrTender=upload(recoveryTrafficScene()),rrCrates={crane:upload(equipmentCrate('crane')),crawler:upload(equipmentCrate('crawler')),sling:upload(equipmentCrate('sling'))},
       rrObjects={people:upload(recoveryPeople()),truck:upload(recoveryLoadTruck()),cargo:upload(recoveryCargo())};
 const crushedBody=damagedRescueTruck(),ruinedRig=upload(crushedBody),
       flames=Array.from({length:9},(_,i)=>upload(wreckFlare(i))),
       soot=Array.from({length:6},(_,i)=>upload(wreckSmoke(1.12+i*.59,i)));
 const rrRail=upload(railwayTrack()),rrEngine=upload(railRescueCar(true)),rrBoxcar=upload(railRescueCar(false));
 const roverBeaconGeo=new Geo();
 roverBeaconGeo.box(1.57,5.92,-1.03,.74,.25,.74,C('ffd07b'),M.light);
 const rrRoverBeacon=upload(roverBeaconGeo);
 const rrShade=new Geo();rrShade.ellipse(0,.20,0,8.1,21.9,[0,0,0],M.shadow);const rrShadow=upload(rrShade);
 const cargoAnchor={people:3.65,truck:10.55,cargo:3.51};
 const liftAxes=[ [0,10.88,5.44,4.62,.8], [0,14.14,-9.67,5.90,-1] ];
 const rrTripod=[0,12.71,-11.72], clamp01=v=>Math.max(0,Math.min(1,v));
 function bodyAt(w,z,pose,p){
   const [px,py,pz]=p,[a,r,pitch]=pose,ax=px-r*py,ay=py+r*px-pitch*pz,az=pz+pitch*py;
   return [w[0]+ax*Math.cos(a)+az*Math.sin(a),w[1]+ay,z+az*Math.cos(a)-ax*Math.sin(a)];
 }
 function recoveryY(t){return Number.isFinite(t?.y)?t.y:grade(t.z);}
 function wreckPoint(p,origin,a,r,b){
  const [x,y,z]=posedRescuePoint(p,r,b),c=Math.cos(a),s=Math.sin(a);
  return [origin[0]+x*c+z*s,origin[1]+y,origin[2]+z*c-x*s];
 }
 function drawWreck(t,p,a,elapsed,pose=true,burning=true){
  const fire=burning?clamp01(Number(t?.fire)||0):0, damage=clamp01(Number(t?.damage)||0);
  const roll=pose&&Number.isFinite(t?.roll)?t.roll:0, lean=pose&&Number.isFinite(t?.pitch)?t.pitch:0;
  if(Math.abs(roll)+Math.abs(lean)>.002){
   const src=damage>.24?crushedBody:recoveryLoadTruck(),g=new Geo(),v=src.a;
   for(let i=0;i<v.length;i+=10)g.a.push(...posedRescuePoint(v.slice(i,i+3),roll,lean),
     ...posedRescuePoint(v.slice(i+3,i+6),roll,lean,false),...v.slice(i+6,i+10));
   draw(uploadHose(g),...p,a);
  }else draw(damage>.24?ruinedRig:rrObjects.truck,...p,a,0,0,[damage*.62,1,1]);
  if(fire<.06)return;
  const vents=[[1.05,4.6,6.30],[-2.67,3.73,2.80]],count=fire>.46?2:1;
  for(let i=0;i<count;i++){
   const v=wreckPoint(vents[i],p,a,roll,lean);
   draw(flames[Math.floor(elapsed*16+i*3)%flames.length],...v,elapsed*.74+i*2);
  }
  const root=wreckPoint(vents[0],p,a,roll,lean);
  const puffN=Math.floor(3+fire*6), drift=Math.sin(a+.72)*4;
  if(gl){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}
  for(let i=puffN-1;i>=0;i--){
   const life=(elapsed*.98+i/puffN)%1,d=life*life,sz=Math.min(soot.length-1,Math.floor(life*soot.length));
   draw(soot[sz],root[0]+2.4*Math.sin(elapsed*.66+i)*life+d*drift,
      root[1]+4+life*(14+fire*16),root[2]+d*(5+fire*8)+Math.sin(i)*life,elapsed*.31+i);
  }
  if(gl){gl.depthMask(true);gl.disable(gl.BLEND);}
 }
 function shiftScene(t,yaw,lateral,longitudinal){
  return [t.x+Math.cos(yaw)*lateral+Math.sin(yaw)*longitudinal,recoveryY(t)+.28,t.z-Math.sin(yaw)*lateral+Math.cos(yaw)*longitudinal];
 }
 function drawRavinePlant(s,st,wreck,elapsed,close){
  const angle=Math.atan2(wreck.x-st.x,wreck.z-st.z),base=shiftScene(st,angle,21.4,9.4),tow=shiftScene(st,angle,-22.05,-13.1),
        start=[wreck.x,recoveryY(wreck)+.37,wreck.z],drop=shiftScene(st,angle,-10.40,18.6);
  if(close(st))draw(rrTender,...tow,angle-.16);
  let load=start,orientation=angle+.24;
  const lift=s.stage==='craneLift'?clamp01(s.progress||0):s.recovered?1:0, eased=lift*lift*(3-2*lift);
  if(lift>0){
   const v=Math.sin(lift*Math.PI)*(27+Math.min(33,Math.abs(start[1]-drop[1])*.31));
   load=start.map((x,i)=>blend(x,drop[i],eased));load[1]+=v;
   orientation=angle+.24+eased*1.52;
  }
  const aim=lift>0&&lift<1?Math.atan2(load[0]-base[0],load[2]-base[2]):s.recovered?Math.atan2(drop[0]-base[0],drop[2]-base[2]):angle;
  if(s.deployed&&close(st)){
   draw(rrCrane,...base,aim);
   const anchored=s.stage==='crawlerAnchor'?clamp01(s.progress||0):s.stage==='craneLift'||s.recovered?1:0;
   const crawl=shiftScene(st,angle,-10.6+anchored*4.6,-4.5+anchored*18.9);
   draw(rrCrawler,...crawl,angle+(anchored-.5)*.33);
   draw(rrCrates.sling,...shiftScene(st,angle,23,-10.8),angle-.12);
   if(lift>0&&lift<1){
    const tip=[base[0]+Math.sin(aim)*17.08-Math.cos(aim)*1.32,base[1]+24,base[2]+Math.cos(aim)*17.08+Math.sin(aim)*1.32];
    const b=[load[0],load[1]+cargoAnchor.truck,load[2]];
    if(Math.hypot(...sub(tip,b))>.6)draw(uploadHose(winchCable(tip,b)),0,0,0);
   }
  }
  if(Math.hypot(load[0]-wreck.x,load[2]-wreck.z)<240?close(wreck)||close(st):close(st))draw(rrObjects.truck,...load,orientation);
 }
 function drawRecoveryOperation(s,w,z,yaw,roll,pitch,elapsed,lookRange){
  if(!s?.active)return;
  const stages=s.mission?.stages||[],idx=s.stepIndex||0,cur=stages[idx]||null;
  const target=s.target,load=s.load||s.carrying,th=clamp01(s.progress||0),winching=!!(s.winching&&target&&cur);
  const pos=(t)=>[t.x,recoveryY(t)+.37,t.z],close=t=>Math.hypot(t.x-w[0],t.z-z)<lookRange;
  const model=(type,where,a=0)=>{const o=rrObjects[type];if(o)draw(o,...where,a);};
  const st=s.staging||(s.sites||[]).find(t=>t.kind==='staging'),wr=s.wreck||(s.sites||[]).find(t=>t.kind==='wreck');
  const ledge=st?.kind==='ledge'||s.mission?.staging?.kind==='ledge';
  const train=s.mission?.id==='train', railBase=s.mission?.wreck||wr, trainYaw=railBase?.railHeading??0;
  const ravine=!!(st&&wr&&!ledge&&!train);
  if(train&&railBase&&close(railBase)){
   const at=(x,z)=>shiftScene(railBase,trainYaw,x,z);
   draw(rrRail,...at(-18,0),trainYaw);
   draw(rrEngine,...at(-18,-44),trainYaw+.12,0,-.008);
   draw(rrBoxcar,...at(-12,37),trainYaw-.41,.21,-.02);
   draw(rrBoxcar,...at(-25,65),trainYaw+.22,-.08,.014);
  }
  if(ledge&&st&&close(st)){
   const angle=wr?Math.atan2(wr.x-st.x,wr.z-st.z):0;
   draw(rrLedge,st.x,recoveryY(st),st.z,angle);
   const along=(lat,fwd)=>shiftScene(st,angle,lat,fwd);
   const pile=along(-1.7,20),discard=along(-20.7,13.9);
   draw(rrRock,...along(19.9,18.1),angle+.87);
   const moving=s.stage==='clearRocks'&&s.winching&&!s.rocksCleared;
   const u=moving?th:0,slide=clamp01((u-.17)/.65),sw=slide*slide*(3-2*slide);
   const rock=pile.map((v,i)=>blend(v,discard[i],s.rocksCleared?1:sw));
   if(moving)rock[1]+=Math.sin(Math.PI*sw)*14;
   draw(rrRock,...rock,angle+sw*.9);
   if(moving){
    const boom=bodyAt(w,z,[yaw,roll,pitch],[0,1.1,-11.7]);
    const aim=Math.atan2(rock[0]-boom[0],rock[2]-boom[2]);
    draw(rrTruckCrane,...boom,aim);
    const tip=[boom[0]+Math.sin(aim)*17.08-Math.cos(aim)*1.32,boom[1]+24,boom[2]+Math.cos(aim)*17.08+Math.sin(aim)*1.32];
    draw(uploadHose(winchCable(tip,[rock[0],rock[1]+5.3,rock[2]])),0,0,0);
   }
  }
  for(const t of s.sites||[]){
   if(!close(t)||ledge&&(t.kind==='ledge'||t.kind==='wreck')||train&&t.kind==='wreck')continue;
   if(ledge&&t.rough){draw(rrLedge,t.x,recoveryY(t),t.z);continue;}
   const bearing=t.kind==='staging'&&wr?Math.atan2(wr.x-t.x,wr.z-t.z):0;
   draw(t.kind==='staging'?rrStage:t.kind==='wreck'||t.kind==='cargo'?rrSource:rrSafe,t.x,recoveryY(t),t.z,bearing);
  }
  const rover=s.rover;
  if(rover&&Number.isFinite(rover.x)&&Number.isFinite(rover.z)&&close(rover)){
   const heading=Number.isFinite(rover.heading)?rover.heading:0;
   const inMotion=rover.moving?1:0, pose=[rover.x,recoveryY(rover)+.08+inMotion*Math.sin(elapsed*17)*.075,rover.z];
   const incline=Number.isFinite(rover.pitch)?rover.pitch:inMotion*Math.sin(elapsed*6.7)*.023;
   const roll=inMotion*Math.cos(elapsed*8.4)*.027;
   draw(rrCrawler,...pose,heading,roll,incline);
   if(Math.floor(elapsed*(inMotion?6:3))%3!==1)draw(rrRoverBeacon,...pose,heading,roll,incline);
  }
  if(ravine)drawRavinePlant(s,st,wr,elapsed,close);
  for(let j=0;j<stages.length;j++){
   const q=stages[j],t=(ledge||train)&&q.action==='pickup'&&q.load==='truck'&&wr?wr:q.target;if(!t||!close(t)||ravine&&q.load==='truck')continue;
   const objectStillHere=q.action==='pickup'&&(j>idx||(j===idx&&(!winching||th<.44)));
   const objectDeposited=q.action==='drop'&&(j<idx||(j===idx&&winching&&th>=.44));
   if(objectStillHere||objectDeposited){
    const p=pos(t);
    // At a shared shelf the basket and the wreck sit visibly together until each is lifted.
    const shared=q.action==='pickup'&&stages.filter(k=>k.action==='pickup'&&k.target.id===t.id).length>1;
    if(shared&&q.load==='truck')p[2]+=13;
    if(ravine&&q.load==='people'&&q.action==='pickup')p[0]-=8.4;
    if(q.load==='truck'&&wr){
     const a=q.action==='pickup'&&Number.isFinite(wr.heading)?wr.heading:.19;
     if(train)draw(rrBoxcar,...p,q.action==='pickup'?(wr.heading??trainYaw+.44):trainYaw+.14,q.action==='pickup'?.27:0,-.015);
     else drawWreck(wr,p,a,elapsed,q.action==='pickup',q.action==='pickup');
    }else model(q.load,p);
   }
  }
  if(s.ground||!load&&!winching)return;
  const anchor=bodyAt(w,z,[yaw,roll,pitch],rrTripod),cargo=load||cur?.load,hookHeight=train&&cargo==='truck'?13.1:cargoAnchor[cargo]||.44;
  const vertical=Math.min(57,Math.max(9,(w[1]-grade(z))*.46)),sway=.67+Math.min(7,vertical*.042),inAir=[anchor[0]+Math.sin(elapsed*2.1)*sway,Math.max(anchor[1]-vertical,grade(anchor[2])+hookHeight+.4),anchor[2]+Math.cos(elapsed*1.85)*sway*.75];
  let end=inAir,visible=!!load;
  if(winching){
   const pickedWreck=(ledge||train)&&cur.action==='pickup'&&cargo==='truck'&&wr;
   const groundImpact=pos(pickedWreck?wr:target);
   const impact=pickedWreck?wreckPoint([0,hookHeight,.52],groundImpact,wr.heading??(train?trainYaw+.44:.19),wr.roll||(train?.27:0),wr.pitch||0):[groundImpact[0],groundImpact[1]+hookHeight,groundImpact[2]];
   const shared=cur.action==='pickup'&&stages.filter(k=>k.action==='pickup'&&k.target.id===target.id).length>1;
   if(shared&&cargo==='truck')impact[2]+=13;
   if(ravine&&cargo==='people'&&cur.action==='pickup')impact[0]-=8.4;
   const smooth=f=>{const x=clamp01(f);return x*x*(3-2*x);};
   const lerp3=(a,b,f)=>a.map((d,i)=>blend(d,b[i],f));
   if(cur.action==='pickup'){
    if(th<.44){end=lerp3(anchor,impact,smooth(th/.44));visible=false;}
    else{end=lerp3(impact,inAir,smooth((th-.44)/.56));visible=true;}
   }else{
    if(th<.44){end=lerp3(inAir,impact,smooth(th/.44));visible=true;}
    else{end=lerp3(impact,anchor,smooth((th-.44)/.56));visible=false;}
   }
  }
  if(Math.hypot(...sub(anchor,end))>.6)draw(uploadHose(winchCable(anchor,end)),0,0,0);
  if(visible){
   const p=[end[0],end[1]-hookHeight,end[2]],a=yaw*.26+Math.sin(elapsed*1.21)*.08;
   if(cargo==='truck'&&train)draw(rrBoxcar,...p,a);
   else if(cargo==='truck'&&wr)drawWreck(wr,p,a,elapsed,false,false);else model(cargo,p,a);
  }
 }
 function uploadHose(g){if(soft)return soft.mesh(g,false);gl.bindBuffer(gl.ARRAY_BUFFER,hoseBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.a),gl.DYNAMIC_DRAW);return {b:hoseBuffer,n:g.a.length/10};}


 function draw(o,x,y,z,a=0,roll=0,pitch=0,dmg=straight){if(soft){soft.draw(o,x,y,z,a,roll,pitch,dmg);return;}gl.bindBuffer(gl.ARRAY_BUFFER,o.b);for(let i=0;i<4;i++){gl.enableVertexAttribArray(attr[i]);gl.vertexAttribPointer(attr[i],i===3?1:3,gl.FLOAT,false,40,12*i);}gl.uniform3f(uni.uAt,x,y,z);gl.uniform2f(uni.uYaw,Math.sin(a),Math.cos(a));gl.uniform2f(uni.uBody,roll,pitch);gl.uniform3f(uni.uDamage,...dmg);gl.drawArrays(gl.TRIANGLES,0,o.n);}
 function drawLandingGear(amount,x,y,z,a,roll,pitch,mode,dmg){
  if(amount<.035)return;
  const retract=1-amount,t=Math.min(1,retract*1.08),sin=Math.sin(a),cos=Math.cos(a),raise=t*(mode===2?2.46:mode?4.17:3.39);
  for(const i of [0,1]){
   const dx=(i===0?1:-1)*t*(mode===2?1.25:mode?1.45:1.18), dz=t*(mode===2?-.75:mode?1.4:-1.75);
   const tx=dx-roll*raise,ty=raise+roll*dx-pitch*dz,tz=dz+pitch*raise;
   draw(gearMeshes[mode][i],x+tx*cos+tz*sin,y+ty,z+tz*cos-tx*sin,a,roll,pitch,dmg);
  }
 }
 let sway=0,pitch=0,tYaw=0,camYaw=0,wide=0,airCam=0,aerialLOD=false,winchCam=0,rotorSpin=0,rotorDeploy=0,craneCam=0;
 const render=(state)=>{
  if(gl&&gl.isContextLost())throw new Error('Graphics context lost');
  const {z,x,car,view,speed,steer,elapsed,dt,braking,incident,flight}=state, height=Number.isFinite(state.altitude)?Math.max(0,state.altitude):flight?.alt||0, groundY=grade(z),trackX=track(z)+x;
  const recovery=!!state.recovery, winch=recovery?state.winch:null, ambulance=!recovery&&!!state.ambulance, siren=ambulance&&!!state.emergencySiren;
  const rpm=clamp01(state.rotor||0);
  rotorDeploy+=((rpm>.02?1:0)-rotorDeploy)*Math.min(1,dt*4.5);
  rotorSpin=(rotorSpin+(rpm>.006?(rpm*23+rpm*rpm*8)*dt:0))%TAU;
  const zoomWinch=Number(recovery&&!!(winch?.winching||winch?.load||rpm>.33&&Math.abs(speed)<20));
  winchCam+=(zoomWinch-winchCam)*Math.min(1,dt*3.4);
  const touchdown=Number.isFinite(state.touchdown)?Math.max(0,Math.min(1,state.touchdown)):0;
  const force=Number.isFinite(state.touchdownForce)?Math.max(0,Math.min(1,state.touchdownForce)):.48;
  const emergencyLanding=ambulance&&Number.isFinite(state.emergencyLanding)?Math.max(0,Math.min(1,state.emergencyLanding)):0;
  const overTarmac=airfields().some(r=>Math.abs(r.x-trackX)<r.half&&z>=r.from&&z<=r.to);
  const onSharedRoad=Number.isFinite(state.roadGroundY),roadY=onSharedRoad?state.roadGroundY:groundY;
  const runwayLift=overTarmac&&!onSharedRoad?Math.max(0,1-height/7)*.74:0,g=roadY+height+runwayLift;
  const gearExtended=Number.isFinite(state.gearExtended)?Math.min(1,Math.max(0,state.gearExtended)):1;
  const localSlope=s=>(grade(s+3)-grade(s-3))/6;
  const flightRaised=height>4&&(state.airborne!==false),skyFlight=!!state.freeFlight&&flightRaised;
  aerialLOD=flightRaised&&height>(aerialLOD?137:185);
  const bank=flightRaised?Math.max(-.23,Math.min(.23,(Number.isFinite(state.bank)?state.bank:-steer*.16))):0;
  const slope=flightRaised?0:Number.isFinite(state.roadSlope)?state.roadSlope:localSlope(z),yaw=state.yaw??Math.atan((track(z+4)-track(z-4))/8);
  const speedK=Math.min(1.35,Math.abs(speed)/70), wingAmount=Math.max(0,Math.min(1,state.wing??(flightRaised?1:0)));
  const wingIndex=Math.round(wingAmount*(wings.length-1));
  const targetPitch=flightRaised?(Number.isFinite(state.pitch)?-state.pitch:Math.max(-.13,Math.min(.13,-(flight?.vertical||0)*.0034))):(-slope+(braking?.038:0)+touchdown*force*.047);
  sway+=((flightRaised?bank:steer*-.042*speedK)-sway)*Math.min(1,dt*5.6);
  pitch+=(targetPitch-pitch)*Math.min(1,dt*4.2);
  const angular=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  if(Number.isFinite(state.trailerYaw))tYaw=state.trailerYaw;else tYaw+=angular(yaw,tYaw)*Math.min(1,dt*(flightRaised?4:2.35));
  const craneView=recovery&&view!==1&&(winch?.stage==='clearRocks'||winch?.stage==='craneLift')&&winch?.winching&&Number.isFinite(winch?.wreck?.x);
  craneCam+=(Number(craneView)-craneCam)*Math.min(1,dt*2.3);
  const wantedYaw=craneView?Math.atan2(winch.wreck.x-trackX,winch.wreck.z-z):yaw+(view===1?0:H89.angle+(height<6?Plazas.look(trackX,z,speed,yaw):0));
  if(elapsed<.18&&(City401.inGrid(z)||Plazas.road(trackX,z)))camYaw=wantedYaw;
  camYaw+=angular(wantedYaw,camYaw)*Math.min(1,dt*(flightRaised?3.8:5));
  const tankerBase=airfields().find(r=>r.tanker);
  const parkedTanker=tankerBase?{x:tankerBase.x+tankerBase.half+116,y:grade(tankerBase.from+420)+4.4,z:tankerBase.from+420,yaw:Math.PI/2,pitch:0,phase:'parked'}:null;
  const tanker=flight?.tanker??parkedTanker;
  const tankGap=tanker?Math.hypot(tanker.x-trackX,tanker.z-z):Infinity;
  const tankerClose=!!flight?.tanker?.serving&&tankGap<410;
  wide+=(Number(tankerClose)-wide)*Math.min(1,dt*3.0);
  airCam+=(Number(flightRaised)-airCam)*Math.min(1,dt*2.7);
  const airborneHaze=flightRaised?Math.min(1,.55+height/900):0;
  const sin=Math.sin(camYaw),cos=Math.cos(camYaw), cabView=view===1&&!tankerClose, shock=(incident?.shake||0), bob=Math.sin(elapsed*54)*shock*.54+Math.sin(elapsed*26)*.016*speedK+(!flightRaised&&!onSharedRoad&&Math.abs(x)>width(z)?Math.sin(elapsed*42)*.077:0);
  const settle=1-touchdown, touchdownDip=touchdown>0?force*.64*(1-Math.exp(-settle*31))*Math.exp(-settle*7):0;
  let eyep,target,fov;
  if(cabView){
   const lookDown=flightRaised?Math.min(15,height*.006):0;
   const seat=ambulance?4.8:recovery?7.95:18.2;
   eyep=[trackX+seat*sin-1.91*cos,g+(ambulance?6.7:recovery?9.17:8.89)+seat*slope+bob-touchdownDip*.52,z+seat*cos+1.91*sin];target=[eyep[0]+sin*87,eyep[1]+slope*87-4.9-lookDown,eyep[2]+cos*87];fov=1.15+airCam*.07;
  }else{
   const dist=blend((ambulance?35:recovery?48:61+Math.max(0,1-canvas.width/canvas.height)*25)+Math.abs(speed)*.066,(ambulance?56:recovery?71:76)+Math.min(730,Math.abs(speed))*.038,airCam)+wide*48+winchCam*26;
   const beside=(ambulance?3.6:recovery?7.2:10.5)+wide*14+airCam*5+winchCam*8, aimDist=(ambulance?26:38)+wide*17+airCam*18-winchCam*17+craneCam*16;
   eyep=[trackX-dist*sin-beside*cos,g+(ambulance?14.7:recovery?19.5:20.6)+21*-slope+wide*10+airCam*15+winchCam*4-touchdownDip,z-dist*cos+beside*sin];
   const pit=winch?.wreck&&Number.isFinite(winch.wreck.y)?Math.max(0,g-winch.wreck.y):0;
   target=[trackX+sin*aimDist,g+6+(City401.inValley(z)&&!flightRaised?6.8:0)+37*slope-Math.min(61,height*.060)*(1-wide*.52)+wide*32-winchCam*Math.min(49,height*.49)-craneCam*Math.min(24,pit*.47),z+cos*aimDist];fov=1.01+wide*.14+airCam*.11+Math.min(.07,Math.abs(speed)*.00082);
  }
  const matrix=vp(eyep,target,canvas.width/canvas.height,fov,cabView?sway*.7+Math.sin(elapsed*39)*shock*.023:sway*(flightRaised?.36:.23)+Math.sin(elapsed*43)*shock*.024,flightRaised?31000:5800,cabView?.21:flightRaised?6.2:1.15),
   phase=camYaw,elev=slope*.42+(cabView?.035:-.083);
  const compatibilitySight=flightRaised?Math.min(21500,4650+height*3.6):City401.inValley(z)?4450:4050;
  if(soft)soft.start(matrix,eyep,phase,elev,airborneHaze,compatibilitySight,Math.cos(camYaw));
  else {
   gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.disable(gl.DEPTH_TEST);gl.useProgram(sp);gl.bindBuffer(gl.ARRAY_BUFFER,skyB);gl.enableVertexAttribArray(ua);gl.vertexAttribPointer(ua,2,gl.FLOAT,false,0,0);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,skyMap);
   gl.uniform1f(skyDusk,H89.urbanLight(z));gl.uniform1f(skyAspect,canvas.width/canvas.height);gl.uniform1f(skyWeather,state.storm||0);
   gl.uniform1f(delta,phase);gl.uniform1f(lift,elev);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.enable(gl.DEPTH_TEST);gl.useProgram(gp);gl.uniform1f(uni.uDusk,H89.urbanLight(z));gl.uniformMatrix4fv(uni.uVP,false,matrix);gl.uniform3f(uni.uEye,...eyep);gl.uniform2f(uni.uPixel,1/canvas.width,1/canvas.height);
   gl.uniform4f(uni.uTruck,trackX,z,Math.sin(tYaw),Math.cos(tYaw));gl.uniform1f(uni.uHaze,airborneHaze);gl.uniform1f(uni.uRain,state.storm||0);
   gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,leafMap);gl.uniform1i(uni.uLeaves,4);
   for(const item of textures){gl.activeTexture(gl.TEXTURE0+item.index);gl.bindTexture(gl.TEXTURE_2D,item.texture);gl.uniform1i(uni[item.uniform],item.index);}
  }
  if(flightRaised||Math.abs(x)>1400||z>17300)draw(outer,0,0,0);
  draw(skyline,0,0,0);
  // Exclusive terrain and road representations avoid coplanar triangles and flashing at a seam.
  if(aerialLOD){draw(aerialTerrain,0,0,0);draw(airRibbon,0,0,0);}
  else {draw(world,0,0,0);
    if(flightRaised||z>15800||z<800){draw(outerBelt,0,0,0);draw(extendedRoute,0,0,0);}
  }
  if(oceanMesh.n!==0&&z>31200&&z<52600)draw(oceanMesh,0,0,0);
  draw(airstrips,0,0,0);
  for(const scene of districts89)scene(trackX,z,camYaw,height,elapsed);drawShops(trackX,z);
  const bridgeVan=state.bridge?.disabledTruck;
  if(bridgeVan&&Math.hypot(bridgeVan.x-trackX,bridgeVan.z-z)<2200){
   const angle=Math.atan2(track(bridgeVan.z+4)-track(bridgeVan.z-4),8);
   draw(cars[2][1],bridgeVan.x,bridgeVan.y,bridgeVan.z,angle);
   if(Math.floor(elapsed*3)%2===0)draw(tailLight,bridgeVan.x,bridgeVan.y,bridgeVan.z,angle);
  }else if(state.bridge?.towing){
   const sin=Math.sin(yaw),cos=Math.cos(yaw),zz=z-42*cos,xx=trackX-42*sin,gy=grade(zz)+.27;
   draw(cars[2][1],xx,gy,zz,yaw);
   draw(uploadHose(winchCable([trackX-sin*16,g+2.7,z-cos*16],[xx+sin*8,gy+2.1,zz+cos*8])),0,0,0);
  }
  draw(aerialLOD?linkedFromAir:linkedRoads,0,0,0);
  const mission=state.missionTarget||(winch?.target?{...winch.target,half:30,from:winch.target.z-410,incident:winch.action==='pickup'}:null);
  if(mission&&Number.isFinite(mission.x)){
   const position=state.missionTargetZ??(recovery?winch?.target?.z:undefined)??mission.pickupZ??mission.handoffZ??mission.from+410,sep=Math.hypot(trackX-mission.x,z-position);
   if(Number.isFinite(position)&&sep<16000){
    const groundMarker=Number.isFinite(mission.y);
    if(!recovery&&!groundMarker){
     const key=mission.id+':'+position;let shape=landmarkCache.get(key);
     if(!shape){shape=upload(missionStopGeometry(mission,position),true);landmarkCache.set(key,shape);}
     draw(shape,0,0,0);
    }
    const flag=mission.incident||winch?.action==='pickup'?amberFlag:mintFlag;
    if(recovery?sep>86||height>105:sep>29||height>6)draw(flag,mission.x,(groundMarker?mission.y:grade(position))+Math.sin(elapsed*3)*3.3,position,elapsed*.43);
    guidePin(matrix,mission,position,state.missionLabel||(recovery?'RECOVERY':undefined),trackX,z,recovery?sep>55||height>85:sep>27||height>6,state.approachDirection);
   }else guidePin(matrix,null,0,'',trackX,z,false);
  }else guidePin(matrix,null,0,'',trackX,z,false);
  if(gl){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}
  if((Math.abs(x)<width(z)-.3||height>1||overTarmac||onSharedRoad)&&height<220){draw(recovery?rrShadow:shadow,trackX+.16,roadY+(onSharedRoad?.165:overTarmac?.806:.066),z-3.9,recovery?yaw:tYaw,0,-slope);}
  for(const s of incident?.skid||[])if(s.z>z-60&&s.z<z+400)draw(skidMark,track(s.z)+s.x,grade(s.z)+.066,s.z,s.angle,0,-localSlope(s.z));
  if(gl){gl.depthMask(true);gl.disable(gl.BLEND);}
  for(const c of car||[]){if(height>660||Math.hypot(c.z-z,track(c.z)+c.x-trackX)>(soft?870:1600))continue;
   if(soft){
    const dx=track(c.z)+c.x-eyep[0],dz=c.z-eyep[2],depth=dx*sin+dz*cos;
    if(depth < -24||Math.abs(dx*cos-dz*sin)>depth*canvas.width/canvas.height*.74+70+height)continue;
   }const angle=c.cityAngle??Math.atan((track(c.z+6)-track(c.z-6))/12);
   const j=colors.indexOf(c.color),a=angle+(c.dir<0?PI:0)+(c.spin||0), wx=track(c.z)+c.x,wy=c.roadY??grade(c.z)+.035;
   const region=Routes89.index(wx,c.z),taxi=c.taxi&&region<0,far=c.cityAngle!=null&&Math.hypot(c.z-z,wx-trackX)>(soft?164:510);
   const model=c.bus?coaches[region+1]:far?distantCars[taxi?colors.length:Math.max(0,j)]:taxi?yellowCab:cars[j<0?0:j][c.truck?1:0];
   draw(model,wx,wy,c.z,a,(c.twirl||0)*.045,-localSlope(c.z)*c.dir,[c.damage||0,c.bend||0,c.crumple||-1]);
   if(c.brake&&!c.bus&&!c.truck&&!c.damage)draw(tailLight,wx,wy,c.z,a,0,-localSlope(c.z)*c.dir);}
  const p=incident?.police;
  if(p&&height<660&&Math.abs(p.z-z)<850){
   const angle=Math.atan((track(p.z+6)-track(p.z-6))/12)+p.angle, h=p.roadY??grade(p.z)+.035,xx=track(p.z)+p.x;
   draw(patrol,xx,h,p.z,angle,0,-localSlope(p.z)*p.dir);
   if(p.active){const phase=Math.floor(elapsed*10)%8;if(phase===0||phase===2||phase===6)draw(patrolRed,xx,h,p.z,angle,0,-localSlope(p.z)*p.dir);if(phase===1||phase===3||phase===5)draw(patrolBlue,xx,h,p.z,angle,0,-localSlope(p.z)*p.dir);}
  }
  for(const p of incident?.particles||[]){
   if(Math.abs(p.z-z)>380||p.kind==='smoke')continue;
   draw(p.kind==='spark'?ember:debris,p.x,p.y,p.z,elapsed*9+p.z,elapsed*.22,p.life*.19);
  }
  if(tanker&&tankGap<7000){
   const {x:tx,y:ty,z:tz,yaw:tyaw,pitch:tpitch}=tanker;
   const offset=['climb','intercept','clear','return'].includes(tanker.phase)?Math.sin(elapsed*1.45)*.029:0;
   draw(tankerBody,tx,ty,tz,tyaw,offset,tpitch??0);
   if(ty-grade(tz)<40)draw(tankerWheels,tx,ty,tz,tyaw,offset,tpitch??0);
   if(tanker.phase!=='parked'&&(tanker.connected||Math.floor(elapsed*3)%2===0))draw(tankerBeacon,tx,ty,tz,tyaw,offset,tpitch??0);
   if(tanker.connected){
    const port=ambulance?2.5:recovery?4.8:14;
    const a=[tx-Math.sin(tyaw)*5,ty-3.74,tz-Math.cos(tyaw)*5],b=[trackX+Math.sin(yaw)*port+Math.cos(yaw)*2.6,g+(ambulance?9.2:recovery?10.2:10.4),z+Math.cos(yaw)*port-Math.sin(yaw)*2.6];
    draw(uploadHose(hoseGeo(a,b,elapsed)),0,0,0);
   }
  }
  if(recovery){
   const y0=g+.065+bob, rRoll=sway*(rpm>.22?.56:.95), damage=[incident?.dent||0,incident?.side||1,1];
   const bodyPos=[trackX,y0];
   drawRecoveryOperation(winch,bodyPos,z,yaw,rRoll,pitch,elapsed,flightRaised?6400:2100);
   if(cabView)draw(rrDash,trackX,y0,z,yaw,rRoll,pitch);
   else{
    draw(rrGear,trackX,y0,z,yaw,rRoll,pitch,damage);
    draw(rrBody,trackX,y0,z,yaw,rRoll,pitch,damage);
    if(Array.isArray(winch?.equipment)){
     for(const [kind,x,py,pz] of [['crane',0,6.27,-13.9],['crawler',.59,5.82,-8.45],['sling',-.51,6.27,-3.04]]){
      if(!winch.equipment.includes(kind))continue;
      if(kind==='crawler'?!!winch.rover||!!winch.deployed&&winch.staging?.kind!=='ledge':
         !!winch.deployed||kind==='crane'&&winch.stage==='clearRocks'&&winch.winching)continue;
      const cargo=kind==='crawler'?rrDeckCrawler:rrCrates[kind];
      draw(cargo,...bodyAt(bodyPos,z,[yaw,rRoll,pitch],[x,py,pz]),yaw,rRoll,pitch);
     }
    }
    if((state.roadsterLaunch||state.roadster&&flightRaised)&&Math.floor(elapsed*25)%4!==3)draw(Math.floor(elapsed*23)%3?longJet:shortJet,trackX,y0+2.10,z,yaw,rRoll,pitch);
    if(Math.floor(elapsed*6)%3!==1)draw(rrLight,trackX,y0,z,yaw,rRoll,pitch,damage);
    for(let j=0;j<liftAxes.length;j++){
     const [ax,ay,az,lift,spin]=liftAxes[j];
     const mast=bodyAt(bodyPos,z,[yaw,rRoll,pitch],[ax,ay,az]);
     if(rotorDeploy>.025){
      draw(j===0?smallMast:tallMast,...mast,yaw,rRoll,pitch);
      const ySpin=ay+blend(3.16,lift,rotorDeploy),blade=bodyAt(bodyPos,z,[yaw,rRoll,pitch],[ax,ySpin,az]);
      draw(j===0?frontRotor:mainRotor,...blade,yaw+rotorSpin*spin+(j===0?.48:0),rRoll*.24,pitch*.29);
     }else draw(stowedMast,...mast,yaw,rRoll,pitch);
    }
   }
  }
  else if(cabView&&ambulance)draw(medDash,trackX,g+bob,z,yaw,sway,flightRaised?pitch:-slope);
  else if(ambulance){
   const py=g+.069+bob-touchdown*force*.48, gearRoll=sway*(flightRaised?.96:.7), damage=[incident?.dent||0,incident?.side||1,1];
   drawLandingGear(gearExtended,trackX,py+touchdown*force*.41,z,yaw,gearRoll,pitch,2,damage);
   if(emergencyLanding>.015&&height>.74){
    const index=Math.min(6,Math.max(0,Math.round(Math.min(emergencyLanding,height/13)*6+Math.sin(elapsed*44)*.45)));
    draw(downward[index],trackX,py,z,yaw,gearRoll,pitch);
   }
   draw(medWings[wingIndex],trackX,py,z,yaw,gearRoll,pitch);
   if(flightRaised&&wingAmount>.34)draw(medJet,trackX,py,z,yaw,sway,pitch);
   draw(medBody,trackX,py,z,yaw,sway,pitch,damage);
   if(siren){const n=Math.floor(elapsed*7)%5;if(n===0||n===1||n===3)draw(medLR,trackX,py,z,yaw,sway,pitch,damage);
   if(n===1||n===2||n===4)draw(medLB,trackX,py,z,yaw,sway,pitch,damage);}
  }
  else if(cabView){draw(dash,trackX,g+bob,z,yaw,sway,flightRaised?pitch:-slope);draw(dashWheel,trackX,g+bob,z,yaw,sway*.45+steer*.017,flightRaised?pitch:-slope);}
  else {
   draw(nozzles,trackX,g+.075+bob,z,yaw,sway,pitch);
   if(state.roadsterLaunch||(flight?.active||flightRaised&&wingAmount>.32)&&height>.8)draw(Math.floor(elapsed*23)%3?longJet:shortJet,trackX,g+.15+bob,z,yaw,sway,pitch);
   const cabDmg=[incident?.dent||0,incident?.side||1,1],trailerDmg=[(incident?.dent||0)*.25,incident?.side||1,-1];
   drawLandingGear(gearExtended,trackX,g+.075+bob-touchdownDip*.48,z,yaw,sway,pitch,0,cabDmg);
   draw(cab,trackX,g+.075+bob-touchdownDip*.65,z,yaw,sway,pitch,cabDmg);
   const trailerPitch=flightRaised?pitch:-slope, trailerRoll=sway*(flightRaised?.96:.7);
   if(wingIndex>0||flightRaised)draw(wings[wingIndex],trackX,g+.06+bob,z,tYaw,trailerRoll,trailerPitch);
   drawLandingGear(gearExtended,trackX,g+.06+bob,z,tYaw,trailerRoll,trailerPitch,1,trailerDmg);
   draw(trailer,trackX,g+.06+bob,z,tYaw,trailerRoll,trailerPitch,trailerDmg); if(braking)draw(lamps,trackX,g+.06+bob,z,tYaw,trailerRoll,trailerPitch);if(state.reversing)draw(reverseLights,trackX,g+.06+bob,z,tYaw,trailerRoll,trailerPitch);
  }
 if(!recovery&&!cabView&&rotorDeploy>.035){
  const base=[trackX,g+.075+bob],pose=[yaw,sway,pitch];
  const [baseY,baseZ]=ambulance?[10.32,.30]:[11.18,11.1];
  const mast=bodyAt(base,z,pose,[0,baseY,baseZ]);
  const blade=bodyAt(base,z,pose,[0,baseY+3.68,baseZ]);
  if(rotorDeploy>.48)draw(smallMast,...mast,yaw,sway,pitch);
  else draw(stowedMast,...mast,yaw,sway,pitch);
  if(rotorDeploy>.48)draw(ambulance?frontRotor:mainRotor,...blade,yaw+rotorSpin,sway*.24,pitch*.24);
 }
 const fumes=(incident?.particles||[]).filter(p=>p.kind==='smoke'&&Math.abs(p.z-z)<350).sort((a,b)=>Math.abs(b.z-z)-Math.abs(a.z-z));
 if(fumes.length){if(gl){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}
 for(const p of fumes)draw(p.life>p.max*.57?smoke1:smoke2,p.x,p.y,p.z,p.life*.63+p.z);
 if(gl){gl.depthMask(true);gl.disable(gl.BLEND);}}
 if(ambulance&&(touchdown>.09||emergencyLanding>.12&&height<12)){
   if(gl){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}
   const puff=touchdown>.09?Math.max(0,1-touchdown):.35, count=force>.52?7:4;
   for(let i=0;i<count;i++){
    const ang=i*TAU/count+yaw, spread=(2+force*3)+(puff*11+Math.sin(elapsed*6+i)*1.32)*force;
    const xx=trackX+Math.cos(ang)*spread,zz=z+Math.sin(ang)*spread-2.4;
    draw(landDust[Math.min(2,Math.floor(puff*3+force*.5))],xx,grade(zz)+(overTarmac?.79:.12)+puff*.66,zz,ang);
   }
   if(gl){gl.depthMask(true);gl.disable(gl.BLEND);}
 }
 if(soft)soft.finish();
 };
 render.mode=gl?'WEBGL · 3D':'3D · COMPATIBILITY MODE';
 return render;
};
window.TruckGrade=grade;
window.TruckRoadWidth=width;
window.TruckRoadY=z=>grade(z)+.042;
})();
