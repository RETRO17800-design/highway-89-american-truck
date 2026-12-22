/* The sky is built once, with periodic multi-scale noise for the cloud field.
   All views sample the same panorama. Coordinates wrap every full camera turn. */
window.Sky89=(()=>{
 const W=2048,H=512,cache=document.createElement('canvas'),c=cache.getContext('2d');
 cache.width=W;cache.height=H;
 const pixels=c.createImageData(W,H),p=pixels.data,table=new Float32Array(256*256);
 let seed=8961;function rand(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
 for(let i=0;i<table.length;i++)table[i]=rand();
 const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,f)=>a+(b-a)*f,smooth=x=>(x=clamp(x),x*x*(3-2*x));
 function noise(x,y,period){
  const i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j);
  const l=(i&(period-1))&255,r=((i+1)&(period-1))&255,t=(j&255)*256,u=((j+1)&255)*256;
  return mix(mix(table[t+l],table[t+r],a),mix(table[u+l],table[u+r],a),b)
 }
 function clouds(u,v){
  let f=0,w=.47;
  for(let n=16;n<=1024;n*=2){f+=w*noise(u*n+11,v*n+49,n);w*=.54}
  return f
 }
 for(let y=0;y<H;y++){
  let v=y/H,depth=(v+.4*v*v+1.1*v**6)*.193;
  const low=smooth((v-.65)*3.5),h=smooth(v*1.16);
  let r=22+138*h+78*low,g=63+126*h+29*low,b=111+95*h-6*low;
  for(let x=0;x<W;x++){
   const u=x/W,i=(y*W+x)*4;
   const field=clouds(u,depth),density=smooth((field-.44)*5.1)*smooth((1-v)*11)*(.15+.85*smooth((v-.04)*2));
   const light=smooth(.55+(clouds(u+.0014,depth-.005)-field)*6.5+(field-.52)*1.5);
   const grain=(rand()-.5)*2.6;
   p[i]=mix(r,150+light*102+low*25,density)+grain;
   p[i+1]=mix(g,168+light*79+low*12,density)+grain;
   p[i+2]=mix(b,190+light*46,density)+grain;
   p[i+3]=255
  }
 }
 c.putImageData(pixels,0,0);
 function paint(ctx,w,h,yaw,horizon){
  const height=Math.max(horizon,h*.64),width=height*5.9;
  const dx=((.5-yaw/(Math.PI*2))*width+w*.5)%width;
  ctx.fillStyle='#d8c1a9';ctx.fillRect(0,0,w,h);
  for(let x=dx-width;x<w;x+=width)ctx.drawImage(cache,x,horizon-height,width+.8,height);
  const sunX=w*.5+width*(Math.atan2(Math.sin(.43-yaw),Math.cos(.43-yaw))/6.28318),sunY=horizon-height*.23;
  if(sunX< -height||sunX>w+height)return;
  const g=ctx.createRadialGradient(sunX,sunY,0,sunX,sunY,height*.56);
  g.addColorStop(0,'#fffef4');g.addColorStop(.036,'#fff7d9');g.addColorStop(.046,'#ffeab2ca');
  g.addColorStop(.17,'#ffc88565');g.addColorStop(.5,'#ffcea02e');g.addColorStop(1,'#ffe39c00');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 }
 function lens(ctx,w,h){
  const g=ctx.createRadialGradient(w*.5,h*.46,h*.08,w*.5,h*.48,Math.hypot(w,h)*.54);
  g.addColorStop(0,'#ffcf8006');g.addColorStop(.65,'#0a1e3805');g.addColorStop(1,'#01132b48');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 }
 return {cache,paint,lens}
})();
