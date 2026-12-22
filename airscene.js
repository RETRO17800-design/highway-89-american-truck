const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),keys=H89.inputs();
let W,H,focal,eye,right,up,front,batch=[],view=0,j,paused=false,audio,gain,motor;
const tau=Math.PI*2,pi=Math.PI;
function resize(){let d=H89.resolution();W=innerWidth;H=innerHeight;canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
resize();onresize=resize;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function face(points,color,layer=0){
 let pts=points.map(p=>{let a=[p[0]-eye[0],p[1]-eye[1],p[2]-eye[2]];return [dot(a,right),dot(a,up),dot(a,front)]});
 if(pts.every(p=>p[2]<1))return;
 if(pts.some(p=>p[2]<1)){
 let out=[];pts.forEach((p,i)=>{let q=pts[(i+1)%pts.length];if(p[2]>=1)out.push(p);if((p[2]>=1)!=(q[2]>=1)){let t=(1-p[2])/(q[2]-p[2]);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),1])}});pts=out}
 const poly=pts.map(([x,y,z])=>[W/2+x*focal/z,H*.46-y*focal/z]);
 if(poly.every(p=>p[0]<0)||poly.every(p=>p[0]>W)||poly.every(p=>p[1]<0)||poly.every(p=>p[1]>H))return;
 batch.push([pts.reduce((a,p)=>a+p[2],0)/pts.length-layer,color,poly])
}
const apronTexture=new Image();
let asphaltPattern;
apronTexture.onload=()=>{asphaltPattern=ctx.createPattern(apronTexture,'repeat');if(asphaltPattern&&typeof DOMMatrix!=='undefined')asphaltPattern.setTransform(new DOMMatrix().scale(.22))};
apronTexture.src='textures/asphalt.png';
const asphaltAreas=new Set(['#313c49','#58636a','#546069']);
function paint(){batch.sort((a,b)=>b[0]-a[0]);for(let [,co,p] of batch){ctx.beginPath();p.forEach(a=>ctx.lineTo(...a));ctx.closePath();ctx.fillStyle=ctx.strokeStyle=co;ctx.fill();ctx.lineWidth=.5;ctx.stroke();if(asphaltPattern&&asphaltAreas.has(co)){ctx.save();ctx.globalAlpha=.34;ctx.fillStyle=asphaltPattern;ctx.fill();ctx.restore()}}batch=[]}
function rect(x,z,w,d,col,layer=0,y=0){face([[x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2]],col,layer)}
function box(x,y,z,w,h,d,co='#b6c4cb',roof='#e2e6e3'){
 const b=[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],t=b.map(([a,b,c])=>[a,b+h,c]);
 for(let i=0;i<4;i++){let n=(i+1)%4;face([b[i],b[n],t[n],t[i]],i%2?co:roof)}
 face(t,roof)
}
function craft(x,y,z,heading,bank,pitch,scale,co,player=false){
 let sn=Math.sin(heading),cs=Math.cos(heading),b=bank*rad,p=pitch*rad;
 function pt(X,Y,Z){
 const a=(X*Math.cos(b)+Y*Math.sin(b))*scale,h=(Y*Math.cos(b)-X*Math.sin(b))*scale;
 const v=Z*scale*Math.cos(p)-h*Math.sin(p);
 return [x+a*cs+v*sn,y+16*scale+h*Math.cos(p)+Z*scale*Math.sin(p),z+v*cs-a*sn]}
 const polygon=(arr,c,l=0)=>face(arr.map(t=>pt(...t)),c,l);
 let pale='#d4e0eb',gold='#e9ad54',navy=co;
 function tube(cx,cy,rings,steps,skin){
 const ring=(i,k)=>[cx+rings[i][1]*Math.cos(k*tau/steps),cy+rings[i][1]*Math.sin(k*tau/steps)+(rings[i][2]||0),rings[i][0]];
 for(let i=1;i<rings.length;i++)for(let k=0;k<steps;k++)polygon([ring(i-1,k),ring(i,k),ring(i,k+1),ring(i-1,k+1)],skin(k,i,Math.sin((k+.5)*tau/steps)));
 }
 for(const d of [-1,1]){
 polygon([[d*6,-2,31],[d*106,5,-34],[d*107,5,-43],[d*8,-2,-17]],'#aec2d2');
 polygon([[d*7,-1,30],[d*105,6,-34],[d*104,6,-32],[d*7,-1,34]],'#f5fbfc');
 polygon([[d*106,5,-34],[d*110,16,-42],[d*110,16,-47],[d*107,5,-43]],navy);
 polygon([[d*7,4,-72],[d*41,7,-97],[d*40,7,-104],[d*6,4,-92]],pale);
 if(player)polygon([[d*15,-1,-13],[d*74,3,-35],[d*73,3-j.flap*2,-40],[d*14,-1-j.flap*3,-21]],'#879eb3');
 tube(d*39,-6,[[-7,4],[0,6],[18,6.2],[20,5.7]],player?12:6,(k,i,t)=>i===3?pale:t>0?navy:'#162a42');
 for(let a of [-7,20])polygon(Array.from({length:10},(_,k)=>[39*d+5*Math.sin(k*tau/10),-6+5*Math.cos(k*tau/10),a]),'#192737');
 }
 const n=player?36:10;
 tube(0,0,[[-110,.5,6],[-87,5,4],[-54,10],[65,10],[85,9],[99,5,-1],[106,.3,-2]],n,(k,i,t)=>t<-.46?navy:t<-.19?gold:t<.1?'#9ab0c6':t<.52?'#dbe5ec':'#f5faff');
 polygon([[-.2,6,-54],[0,48,-99],[0,48,-112],[0,5,-101]],navy,1);
 polygon([[-1.5,7,-100],[0,48,-112],[1.5,7,-100]],navy,2);
 if(player){
 for(const d of [-1,1]){
 polygon([[d*1.5,4,99],[d*6.5,4.6,91],[d*7,1.6,93],[d*1.5,1.1,102]],'#142938',5);
 for(let z of [-49,56])polygon([[d*10,-1,z],[d*10,5,z],[d*10,5,z+3],[d*10,-1,z+3]],'#c4d1d8',3);
 polygon([[d*109,15,-45],[d*111,17,-46],[d*111,16,-43]],d<0?'#ff5536':'#5bff9f',5);
 polygon([[d,24,-77],[d,34,-87],[d,34,-104],[d,30,-96]],gold,4);
 for(let h=-49;h<67;h+=4)polygon([[d*10,1,h],[d*10,3,h],[d*10,3,h+1.8],[d*10,1,h+1.8]],'#182b41',2);
 }
 if(j.gear)for(const [a,v] of [[-11,-9],[11,-9],[0,69]]){
 polygon([[a-.7,-5,v],[a+.7,-5,v],[a+.7,-15,v],[a-.7,-15,v]],'#607382');
 for(const t of [-1,1])polygon(Array.from({length:8},(_,k)=>[a+t,-14+2*Math.sin(k*tau/8),v+2*Math.cos(k*tau/8)]),'#121b27')
 }
 }
}
const fleet=['#cd3347','#165487','#0a7b79','#762e58','#e28528'];
