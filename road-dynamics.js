/* Ground-only vehicle dynamics. Speed is mph, geometry is in feet. */
(() => {
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), mix=(a,b,t)=>a+(b-a)*t;
const mph=1.4666667, gravity=32.174, rad=(a)=>Math.atan2(Math.sin(a),Math.cos(a));
const exp=(dt,r)=>1-Math.exp(-dt*r);
const rigs={
 freight:{mass:1,base:6.2,wheelbase:22.4,steer:.46,fast:.071,grip:.62,brakes:12.6},
 ambulance:{mass:.76,base:6.15,wheelbase:15.8,steer:.51,fast:.081,grip:.77,brakes:15.7},
 heavy:{mass:1.14,base:6.08,wheelbase:21.3,steer:.44,fast:.069,grip:.62,brakes:12.5},
 tow:{mass:.91,base:6.4,wheelbase:19.4,steer:.48,fast:.077,grip:.67,brakes:14.0}
};
function grip(rig,s){return rig.grip*(s.off?.59:1)*(1-.33*clamp(s.rain??0,0,1))*Math.sqrt(s.tires??1);}
function longitudinal(s){
 const rig=rigs[s.rig]??rigs.freight, speed=s.speed??0, mass=rig.mass*(s.payload??1)+(s.loaded?.36:0);
 const power=s.reverse?Math.max(0,4.2-speed*.22):Math.max(0,rig.base-4.45*Math.pow(speed/76,1.36));
 const traction=grip(rig,s)*gravity/mph;
 const retarder=s.retarder&&!s.reverse&&speed>12?(1.6+speed*.031)*Math.min(1,(speed-12)/9):0;
 const service=Math.min(traction,rig.brakes*(s.brakeMod??1)*(1-.18*(s.rain??0))/mass);
 const drag=.22+speed*speed*.00028+(s.off?.67+speed*.023:0)+(speed>77?3:0);
 const grade=clamp((s.slope??0)*gravity/mph,-9,9)*(s.reverse?-1:1);
 const accel=s.throttle*Math.min(traction,power/mass)-drag-s.brake*service-retarder-grade-(s.disabled?12:0);
 return speed<.16&&s.throttle<.04?-2.5:accel;
}
function steering(s){
 const {dt,speed,reverse,yaw,angle,motion,steer}=s, rig=rigs[s.rig]??rigs.freight;
 const max= mix(rig.fast,rig.steer,1/(1+(speed/25)**2.45))*(s.loaded?.88:1);
 const demand=steer*(.68+.32*steer*steer)*max;
 const response=Math.abs(demand)<Math.abs(angle)?13:reverse?7:8.8;
 const wheel=angle+clamp((demand-angle)*exp(dt,response),-dt*1.55,dt*1.55);
 const v=speed*mph, direction=reverse?-1:1, raw=Math.tan(wheel)*v/rig.wheelbase*direction;
 const unit=grip(rig,s)*gravity/Math.sqrt(s.payload??1), available=unit*Math.sqrt(1-.6*(s.brake??0)**2);
 const cap=available/Math.max(11,v), turn=clamp(raw,-cap,cap);
 const next=rad(yaw+turn*dt), slip=clamp((raw-turn)*.12,-.095,.095);
 const state=Number.isFinite(motion)&&v>1?motion:yaw;
 const course=rad(state+rad(next-slip-state)*exp(dt,(s.off?8:14)/(s.payload??1)));
 return {wheel,yaw:next,course,vx:Math.sin(course)*v*direction,vz:Math.cos(course)*v*direction,gripLimit:cap};
}
window.HighwayRoadDynamics={longitudinal,steering};
})();
