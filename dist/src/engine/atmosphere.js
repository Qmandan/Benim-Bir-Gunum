// Original panoramic atmosphere shared by CPU and Babylon renderers.
// Equirectangular convention: u = azimuth (+X from -Z), v = elevation from zenith.
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const hash=(x,y)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295};
function noise(x,y,period){const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy,s=u*u*(3-2*u),t=v*v*(3-2*v),k=i=>((i%period)+period)%period;return mix(mix(hash(k(ix),iy),hash(k(ix+1),iy),s),mix(hash(k(ix),iy+1),hash(k(ix+1),iy+1),s),t)}
export function weatherForDay(day){return (Math.max(1,Math.floor(day)||1)-1)%4===2?'cloudy':'clear'}
export function directionUV(x,y,z){return [((Math.atan2(x,-z)/TAU)%1+1)%1,.5-Math.asin(clamp(y/(Math.hypot(x,y,z)||1),-1,1))/Math.PI]}
export function atmosphereKey(frame){return [Math.floor((frame.minutes??720)/15),frame.weather??'clear'].join(':')}
export function makeAtmosphere({sky=[.58,.81,.95],minutes=720,weather='clear',sunDirection=[.2,-1,.35]}={},width=256,height=128){
 const rgba=new Uint8Array(width*height*4),sun=sunDirection.map(v=>-v/(Math.hypot(...sunDirection)||1)),daylight=clamp((sky[0]+sky[1]+sky[2]-.75)/1.4);
 for(let y=0;y<height;y++){const v=(y+.5)/height,elev=(.5-v)*Math.PI,ce=Math.cos(elev),sy=Math.sin(elev),haze=Math.exp(-Math.abs(sy)*6);
  for(let x=0;x<width;x++){const u=(x+.5)/width,a=u*TAU,sx=Math.sin(a)*ce,sz=-Math.cos(a)*ce;
   const toward=Math.max(0,sx*sun[0]+sy*sun[1]+sz*sun[2]),glow=Math.pow(toward,18)*daylight,disc=minutes>360&&minutes<1110?Math.pow(toward,1800)*daylight:0;
   const n=.56*noise(u*12+minutes*.0009,v*18,12)+.29*noise(u*24+minutes*.0018,v*36,24)+.15*noise(u*48+minutes*.0036,v*72,48);
   const cloud=clamp((n-(weather==='cloudy'?.38:.55))*6)*clamp((sy-.03)*5)*clamp((1-sy)*5)*(.35+.65*daylight);
   const horizon=sky.map((s,i)=>mix(s,[.78,.83,.83][i],haze*.43*daylight));
   const p=(y*width+x)*4;
   for(let i=0;i<3;i++){let base=horizon[i]*(.83+.17*haze)+glow*[.24,.18,.08][i];base=mix(base,(.72+.23*n)*(.48+.52*daylight),cloud*.88);rgba[p+i]=Math.round(clamp(base+disc*[.65,.60,.40][i])*255)}rgba[p+3]=255;
  }
 }return {rgba,width,height};
}
export function drawAtmosphere(raster,texture,{right,up,forward},focal){
 const {width:w,height:h,depth,rgba}=raster;
 // Two-pixel sky sampling is bounded and does not touch rendered geometry.
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  if(depth[y*w+x]&&depth[y*w+Math.min(w-1,x+1)]&&depth[Math.min(h-1,y+1)*w+x]&&depth[Math.min(h-1,y+1)*w+Math.min(w-1,x+1)])continue;
  const a=(x+.5-w/2)/focal,b=(h/2-y-.5)/focal;
  const [u,v]=directionUV(forward[0]+right[0]*a+up[0]*b,forward[1]+right[1]*a+up[1]*b,forward[2]+right[2]*a+up[2]*b);
  const tx=u*texture.width-.5,ty=Math.max(0,Math.min(texture.height-1,v*texture.height-.5)),ix=Math.floor(tx),iy=Math.floor(ty),fx=tx-ix,fy=ty-iy,wrap=x=>(x+texture.width)%texture.width;
  const p00=(iy*texture.width+wrap(ix))*4,p10=(iy*texture.width+wrap(ix+1))*4,p01=(Math.min(texture.height-1,iy+1)*texture.width+wrap(ix))*4,p11=(Math.min(texture.height-1,iy+1)*texture.width+wrap(ix+1))*4;
  const col=[0,1,2].map(k=>mix(mix(texture.rgba[p00+k],texture.rgba[p10+k],fx),mix(texture.rgba[p01+k],texture.rgba[p11+k],fx),fy));
  for(let j=y;j<Math.min(h,y+2);j++)for(let i=x;i<Math.min(w,x+2);i++){const q=j*w+i;if(depth[q])continue;rgba[q*4]=col[0];rgba[q*4+1]=col[1];rgba[q*4+2]=col[2]}
 }
}
// Outward/inward winding varies in legacy props; upward/side light for two-sided faces.
export function faceNormal(points){const [a,b,c]=points,u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;return n.map(v=>v/l)}
export function surfaceLight(normal,sun,inside=false){if(inside)return .82+.18*Math.abs(normal[1]);if(!sun)return 1;const len=Math.hypot(...sun)||1;const d=Math.abs(normal.reduce((a,v,i)=>a+v*sun[i],0)/len);return .67+.48*d}
