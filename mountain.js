/* Route geography for the US 89 mountain pass. */
(() => {
'use strict';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
const from=9700,to=15100;
const range=(z,start,end,fade)=>smooth((z-start)/fade)*smooth((end-z)/fade);
function width(z){
 const alpine=range(z,from-240,to+270,390);
 const pinch=(.35+.65*Math.pow(Math.sin(z*.0043),2))*alpine;
 return 12.6-2.40*alpine-1.08*pinch;
}
function grade(z){
 const peak=285*smooth((z-9410)/3090);
 const descent=245*smooth((z-12650)/2940);
 return peak-descent+14*range(z,9950,15350,660)*Math.sin((z-10020)/295);
}
function bend(z){
 const alpine=range(z,from-470,to+580,620), t=z-9700;
 return alpine*(105*Math.sin(t/252)+29*Math.sin(t/106)+26*Math.sin(t/470));
}
window.HighwayMountain={width,grade,bend,from,to};
})();
