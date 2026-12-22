/* Route 401 and the Toronto-inspired city. All lengths in world feet. */
(() => {
'use strict';
const km=1000/.3048, entry=30000,start=entry-3*km,block=540,extent=block*4,exit=entry+8*block;
const taper=19700,end=34800,base=40;
const avenues=['Bathurst St','Portland St','Spadina Ave','Simcoe St','University Ave','Bay St','Yonge St','Church St','Jarvis St'];
const streets=['Lake Shore Blvd','Front St','Wellington St','King St','Adelaide St','Queen St','Dundas St','College St','Bloor St'];
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
const width=z=>z<taper||z>end?12.6:12.6+16.4*smooth((z-taper)/(start-taper))*smooth((end-z)/(end-exit-80));
const inGrid=z=>z>=entry-32&&z<=exit+32;
const inValley=z=>z>19250&&z<35500;
// Join the existing mountain and harbour roads with level approach and city streets.
function profile(z,original,flat){
 if(z<=19250)return original(z);
 if(z>=35500)return original(z-14000);
 if(z<19830)return flat+(original(z)-flat)*smooth((19830-z)/580);
 if(z>34600)return flat+(original(z-14000)-flat)*smooth((z-34600)/900);
 return flat;
}
const round=(v,offset=0)=>offset+block*Math.round((v-offset)/block);
const districts=new Map([['3,3','Tower Park'],['2,3','Stadium'],['4,1','Maple Gardens'],['4,5','City Hall'],['1,6','Trinity Park'],['6,4','Market Square'],['0,1','West Park'],['6,0','Harbour Green'],['5,7','College Green'],['7,6','East Park'],['3,0','Railway Park'],['3,1','Roundhouse Park']]);
const cityStops=[{label:'Tower Park',x:-270,z:entry+3.5*block},{label:'Stadium',x:-810,z:entry+3.5*block},{label:'City Hall',x:270,z:entry+5.5*block},{label:'Market',x:1350,z:entry+4.5*block}];
function street(x,z){
 if(!inGrid(z))return null;
 const i=clamp(Math.round(x/block)+4,0,8),j=clamp(Math.round((z-entry)/block),0,8);
 const dx=Math.abs(x-(i-4)*block),dz=Math.abs(z-entry-j*block);
 const along=dx<=dz,dist=along?dx:dz;
 if(dist>30||Math.abs(x)>extent+30)return null;
 return {inside:true,dist,y:base+.07,slope:0,heading:along?0:Math.PI/2,road:{label:along?avenues[i]:streets[j]}};
}
// Stop at the backs of sidewalks. Rounded corners provide room for trailer off-tracking.
function blocked(x,z){
 if(z<entry-64||z>exit+64)return false;
 if(Math.abs(x)>extent+43)return !Routes89.links.some(q=>Math.abs(q-z)<=43);
 if(z<entry-42&&Math.abs(Math.abs(x)-1080)<39)return false;
 if(z<entry-42||z>exit+42)return Math.abs(x)>43;
 const dx=Math.abs(x-round(x)),dz=Math.abs(z-round(z,entry));
 return dx>43&&dz>43&&dx+dz>102;
}
function contact(x,z,yaw,tail,alt,short){
 if(alt>2||z<entry-100||z>exit+100)return false;
 const check=(d,a)=>blocked(x+Math.sin(a)*d,z+Math.cos(a)*d);
 return check(0,yaw)||check(short?9:23,yaw)||check(short?-9:-19,tail);
}
const phase=(time,cross=false)=>{
 const t=(time+(cross?16:0))%32;
 return t<10?'green':t<12?'amber':'red';
};
function signalLimit(coord,dir,time,cross,speed){
 const offset=cross?0:entry,nearest=round(coord,offset);
 let target=nearest;
 if((target-coord)*dir<51)target+=block*dir;
 if(target<(cross?-extent:entry)||target>(cross?extent:exit))return Infinity;
 const dist=(target-coord)*dir-65;
 if(dist>410)return Infinity;
 const color=phase(time,cross);
 if(color==='green'||color==='amber'&&dist<speed*1.15)return Infinity;
 return Math.sqrt(2*8.2*Math.max(0,dist)/1.467);
}
const path=[];
for(let i=-4;i<=4;i++){
 const x=i*block,z=entry+(i+4)*block;
 path.push([{x,z:entry},{x,z:exit}],[{x:-extent,z},{x:extent,z}]);
}
const places=[
 {id:'downtown',kind:'explore',z:28200,x:7,label:'Downtown Toronto',short:'Downtown',side:1,labelAt:-9,district:'University Avenue',button:'Drive downtown',detail:'Enter the street grid from Highway 401. Turn left on King Street for the tower and stadium, or right on Queen Street for City Hall.'},
 {id:'401',kind:'explore',z:19845,x:7,label:'Highway 401',short:'Hwy 401',side:-1,labelAt:-12,district:'North of Summit',button:'Drive Highway 401',detail:'Follow the green signs. The road opens to two lanes each way for the last 3 km to downtown. Continue north through the city to the ocean bridge.'}
];
function guidance(x,z,yaw,time){
 const north=Math.cos(yaw)>=0;
 if(z<entry-42)return {street:z<start?'Summit · 401 North':'Highway 401',hint:north?((entry-z)/km).toFixed(2)+' km to downtown':'South to Summit'};
 if(z>exit+42)return {street:'North Coast',hint:north?'Ocean Bridge ahead':'South to downtown'};
 const vertical=Math.abs(Math.cos(yaw))>=Math.abs(Math.sin(yaw)),dir=(vertical?Math.cos(yaw):Math.sin(yaw))>0?1:-1;
 const idx=Math.round((vertical?x+extent:z-entry)/block),f=(vertical?z-entry:x+extent)/block;
 const next=dir>0?Math.floor(f+.057)+1:Math.ceil(f-.057)-1;
 const name=(vertical?avenues:streets)[idx]||'Downtown';
 const crossing=(vertical?streets:avenues)[next],meters=Math.round(Math.abs(next-f)*block*.3048);
 const color=phase(time,!vertical);
 return {street:name,hint:crossing?crossing+' · '+meters+' m':vertical?(dir>0?'North to Ocean Bridge':'South to Highway 401'):'Turn at the next corner',color:crossing?color:null};
}
window.City401={entry,start,taper,exit,end,extent,block,km,base,places,streets,avenues,path,districts,cityStops,profile,width,inGrid,inValley,street,contact,phase,signalLimit,guidance};
})();
