import {surfacePixels,surfaceUV,surfaces} from './surfaces.js';
// Screen-space affine approximation of tiled material maps for no-WebGL devices.
export function createCanvasSurfaces(ctx){
 const patterns=new Map(),size=128;
 function pattern(name){
  if(patterns.has(name))return patterns.get(name);
  const off=document.createElement('canvas');off.width=off.height=size;
  const c=off.getContext('2d'),d=c.createImageData(size,size);d.data.set(surfacePixels(name,size).rgba);c.putImageData(d,0,0);
  const p=ctx.createPattern(off,'repeat');patterns.set(name,p);return p;
 }
 function transform(xy,uv){
  const [a,b,c]=xy,[u,v,w]=uv.map(p=>p.map(n=>n*size));
  const du=v[0]-u[0],dv=v[1]-u[1],eu=w[0]-u[0],ev=w[1]-u[1],det=du*ev-dv*eu;
  if(Math.abs(det)<.01)return null;
  const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],
   A=(dx*ev-ex*dv)/det,B=(dy*ev-ey*dv)/det,C=(ex*du-dx*eu)/det,D=(ey*du-dy*eu)/det;
  if(![A,B,C,D].every(Number.isFinite)||Math.max(Math.abs(A),Math.abs(B),Math.abs(C),Math.abs(D))>16)return null;
  return new DOMMatrix([A,B,C,D,a[0]-A*u[0]-C*u[1],a[1]-B*u[0]-D*u[1]]);
 }
 return function paint(v,focal){
  if(!v.surface||v.surface==='plain'||v.depth>34||v.xy.length<3)return;
  const p=pattern(v.surface);if(!p)return;
  let m=v.uv?transform(v.xy,v.uv):null;
  if(!m){const k=Math.max(.12,Math.min(3,focal*(surfaces[v.surface]?.tile||1)/(Math.max(.5,v.depth)*size)));m=new DOMMatrix([k,0,0,k,0,0]);}
  p.setTransform(m);ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=v.surface==='glass'?.67:Math.max(.25,.98-v.depth/60);
  ctx.fillStyle=p;ctx.fill();ctx.restore();
  if(v.surface==='glass'){
   let ys=v.xy.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys);if(hi-lo>4){const g=ctx.createLinearGradient(0,lo,0,hi);g.addColorStop(0,'rgba(194,225,235,.49)');g.addColorStop(.4,'rgba(145,189,204,.18)');g.addColorStop(.48,'rgba(226,239,230,.23)');g.addColorStop(.54,'rgba(27,44,52,.10)');g.addColorStop(1,'rgba(19,31,39,.37)');ctx.fillStyle=g;ctx.fill();if(v.depth<18){ctx.save();ctx.strokeStyle='rgba(224,225,218,.60)';ctx.lineWidth=Math.max(.65,Math.min(3.3,focal*.019/Math.max(.6,v.depth)));ctx.stroke();ctx.restore()}}
  }
  if(v.surface==='plaster'){
   let ys=v.xy.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys);
   if(hi-lo>8){const g=ctx.createLinearGradient(0,lo,0,hi);g.addColorStop(0,'rgba(255,249,228,.07)');g.addColorStop(.75,'rgba(60,51,40,.02)');g.addColorStop(1,'rgba(55,47,39,.18)');ctx.fillStyle=g;ctx.fill()}
  }
 };
}
