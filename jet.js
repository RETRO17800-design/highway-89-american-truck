// Units are feet, seconds and knots. Local +Z is the northeast runway axis.
const strips=[['05','23',11120,200,-3100,0,0],['06L','24R',9697,197,3200,-540,0],['06R','24L',9000,197,4080,-850,0],['15L','33R',11050,200,220,3690,1],['15R','33L',9088,197,470,-3250,1]];
const rad=Math.PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),kn=6076.11549/3600;
function runway(i){
 const [a,b,L,w,x,z,c]=strips[i>>1],h=c*Math.PI/2+(i%2)*Math.PI;
 return {id:i%2?b:a,L,w,x,z,h,loc:(s,t=0)=>[x+Math.sin(h)*(s-L/2)+Math.cos(h)*t,z+Math.cos(h)*(s-L/2)-Math.sin(h)*t],
 coords:(X,Z)=>[(X-x)*Math.sin(h)+(Z-z)*Math.cos(h)+L/2,(X-x)*Math.cos(h)-(Z-z)*Math.sin(h)]};
}
function jet(i,final){
 const r=runway(i),[x,z]=r.loc(final?-6076:140);
 return {r,x,z,h:r.h,v:final?145:0,y:final?370:0,vs:final?-12:0,p:final?1:0,bank:0,power:final?.31:0,gear:true,flap:final?2:1,air:final,final,roll:false,end:'',auto:true,time:0}
}
function step(j,k,dt){
 if(j.end)return;
 const [s,l]=j.r.coords(j.x,j.z),turn=+k.has('d')-k.has('a'),pitch=+k.has('q')-k.has('z'),brake=k.has(' ');
 j.time+=dt;
 if(!j.roll)j.power=clamp(j.power+dt*.46*(+k.has('w')-k.has('s')),0,1);
 if(brake&&!j.air)j.power=0;
 const V=j.v*kn;
 if(!j.air){
  j.h+=turn*dt*Math.min(.38,V/103)*clamp(1-j.v/155,.06,1);
  j.v=Math.max(0,j.v+dt*(j.power*6.2-.32-j.v*j.v*.000041-(brake?9:0)-(j.roll?1:0)));
  const target=!j.roll&&j.v>133&&(pitch>0||j.auto&&j.v>=145)?11:0;
  j.p+=clamp(target-j.p,-dt*3,dt*3);
  if(j.p>=6&&j.v>=(j.flap?145:165)){j.air=true;j.vs=7}
  if(j.roll&&j.v<1){j.v=0;j.end='Landing complete · stopped on '+j.r.id}
  if((s>j.r.L||Math.abs(l)>j.r.w/2||s<0)&&!j.air)j.end='Runway excursion · choose Takeoff or Final approach to retry';
 }else{
  if(j.auto&&j.final){
   j.gear=true;j.flap=2;
   j.power=j.y<25?0:clamp(.22+(145-j.v)*.025,0,.85);
   const e=Math.atan2(Math.sin(j.h-j.r.h),Math.cos(j.h-j.r.h));
   j.bank+=clamp(clamp(-e*130-l*.073,-20,20)-j.bank,-20*dt,20*dt);
   j.vs+=clamp(clamp(((920-s)*.0524-j.y)*.55-V*.0524,-24,j.y<25?-2:8)-j.vs,-8*dt,8*dt);
   if(j.y<27)j.vs=Math.max(j.vs,-3-j.y*.34);
   j.p+=(j.y<30?5-j.p:1-j.p)*dt*2;
  }else{
   j.bank+=clamp(turn*32-j.bank,-dt*21,dt*21);
   j.p=clamp(j.p+pitch*dt*5,-13,18);
   const stall=(j.flap===2?108:j.flap?119:130)/Math.sqrt(Math.cos(j.bank*rad));
   const rate=V*Math.sin((j.p-2)*rad)-Math.max(0,stall-j.v)*2.6;
   j.vs+=(rate-j.vs)*dt*1.24;
   if(j.auto&&j.y>110){j.gear=false;if(j.v>175)j.flap=0}
  }
  j.h+=32.174*Math.tan(j.bank*rad)/Math.max(70,V)*dt;
  j.v=clamp(j.v+dt*(6.4*j.power-.5-j.v*j.v*.000035-.52*j.gear-.38*j.flap-16*j.vs/Math.max(V,90)),65,485);
  j.y=Math.max(0,j.y+j.vs*dt);
  if(j.y===0){
   const hit=Array.from({length:strips.length*2},(_,i)=>runway(i)).find(r=>{const [u,t]=r.coords(j.x,j.z);return u>=0&&u<=r.L&&Math.abs(t)<r.w/2&&Math.cos(j.h-r.h)>.965});
   if(!hit||!j.gear||j.vs< -15||Math.abs(j.bank)>9||j.v>185)j.end='Missed landing · try Final approach again';
   else {j.r=hit;j.air=false;j.roll=true;j.vs=0;j.power=0;j.bank=0}
  }
 }
 j.x+=V*Math.sin(j.h)*dt;j.z+=V*Math.cos(j.h)*dt;
}
