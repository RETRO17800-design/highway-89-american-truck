/* Highway traffic, work zones, damage and patrol response. */
(() => {
'use strict';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), blend=(a,b,t)=>a+(b-a)*t;
const pseud=n=>{const x=Math.sin(n*127.17+31)*43758.53;return x-Math.floor(x)};
const zones=[
 {start:1750,end:2570,label:'ROADWORK · 25 MPH',slow:25,barrier:1},
 {start:4110,end:4830,label:'BLIND BENDS · 30 MPH',slow:30,barrier:2},
 {start:5950,end:6890,label:'BUSY JUNCTION · 25 MPH',slow:25,barrier:0},
 {start:9700,end:11650,label:'NARROW ROCKCUT · 22 MPH',slow:22,barrier:3},
 {start:11650,end:12650,label:'SWITCHBACKS · 18 MPH',slow:18,barrier:3},
 {start:12650,end:14100,label:'STEEP DESCENT · ENGINE BRAKE',slow:22,barrier:3},
 {start:14100,end:15100,label:'BLIND RIDGE · 20 MPH',slow:20,barrier:3}
];
const zoneAt=z=>zones.find(j=>z>=j.start&&z<=j.end);
window.TruckHazards=zones;
window.TruckIncidents=(colors,track,grade)=>{
 let cars=[], particles=[], skid=[], police=null, dispatch=null, wreck=0, condition=100, dent=0, cargoDamage=0, side=1, lastCrash=null, shake=0, slide=0, scrape=0, clock=0, sinceSmoke=0, previousZ=-1;
 // NPC wheel/body envelopes share the painted road profile.
 const city=window.City401;
 let locals=[],placed=false;
 const widthAt=z=>Math.max(6,window.TruckRoadWidth?.(z)??window.HighwayMountain?.width(z)??12.6);
 const roadY=z=>window.TruckRoadY?.(z)??(grade(z)+.040);
 function envelope(z,truck){
  const l=truck?11:7, left=track(z-l), center=track(z), right=track(z+l);
  const slope=(right-left)/(2*l), bend=Math.abs((right+left)*.5-center);
  const tire=(truck?4.12:3.26)*Math.hypot(1,slope);
  return Math.max(.9,Math.min(widthAt(z-l),widthAt(z),widthAt(z+l))-tire-bend-.37);
 }
 const laneAt=(z,dir,truck,outer=false,id=0)=>{
  if(z>=29600&&z<=34600&&!outer)return 7*dir;
  const w=widthAt(z),blend=clamp((w-12.6)/16.4,0,1);
  const offset=reserved&&!reserved.dir&&!reserved.region&&dir===1&&z>=20200?7:6.15+blend*((id%2||truck)?15:.9);
  return dir*(outer?envelope(z,truck):Math.min(offset,envelope(z,truck)));
 };
 function fit(c){const room=envelope(c.z,c.truck);c.x=clamp(c.x,-room,room);c.roadY=roadY(c.z);}
 // Distances are world feet; speeds exposed to the game are mph.
 const mph=1.467;
 const brakingLimit=(lead,gap,decel=11)=>Math.sqrt(lead*lead+2*decel*Math.max(0,gap)/mph);
 const roadPace=(z,dir,truck)=>{
  let limit=truck?52:62;
  if(city&&z>city.entry-400&&z<city.exit+400){
   const gap=Math.max(0,city.entry-z,z-city.exit);
   limit=Math.min(limit,brakingLimit(truck?21:25,gap,5.6));
  }
  const here=zoneAt(z);
  if(here)limit=Math.min(limit,here.slow-(truck?2:0));
  for(const zone of zones){
   const approach=((dir>0?zone.start:zone.end)-z)*dir;
   if(approach>0&&approach<420)limit=Math.min(limit,brakingLimit(zone.slow-(truck?2:0),approach,7));
  }
  const h=48, front=track(z+h), mid=track(z), rear=track(z-h);
  const slope=(front-rear)/(2*h), curvature=Math.abs(front+rear-2*mid)/(h*h*Math.pow(1+slope*slope,1.5));
  if(curvature>.00001)limit=Math.min(limit,Math.max(16,Math.sqrt((truck?8:11)/curvature)/mph));
  if(widthAt(z)<10.5)limit=Math.min(limit,truck?23:27);
  return limit;
 };
 const seed=(i,z,dir)=>{
  let speed=23+pseud(i*19)*35, truck=i%7===4, model=truck?'truck':i%5===0?'suv':'car';
  if(truck)speed-=4;
  const cruising=speed;speed=Math.min(speed,roadPace(z,dir,truck));
  return {id:i,z,x:laneAt(z,dir,truck,false,i),roadY:roadY(z),dir,speed,free:cruising,color:colors[i%colors.length],truck,model,damage:0,bend:0,spin:0,twirl:0,slide:0,brake:false,crumple:0,cooldown:0,disabled:false};
 };
 // Allocate cars to nearby roads on a direct regional start. Keep the spawn lane clear.
 function stage(origin){
  if(origin<17000)return;
  for(const dir of [1,-1]){
   let j=0;
   for(const car of cars)if(car.dir===dir){
    const d=(j%2===0?1:-1)*(145+Math.floor(j/2)*303+pseud(car.id*93)*104);
    Object.assign(car,seed(car.id,origin+d,dir));
    if(d<0&&dir>0)car.speed=0;
    j++;
   }
  }
 }
 // Vehicles stay in a persistent lane queue, including on both intercity links.
 function localRoutes(){
  const a=[];if(!city)return a;
  function lane(k,cross,radius,base,span,count,region=null,link=false){
   const half=span+radius*Math.PI,round=2*half,first=a.length;
   for(let n=0;n<count;n++){
    const id=first+n,interval=round/count;
    let path=(n+.32+.26*pseud(id*17))*interval;
    const u=path%half,dir=path<half?1:-1;
    let coord=base+(dir>0?u:span-u);
    // Keep junctions clear at initial placement.
    const rest=cross?coord:coord-city.entry;
    if(Math.abs(rest-Math.round(rest/540)*540)<60&&u<span-100)path+=70;
    const bus=radius===21&&n%8===0;
    const taxi=!bus&&n%5===1;
    a.push({id,link,region,k,cross,radius,path,base,span,half,round,next:first+(n+1)%count,bus,taxi,
     speed:12+pseud(id*243)*8,free:bus?19:20+6*pseud(id),dir:1,
     roadY:city.base+.12,color:colors[id%colors.length],cooldown:0,truck:false,cityAngle:0})
   }
  }
  for(let k=0;k<=8;k++){
   if(k!==4)lane(k,false,21,city.entry,4320,24);
   if(k===3||k===5)lane(k,false,7,city.entry,4320,17);
   const link=k===2||k===6;
   for(const r of [21,7]){
    if(r===7&&!link&&k%2===0)continue;
    const start=-city.extent-(link?Routes89.step:0);
    lane(k,true,r,start,-2*start,link?(r===21?234:177):(r===21?26:16),null,link)
   }
  }
  // Through traffic stays in the inside lane in Toronto. Buses use the kerbside lane.
  lane(4,false,21,city.entry,4320,52,0);
  for(const id of [-1,1]){
   lane(4,false,21,21240,city.exit-21240,148,id);
   lane(4,false,7,21240,city.exit-21240,105,id)
  }
  return a
 }
 // Dispatch reserves one through lane for the truck. Other lanes, buses,
 // signals and cross traffic remain live. Free drive uses the full lane set.
 let reserved=null,activeCars=[];
 function reserve(job){
  reserved=job?{dir:job.cross||0,region:job.region??Plazas.get(job.stops[0].lot)?.region??0}:null;
 }
 function freightCrossing(x,z,heading,d){
  if(!reserved||d.z<29850||d.z>34500||Math.abs(z-d.z)>390||Math.abs(x-d.x)>390)return Infinity;
  const cross=!!reserved.dir;
  if((Math.abs(Math.cos(heading))>.7)!==cross)return Infinity;
  const near=cross?(x-d.x)*reserved.dir:z-d.z;
  const along=cross?((reserved.dir>0?31073:33247)-z)*Math.cos(heading):(reserved.region*Routes89.step+21-x)*Math.sin(heading);
  if(near< -52||near>Math.min(370,95+d.speed*6.9)||along<35||along>310)return Infinity;
  return brakingLimit(0,along-62,9)
 }
 function stepLocals(dt,d){
  activeCars=[];
  if(!city||d.z<19500||d.z>city.exit+1700)return;
  const R=Routes89,cur=R.index(d.x,d.z),shift=cur*R.step;
  for(const car of locals){
   const {k,cross,base,span,half,round,radius,region,link}=car;
   const freeway=!!region;
   if(!freeway&&d.z<city.entry-1750)continue;
   if(freeway&&cur&&cur!==region&&d.z>23100)continue;
   if(freeway&&!cur&&d.z>25500)continue;
   if(region===0&&cur)continue;
   const u=car.path%half,dir=car.path<half?1:-1,a=clamp((u-span)/radius,0,Math.PI);
   if(reserved&&(
    reserved.dir&&link&&radius===7&&dir===reserved.dir&&k===(dir>0?2:6)||
    !reserved.dir&&!cross&&k===4&&radius===21&&region===reserved.region&&dir===1))continue;
   const coord=base+(dir>0?Math.min(u,span):span-Math.min(u,span))+dir*radius*Math.sin(a);
   const center=(cross?city.entry:-city.extent)+k*city.block;
   const offset=dir*radius*Math.cos(a),slope=freeway?R.slope(region,coord):0,scale=Math.sqrt(1+slope*slope);
   const reference=region===null?shift:R.centre(region,coord);
   car.x=cross?coord+(link?0:shift):reference+center+offset*scale;
   car.z=cross?center-offset:coord;
   car.cityAngle=(cross?Math.PI/2:Math.atan(slope))+(dir<0?Math.PI:0)-a;
   car.roadY=city.base+(freeway&&coord<29970?.22:.12);
   const dx=d.x-car.x,dz=d.z-car.z,close=Math.abs(dx)<1790&&Math.abs(dz)<1790;
   if(!car.placed){
    car.placed=true;
    if(close&&Math.hypot(dx,dz)<54){
     car.path=(car.path+round-104)%round;car.speed=0;continue
    }
   }
   if(close)activeCars.push(car);
   const next=locals[car.next],gap=(next.path-car.path+round)%round;
   const axis=link?coord-Math.round(coord/R.step)*R.step:coord;
   const inTown=link?Math.abs(axis)<city.extent+380:!freeway||coord>city.entry-400;
   const signal=city.signalLimit(axis,dir,clock,cross,car.speed);
   const safe=(car.bus||next.bus?35:23)+car.speed*.78;
   let target=Math.min(inTown?car.free:car.free*1.85,signal,Math.max(0,(gap*scale-safe)*.55));
   if(close)target=Math.min(target,freightCrossing(car.x,car.z,car.cityAngle,d));
   if(u>span-78)target=Math.min(target,radius===21?8:5);
   if(close&&(d.alt||0)<6){
    const sn=Math.sin(car.cityAngle),cs=Math.cos(car.cityAngle),separation=dx*sn+dz*cs;
    if(Math.abs(dx*cs-dz*sn)<8.5&&separation>0&&separation<230)target=Math.min(target,brakingLimit(0,separation-(car.bus?47:39),8))
   }
   car.brake=target<car.speed-.6||target===0;
   car.speed+=clamp(target-car.speed,-16*dt,4.6*dt);
   car.path=(car.path+Math.min(car.speed*mph*dt/scale,Math.max(0,gap-(car.bus||next.bus?32:21))))%round;
   car.cooldown=Math.max(0,car.cooldown-dt)
  }
 }
 function reset(){
  placed=false;activeCars=[];locals=localRoutes();
  cars=[];particles=[];skid=[];police=null;dispatch=null;wreck=0;condition=100;dent=0;cargoDamage=0;side=1;lastCrash=null;shake=0;slide=0;scrape=0;clock=0;sinceSmoke=0;previousZ=-1;
  // Stagger the two directions, then add real queues near the junction and work zone.
  for(let i=0;i<29;i++)cars.push(seed(i,350+i*343+pseud(i*34)*106,1));
  for(let i=0;i<35;i++)cars.push(seed(i+60,500+i*288+pseud(i*23)*115,-1));
  for(let i=0;i<6;i++)cars.push(seed(i+103,5880+i*108,1));
  for(let i=0;i<5;i++)cars.push(seed(i+111,6850+i*121,-1));
  cars.push(seed(160,1900,1));
  for(let i=0;i<12;i++)cars.push(seed(i+174,9780+i*496+pseud(i+77)*77,1));
  for(let i=0;i<14;i++)cars.push(seed(i+206,9890+i*431+pseud(i+54)*87,-1));
  for(let i=0;i<4;i++)cars.push(seed(i+244,15560+i*225,-1));
 }
 function stepTraffic(dt,driver){
  const rain=driver.rain||0;
  if(!placed){stage(driver.z);placed=true;}
  stepLocals(dt,driver);
  for(const direction of [1,-1]){
   const ordered=cars.filter(c=>c.dir===direction).sort((a,b)=>(b.z-a.z)*direction);
   for(let i=0;i<ordered.length;i++){
    const c=ordered[i],z=c.z;
    let ahead=ordered[i-1];
    if(city&&z>city.taper&&z<city.end){
     ahead=null;
     for(let j=i-1;j>=0&&Math.abs(ordered[j].z-z)<440;j--){
      if(Math.abs(ordered[j].x-c.x)<6){ahead=ordered[j];break;}
     }
    }let v=Math.min(c.free,roadPace(z,direction,c.truck)), hardBrake=false;v*=1-.21*rain;
    if(city&&z>city.entry-500&&z<city.exit+500)v=Math.min(v,city.signalLimit(z,direction,clock,false,c.speed));
    v=Math.min(v,freightCrossing(c.x,z,direction===1?0:Math.PI,driver));
    c.cooldown=Math.max(0,c.cooldown-dt);c.brake=false;
    const emergency=!!driver.emergencySiren&&(driver.alt||0)<70;
    const pathDir=(driver.signedSpeed??driver.speed??0)<-.8?-1:1;
    const fromDriver=(z-driver.z)*pathDir;
    if(!emergency||Math.abs(fromDriver)>435){c.sawEmergencyAhead=false;c.emergencyPassed=false;}
    else {
     if(fromDriver>=-70)c.sawEmergencyAhead=true;
     if(c.sawEmergencyAhead&&fromDriver<-125)c.emergencyPassed=true;
    }
    const yielding=emergency&&!c.damage&&!c.emergencyPassed&&Math.abs(fromDriver)<=435;
    c.yielding=yielding;
    if(!c.damage){
     const targetX=laneAt(z,direction,c.truck,yielding,c.id);
     const weight=1-Math.exp(-dt*(yielding?1.32:.86));
     c.x+=clamp((targetX-c.x)*weight,-7*dt,7*dt);
    }
    if(yielding)v=0;
    if(Number.isFinite(driver.recoveryBlockZ)){
     const toBlock=(driver.recoveryBlockZ-z)*direction;
     if(toBlock>=-9&&toBlock<440)v=Math.min(v,brakingLimit(0,toBlock-47));
    }
    function follow(lead,gap){
     const desired=13+c.speed*(c.truck?2.6:2.1)*(1+.48*rain);
     v=Math.min(v,Math.max(0,lead+(gap-desired)*.26),brakingLimit(lead,gap-9));
     hardBrake ||= gap<Math.max(18,(c.speed-lead)*2.0)&&c.speed>lead+1;
    }
    if(ahead&&Math.abs(ahead.x-c.x)<5.8){
     const gap=(ahead.z-z)*direction-(ahead.truck||c.truck?21:15);
     follow(ahead.speed,gap);
    }
    const dg=(driver.z-z)*direction-(c.truck?40:35);
    if((driver.alt||0)<7&&dg>-12&&dg<460&&Math.abs(driver.x-c.x)<6.5){
     follow(Math.max(0,direction*(driver.signedSpeed??driver.speed??0)),dg);
    }
    if(c.damage){
     c.x+=c.slide*dt;c.slide*=Math.exp(-1.8*dt);c.spin+=c.twirl*dt;c.twirl*=Math.exp(-1.5*dt);
     if(c.disabled){v=0;c.x=blend(c.x,laneAt(z,direction,c.truck,true),Math.min(1,dt*.46));}
     else v=Math.min(v,18+c.free*.28);
    }
    const next=clamp(v-c.speed,-(hardBrake?31:yielding?27:c.truck?12:16)*dt,(c.truck?3.0:4.3)*dt);
    c.brake=yielding||next<-1.1*dt;c.speed=Math.max(0,c.speed+next);c.z+=c.speed*direction*1.467*dt;
    if(direction<0&&c.z<driver.z-1750||direction>0&&c.z<driver.z-2400||c.z>driver.z+16500){
     let spawn=driver.z+(direction<0?5600:1950)+pseud(c.id)*1450;
     while(cars.some(t=>t!==c&&t.dir===direction&&Math.abs(t.z-spawn)<112))spawn+=125;
     c.z=spawn;c.speed=Math.min(c.free,roadPace(c.z,direction,c.truck));c.damage=0;c.disabled=false;c.spin=c.twirl=c.slide=c.cooldown=0;c.x=laneAt(c.z,direction,c.truck,false,c.id);c.yielding=c.sawEmergencyAhead=c.emergencyPassed=false;}
    fit(c);
   }
  }
 }
 function crashParticles(z,x,energy,drift){
  const xx=track(z)+x,count=Math.min(18,7+Math.round(energy*.17)),y=grade(z)+2.65;
  for(let i=0;i<count;i++){
   const n=pseud(i*38+z*3.1),a=pseud(i*7+z)*Math.PI*2;
   if(particles.length>=75)particles.shift();
   const spark=i%3!==0;
   particles.push({x:xx,z,y,vx:Math.cos(a)*(4+n*21),vz:Math.sin(a)*(5+n*23)+drift,vy:2+n*12,life:spark?.25+n*.64:1.0+n*2.7,max:3.7,kind:spark?'spark':'debris'});
  }
 }
 function smoke(z,x,y,size){
  if(particles.length>=75)particles.shift();
  particles.push({z,x:track(z)+x,y:grade(z)+y,vx:-1.7+pseud(clock*41)*2.7,vz:-1.4,vy:.8+pseud(clock*38)*2.9,life:2.0+size,max:2.0+size,kind:'smoke'});
 }
 function tickParticles(dt,driver){
  sinceSmoke+=dt;
  if(sinceSmoke>.24){
   sinceSmoke=0;
   if(condition<64)smoke(driver.z+23,driver.x,6.1,1.6);
   for(const c of cars)if(c.damage>.62&&Math.abs(c.z-driver.z)<230)smoke(c.z+c.dir*3.4,c.x,3.4,1);
  }
  for(let i=particles.length-1;i>=0;i--){
   const p=particles[i];p.life-=dt;if(p.life<=0){particles.splice(i,1);continue}
   p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;
   if(p.kind!=='smoke'){
    p.vy-=31*dt;
    const ground=grade(p.z)+.25;
    if(p.y<ground){p.y=ground;p.vy=Math.abs(p.vy)*.24;p.vx*=.65;p.vz*=.62;}
   }
  }
 }
 function addSkids(z,x,len,separation){
  for(let i=0;i<2;i++){
   if(skid.length>=48)skid.shift();
   skid.push({z,x:x+(i?1:-1)*separation,len,angle:Math.atan((track(z+4)-track(z-4))/8),age:0});
  }
 }
 function recordShock(energy,impact,driver,c,kind){
  dent=clamp(dent+.075+energy*.011,0,1);side=impact;shake=Math.max(shake,clamp(energy/31,.22,1));slide-=impact*(2.5+Math.min(energy,65)*.13);
  const damage=clamp(Math.round(4+Math.pow(energy,.94)*.53),7,51);
  condition=clamp(condition-damage,0,100);cargoDamage+=Math.max(2,Math.round(damage*.83));
  const impactZ=driver.z+(c&&c.z<driver.z?-17:22);
  crashParticles(impactZ,driver.x+impact*3.2,energy,driver.speed*.23);
  addSkids(driver.z-9,driver.x,Math.min(33,Math.max(6,energy*.47)),3.14);
  if(c){
   c.damage=clamp(c.damage+energy*.014+.12,0,1);c.crumple=(c.z>driver.z?-1:1)*c.dir;
   c.bend=Math.sign(driver.x-c.x)||1;c.cooldown=3.6;c.slide=(side||1)*Math.min(19,4+energy*.24);
   c.twirl=c.bend*clamp(.24+energy*.032,.28,2.2);
   c.speed=clamp(c.dir>0?c.speed+energy*.13:c.speed-energy*.31,0,56);
   c.disabled=c.damage>.53;
  }
  if(energy>27&&!dispatch&&!police)dispatch={delay:3.15,z:driver.z};
  lastCrash={energy,kind};
  if(condition===0&&wreck===0)wreck=2.6;
 }
 function tickPolicing(dt,driver){
  if(dispatch){dispatch.delay-=dt;if(dispatch.delay<=0){
   police={z:driver.z+268,x:laneAt(driver.z+268,-1,false),dir:-1,angle:Math.PI,speed:34,stage:'arriving',wait:0,active:true};
   dispatch=null;
  }}
  if(!police)return;
  const p=police, gap=p.z-driver.z;
  if(p.stage==='departed'){
   p.z-=18*dt*1.467;p.x=blend(p.x,laneAt(p.z,-1,false),Math.min(1,dt*.65));fit(p);
   if(gap< -210)police=null;
   return;
  }
  if(p.stage==='arriving'){
   const desired=gap>175?38:gap>65?15:3.5;
   p.speed+=clamp(desired-p.speed,-30*dt,12*dt);p.z-=p.speed*1.467*dt;
   if(gap<158)p.x=blend(p.x,laneAt(p.z,-1,false,true),Math.min(1,dt*.72));
   if(gap<40){p.stage='on_scene';p.speed=0;p.x=laneAt(p.z,-1,false,true);}
  }else if(p.stage==='on_scene'&&gap<-130){p.stage='follow';p.dir=1;p.speed=22;p.x=laneAt(p.z,-1,false);}
  if(p.stage==='follow'){
   const want=clamp(driver.speed+(-gap-57)*.53,0,84);
   p.speed+=clamp(want-p.speed,-26*dt,19*dt);p.z+=p.speed*1.467*dt;
   p.angle=blend(p.angle,0,Math.min(1,dt*2.3));p.x=blend(p.x,clamp(driver.x-5,-10,2),Math.min(1,dt*.49));
  }
  if(driver.speed<1.05&&Math.abs(gap)<100&&p.stage!=='arriving'){
   p.wait+=dt;if(p.wait>2.45){p.stage='departed';p.active=false;p.angle=Math.PI;p.dir=-1;}
  }else p.wait=0;
  fit(p);
 }
 function step(dt,d,cooldown){
  clock+=dt;shake=Math.max(0,shake-dt*1.47);slide*=Math.exp(-2.9*dt);
  scrape=Math.max(0,scrape-dt); lastCrash=null;
  const paidBefore=cargoDamage;
  stepTraffic(dt,d);
  if(!d.airfield&&!cooldown&&!wreck&&(d.alt||0)<8){
   const streetCar=activeCars.find(t=>{
    if(t.cooldown||Math.abs(t.z-d.z)>46||Math.abs(t.x-d.x)>46)return false;
    const a=d.yaw||0,v=t.cityAngle,dx=t.x-d.x,dz=t.z-d.z;
    return Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<6+(t.bus?13:4)*Math.abs(Math.sin(v-a))&&
     Math.abs(dx*Math.sin(a)+dz*Math.cos(a)-2)<(t.bus?37:28)&&Math.abs(d.speed-t.speed*Math.cos(v-a))>4;
   });
   const c=cars.find(t=>!t.cooldown&&Math.abs(t.z-d.z-1)<(t.truck?34:29)&&Math.abs(t.x-d.x)<(t.truck?5.7:5.1)&&Math.abs((d.signedSpeed??d.speed)-t.speed*t.dir)>5);
   if(streetCar){
    const energy=Math.max(6,Math.hypot(d.speed,streetCar.speed));
    recordShock(energy,Math.sign(streetCar.x-d.x)||1,d,null,'traffic');streetCar.cooldown=4;streetCar.speed=0;
   }else if(c){const e=Math.abs((d.signedSpeed??d.speed)-c.dir*c.speed), imp=Math.sign(c.x-d.x)||1;recordShock(e,imp,d,c,'traffic');}
   else if(!d.sideRoad){const hazard=zoneAt(d.z+14);
    const limit=hazard?.barrier===3?(window.HighwayMountain?.width(d.z)||10)-3.15:hazard?.barrier===2?8.05:7.4;
    if(hazard?.barrier&&!(d.x>0&&Plazas.sites.some(p=>p.mountain&&Math.abs(p.Z-d.z)<290))&&d.speed>8&&Math.abs(d.x)>limit&&Math.abs(d.x)<limit+4.5&&(hazard.barrier>1||d.x>0)&&!scrape){
     recordShock(d.speed*.56,Math.sign(d.x)||1,d,null,'barrier');scrape=1.8;slide=-Math.sign(d.x)*9;
    }
   }
  }
  if(previousZ<0||Math.abs(d.z-previousZ)>8){
   if((d.alt||0)<1&&((d.brake>.87&&d.speed>38&&Math.abs(d.steer)>.45)||shake>.6))addSkids(d.z-14,d.x,8,3.15);
   previousZ=d.z;
  }
  for(const s of skid)s.age+=dt;
  tickPolicing(dt,d);tickParticles(dt,d);if(wreck>0)wreck=Math.max(.001,wreck-dt);
  return {hit:lastCrash, lostCargo:cargoDamage-paidBefore, push:slide, fatal:condition===0&&wreck<=.001};
 }
 function snapshot(z){
  const gap=police?Math.abs(police.z-z):Infinity;
  return {car:activeCars.length?cars.concat(activeCars):cars,particles,skid,police,dispatch,condition,dent,side,shake,warning:zoneAt(z+200),siren:police?.active?Math.max(0,1-gap/390):0};
 }
 reset();return {reserve,reset,step,snapshot};
};
})();
