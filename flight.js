/* Arcade boost flight and fictional fuel services. World distances are in feet. */
(() => {
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;
const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
const feetMph=1.4666667;
const airport=window.HighwayRunways?.find(r=>r.tanker);

const stations=[{z:-4170,name:'South Valley Fuel'},{z:1430,name:'Red Mesa Fuel'},{z:5140,name:'Canyon Fuel'},{z:9000,name:'Summit Travel Center'},{z:19470,name:'Summit North Travel Center'},{z:35150,name:'North Coast Fuel'}];
const near=(z)=>stations.find(s=>Math.abs(z-s.z)<=92);
const atPump=(x,z)=>!!near(z)&&x>=16&&x<=31.5;
const mainCapacity=400,reserveCapacity=1000,capacityLiters=mainCapacity+reserveCapacity,stationFullPrice=50,sosPrice=200;
const stationPrice=stationFullPrice/100,pricePerLiter=stationFullPrice/capacityLiters,starterCredits=32,creditsPerKm=10,feetPerKm=3280.839895,maxAltitude=5000;
window.HighwayFuelStops=stations;
window.HighwayFlight=(finish,{grade=()=>0}={})=>{
 const base=airport;
 const threshold=base?.from+110,rotate=threshold+1120,apronZ=base?.from+420,apronX=base?.x+base?.half+116;
 const stripY=z=>grade(z)+4.4;
 function home(pathX,pathZ){return {x:pathX,y:stripY(pathZ),z:pathZ};}
 function formation(d){
  const heading=d.heading??0,hover=!!d.hoverAltitude||d.hoverAltitude===0;
  const f=hover?34:67,l=hover?-48:-9;
  return {x:d.worldX+Math.sin(heading)*f+Math.cos(heading)*l,z:d.z+Math.cos(heading)*f-Math.sin(heading)*l,
    y:(d.worldY??grade(d.z))+alt+(hover?31:30),heading,f,l};
 }
 function moveToward(p,t,rate,dt){
  const dx=t.x-p.x,dz=t.z-p.z,gap=Math.hypot(dx,dz),m=Math.min(1,rate*dt/Math.max(.01,gap));
  p.x+=dx*m;p.z+=dz*m;
  if(gap>5)p.yaw=turn(p.yaw,Math.atan2(dx,dz),1-Math.exp(-dt*2.8));
  return gap;
 }
 function dispatchStep(dt,d,notify){
  const p=tanker; if(!p||!base)return;
  p.timer+=dt;
  const next=(phase,msg)=>{p.phase=phase;p.timer=0;if(msg)sosStatus=msg;};
  const t=p.timer;
  if(p.phase==='taxi'){
   const f=smooth(t/3.4);
   p.x=mix(apronX,base.x,f);p.z=mix(apronZ,threshold,f);p.y=stripY(p.z);
   p.yaw=turn(p.yaw,t>2.45?0:Math.atan2(base.x-apronX,threshold-apronZ),1-Math.exp(-dt*3.7));
   if(t>=3.4)next('roll',base.name+' · tanker on takeoff roll');
  }else if(p.phase==='roll'){
   const f=clamp(t/4.7,0,1);
   p.x=base.x;p.z=mix(threshold,rotate,f*f);p.y=stripY(p.z);p.yaw=0;
   if(f===1)next('climb','Tanker airborne · heading to your position');
  }else if(p.phase==='climb'){
   p.z=rotate+370*t;p.y=stripY(p.z)+t*105;p.pitch=-.085;
   if(t>=3.1){p.pitch=0;next(p.aborted?'clear':'intercept',p.aborted?'Tanker returning to '+base.name:'Tanker en route');}
  }else if(p.phase==='intercept'||p.phase==='transfer'){
   const goal=formation(d),gap=Math.hypot(goal.x-p.x,goal.z-p.z);
   const dy=goal.y-p.y;
   if(p.phase==='intercept'){
    const glide=clamp(gap/1500,0,1);
    const wantY=Math.max(goal.y,grade(p.z)+920*glide);
    moveToward(p,goal,clamp((d.speed||0)*feetMph+gap*1.6,105,1600),dt);
    p.y+=clamp((wantY-p.y)*2.7,-420,420)*dt;
    if(gap<85)p.yaw=turn(p.yaw,goal.heading,1-Math.exp(-dt*(gap<35?8:3)));
    if(gap<26&&Math.abs(dy)<15&&alt>=18){
     p.x=goal.x;p.z=goal.z;p.y=goal.y;p.yaw=goal.heading;
     next('transfer','Hose connected · filling both tanks');notify('Tanker hose connected');
    }
   }else{
    p.x=goal.x;p.z=goal.z;p.y=goal.y;p.yaw=goal.heading;
    fill(dt*235,0);p.delivered=true;
    if(liters()>=capacityLiters-1e-6)depart(notify,'SOS complete · both tanks full');
   }
  }else if(p.phase==='clear'){
   p.x+=Math.sin(p.yaw)*340*dt;p.z+=Math.cos(p.yaw)*340*dt;p.y+=160*dt;
   if(t>=2.3)next('return','');
  }else if(p.phase==='return'){
   const gate=home(base.x,base.from-870);
   const gap=moveToward(p,gate,clamp(Math.hypot(gate.x-p.x,gate.z-p.z)*1.8,255,1620),dt);
   const wantY=gate.y+mix(155,1140,clamp(gap/5500,0,1));
   p.y+=clamp((wantY-p.y)*1.7,-360,360)*dt;
   if(gap<28){p.x=gate.x;p.z=gate.z;p.y=gate.y+155;next('land','');}
  }else if(p.phase==='land'){
   p.x=base.x;p.yaw=turn(p.yaw,0,1-Math.exp(-dt*4));
   const f=clamp(t/6.2,0,1),dist=2450*(1-(1-f)*(1-f));
   p.z=base.from-870+dist;p.y=stripY(p.z)+155*(1-smooth(dist/1160));
   if(f===1)next('park','');
  }else if(p.phase==='park'){
   const f=smooth(t/4.2);
   p.x=mix(base.x,apronX,f);p.z=mix(base.from+1580,apronZ,f);p.y=stripY(p.z);
   p.yaw=turn(p.yaw,t>3.7?Math.PI/2:Math.atan2(apronX-base.x,-1160),1-Math.exp(-dt*3.5));
   if(t>=4.2){tanker=null;sosStatus='';}
  }
 }

 let mainLiters,reserveLiters,alt,vertical,targetAlt,launching,active,refueling,runout,landedAfter,credits,distance,previousZ,tanker,sosStatus,freeSOS;
 const liters=()=>mainLiters+reserveLiters;
 function reset(){
  mainLiters=mainCapacity;reserveLiters=reserveCapacity;alt=0;vertical=0;targetAlt=180;launching=false;active=false;refueling=false;runout=false;landedAfter=false;
  credits=starterCredits;distance=0;previousZ=0;tanker=null;sosStatus='';freeSOS=true;
 }
 function award(amount){if(Number.isFinite(amount)&&amount>0)credits+=amount;}
 function fill(limit,price){
  const amount=Math.min(capacityLiters-liters(),Math.max(0,limit),price>0?credits/price:Infinity);
  const toMain=Math.min(mainCapacity-mainLiters,amount);
  mainLiters=clamp(mainLiters+toMain,0,mainCapacity);
  reserveLiters=clamp(reserveLiters+amount-toMain,0,reserveCapacity);
  if(price>0)credits=Math.max(0,credits-amount*price);
  return amount;
 }
 function consume(amount){
  const fromMain=Math.min(mainLiters,amount);
  mainLiters=Math.max(0,mainLiters-fromMain);reserveLiters=Math.max(0,reserveLiters-(amount-fromMain));
 }
 function protectedFlight(){return !!tanker&&!tanker.aborted&&['taxi','roll','climb','intercept','transfer'].includes(tanker.phase);}
 function depart(notify,message){
  if(!protectedFlight())return false;
  if(!tanker.delivered){if(tanker.complimentary)freeSOS=true;else award(sosPrice);}
  // Finish the takeoff safely if already rolling, then follow the return circuit.
  if(tanker.phase==='taxi'&&tanker.timer<=.12){tanker=null;sosStatus='';}
  else if(['taxi','roll','climb'].includes(tanker.phase)){tanker.aborted=true;sosStatus='Request canceled · returning to base';}
  else {tanker.phase='clear';tanker.timer=0;sosStatus='Tanker returning to '+base.name;}
  if(message)notify(message);
  return true;
 }
 function cancelSOS(notify){return depart(notify,'SOS canceled · tanker returning to base');}
 function toggle({z,condition,noFly,noFlight,freeFlight,openAirspace},notify){
   if(active){
    if(protectedFlight())depart(notify,'Tanker canceled · landing assist engaged');
    else notify('Landing assist engaged');
    active=false;landedAfter=true;return;
   }
   if(!freeFlight&&(noFly||noFlight)&&alt<250){notify('Mountain pass · ground driving only');return;}
   if(refueling){notify('Finish refueling before takeoff');return;}
   if(condition<24){notify('Truck too damaged for boost');return;}
   if(!freeFlight&&!openAirspace&&z>finish-590){notify('Flight disabled near the delivery terminal');return;}
   if(liters()<20){notify('At least 20 L of fuel needed for takeoff');return;}
   if(landedAfter&&alt>1){notify('Wait until the truck touches down');return;}
   active=true;launching=alt<30;targetAlt=Math.max(180,alt);landedAfter=false;notify('Wings deploying · A/D bank · Q/Z climb or descend');
 }
 function engageHover({condition},notify){
  if(active)return true;
  if(refueling||protectedFlight()){notify('Disconnect the fuel hose before hovering');return false;}
  if(condition<18){notify('Truck damage prevents rotor lift');return false;}
  if(liters()<20){notify('Need 20 L for rotor lift');return false;}
  active=true;launching=false;landedAfter=false;targetAlt=Math.max(alt,52);
  return true;
 }
 function refuel({x,z,speed},notify){
  if(active||alt>.6){notify('Land before refueling');return false;}
  if(!atPump(x,z)){notify('Pull into the marked fuel lane on the right');return false;}
  if(Math.abs(speed??0)>1.4){notify('Stop next to the pumps to refuel');return false;}
  if(liters()>=capacityLiters-.25){notify('Fuel tank is already full');return false;}
  if(credits<pricePerLiter*.1){notify('Not enough credits for fuel');return false;}
  if(!refueling){refueling=true;notify('Buying fuel · stay parked');return true;}
  return false;
 }
 function sos({z,condition,noFly,noFlight,freeFlight,openAirspace},notify){
  if(!base){notify('Airport dispatch unavailable');return false;}
  if(tanker){notify(protectedFlight()?'Tanker already dispatched':'Tanker returning to base · try again after parking');return false;}
  if(!freeFlight&&(noFly||noFlight)&&alt<250){notify('Tanker unavailable in the mountain pass');return false;}
  if(!active||alt<18){notify('Lift above 18 ft before calling the airport');return false;}
  if(condition<18||(!freeFlight&&!openAirspace&&z>finish-750)){notify('Tanker cannot connect while you are making an emergency landing');return false;}
  if(liters()>=capacityLiters-.25){notify('Fuel tank is already full');return false;}
  if(!freeSOS&&credits+1e-8<sosPrice){notify('SOS costs '+sosPrice+' points after your first rescue');return false;}
  const complimentary=freeSOS;
  if(complimentary)freeSOS=false;else credits=Math.max(0,credits-sosPrice);
  active=true;launching=false;targetAlt=clamp(Math.max(alt,100),40,maxAltitude);landedAfter=false;
  tanker={...home(apronX,apronZ),phase:'taxi',timer:0,yaw:Math.PI/2,pitch:0,complimentary,delivered:false};
  sosStatus=base.name+' · tanker taxiing';
  notify(base.name+' received SOS · '+(complimentary?'first call free':sosPrice+' points')+' · stay airborne');return true;
 }
 function step(dt,driver,notify){
  const {z,x,gas,condition,climb,descend,freeFlight,openAirspace}=driver;
  const speed=Math.abs(driver.speed??0),noFly=!freeFlight&&(driver.forceLanding||(driver.noFly||driver.noFlight)&&alt<250),nearFinish=!freeFlight&&!openAirspace&&z>finish-590;
  const delta=Number.isFinite(driver.distanceFt)?Math.abs(driver.distanceFt):Number.isFinite(z)?Math.abs(z-previousZ):0;
  distance+=delta;award(delta/feetPerKm*creditsPerKm);if(Number.isFinite(z))previousZ=z;
  if(refueling){
   if(speed>1.9||gas||!atPump(x,z)){refueling=false;notify('Refueling stopped');}
   else {
    fill(dt*330,pricePerLiter);
    if(liters()>=capacityLiters-1e-6){refueling=false;runout=false;notify('Both tanks full');}
    else if(credits<1e-6){refueling=false;notify('Points spent · partial fill complete');}
   }
  }else{
   let rate=protectedFlight()?(tanker.phase==='transfer'?0:Math.min(2,liters()*.32)):Number.isFinite(driver.hoverAltitude)?(driver.slungLoad==='truck'?10.5:driver.slungLoad?8.8:7.5):driver.verticalLanding?(driver.verticalLanding.roadster?clamp(23+alt*.023,23,57):clamp(9.8+alt*.014,9.8,29)):active?driver.roadster?(driver.roadsterLaunch?29:18+speed*.024+(climb?3:0)):(7.2+(gas?2.3:0)+(climb?1:0)):alt>1?1.75+.60*speed/110:.075+.011*speed+(gas?.50:0);
   if(condition<=0)rate=0;
   consume(dt*rate);
  }
  if(protectedFlight()&&(driver.hoverLanding||driver.verticalLanding||Number.isFinite(driver.approachAlt)||!active))cancelSOS(notify);
  dispatchStep(dt,driver,notify);
  if(active&&((liters()<=0&&!protectedFlight())||condition<18||nearFinish||noFly)){
   active=false;landedAfter=true;
   if(protectedFlight())depart(notify);
   notify(condition<18?'Boost lost · emergency landing':noFly?'Landing for the mountain pass':nearFinish?'Landing for delivery':'Fuel empty · emergency landing');
  }
  const direction=Number(!!climb)-Number(!!descend);
  let wish=driver.flare?-clamp(alt*.74,6,31):-Math.min(225,Math.max(6,alt*1.42));
  if(active){
   if(alt>=155||direction||Number.isFinite(driver.approachAlt))launching=false;
   if(Number.isFinite(driver.hoverAltitude)){
    launching=false;targetAlt=clamp(driver.hoverAltitude,0,maxAltitude);
    wish=driver.hoverLanding?-clamp(alt*.89,4,105):clamp((targetAlt-alt)*1.85,-94,102);
   }else if(driver.verticalLanding){
    launching=false;targetAlt=0;
    // Arrest the aircraft before dropping, then flare on the jets in the final feet.
    wish=driver.verticalLanding.settled?-clamp(alt*(driver.verticalLanding.roadster?.94:.73),6,driver.verticalLanding.roadster?191:129):0;
   }else if(Number.isFinite(driver.approachAlt)){
    targetAlt=clamp(driver.approachAlt,14,maxAltitude);
    wish=clamp((targetAlt-alt)*1.6,-188,166);
   }else if(launching){
    // Continue the automatic lift right after launch. Above it, release the key to hold altitude.
    wish=clamp((180-alt)*1.65,36,116);
   }else{
    targetAlt=alt;
    wish=direction>0?Math.min(155,(maxAltitude-alt)*2):direction<0?-Math.min(140,Math.max(0,alt-40)*2):0;
   }
  }
  vertical+=(wish-vertical)*(1-Math.exp(-dt*(active?(direction?5.3:6.8):3.85)));
  if(alt===0&&!active)vertical=0;
  alt=clamp(alt+vertical*dt,0,maxAltitude);
  if(alt===maxAltitude&&vertical>0)vertical=0;
  if((driver.verticalLanding||driver.hoverLanding)&&active&&alt<=.1){
   active=false;landedAfter=false;alt=vertical=0;
  }
  if(alt<=.01&&!active){alt=vertical=0;if(landedAfter){landedAfter=false;if(liters()>0)notify('Touchdown · back on the road');}}
  // Free Flight remains available after a forced landing, rather than ending the whole session.
  if(liters()<=0&&speed<1.1&&alt===0&&!refueling&&(!atPump(x,z)||credits<pricePerLiter*.1)&&!freeFlight){
   if(!runout){runout=true;notify('Out of fuel');}
  }else runout=false;
 }
 function state(x,z,worldX){
  const local=near(z),ahead=stations.find(s=>s.z>=z-92),parked=atPump(x,z);
  const visibleTanker=tanker?{x:tanker.x,y:tanker.y,z:tanker.z,yaw:tanker.yaw,pitch:tanker.pitch??0,
    phase:tanker.phase,serving:protectedFlight(),connected:tanker.phase==='transfer'}:null;
  const eta=protectedFlight()&&tanker.phase==='intercept'?Math.hypot(tanker.x-(worldX??0),tanker.z-z):null;
  let sosEta=null;
  if(protectedFlight()&&!visibleTanker.connected){
   const p=tanker,remaining=p.phase==='taxi'?3.4-p.timer+7.8:p.phase==='roll'?4.7-p.timer+3.1:p.phase==='climb'?3.1-p.timer:0;
   const intercept=p.phase==='intercept'?Math.hypot(p.x-(worldX??0),p.z-z):Math.hypot(base.x-(worldX??0),(rotate+1147)-z);
   const long=Math.max(0,intercept-900)/1430,close=Math.log1p(Math.min(900,intercept)/82)*.76;
   sosEta=Math.max(1,Math.ceil(remaining+long+close+(intercept>2200?2:1)));
  }
  return {fuel:100*liters()/capacityLiters,liters:liters(),mainLiters,reserveLiters,capacityLiters,mainCapacity,reserveCapacity,targetAlt,alt,vertical,active,refueling,runout,local,ahead,parked,rate:active?'BOOST':alt>1?'LANDING':'ROAD',
    credits,earnedKm:distance/feetPerKm,stationPrice,stationFullPrice,airPrice:sosPrice,sosPrice,freeSOS,tanker:visibleTanker,sosEta,sosStatus:eta&&eta>180?sosStatus+' · '+(eta/feetPerKm).toFixed(1)+' km':sosStatus};
 }
 reset();return {reset,toggle,engageHover,refuel,sos,cancelSOS,step,state,award};
};
})();
