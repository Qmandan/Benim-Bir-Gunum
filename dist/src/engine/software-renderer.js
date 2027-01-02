import {detailVisible} from './detail-policy.js';
import {faceBounds,inView} from './frustum.js';
import {makeGroundShadowMask} from './ground-shadows.js';
import {data,isCity} from '../world/osm/city-network.js';
import {makeAtmosphere,atmosphereKey,drawAtmosphere,faceNormal} from './atmosphere.js';
import {interiorLightAt,roomAt,daylightWeight,outdoorLightAt,makeInteriorShadowMask} from './interior-lighting.js';
import {faces,solids} from './geometry.js';
import {surfaceUV,surfacePixels} from './materials/surfaces.js';
import {makeRaster,clipNear} from './depth-raster.js';
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export function softwareRenderer(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw Error('No canvas support');
 const off=document.createElement('canvas'),out=off.getContext('2d',{alpha:false});
 const tiles=new Map(),cell=24,tex=new Map();
 for(const face of faces){
  const xs=face.p.map(p=>p[0]),zs=face.p.map(p=>p[2]);
  // Store texture coordinates once for each static polygon, including glass quads.
  const item={...face,normal:faceNormal(face.p),bound:faceBounds(face.p),ground:face.surface!=='water'&&face.p.every(p=>p[1]<.065&&p[1]>-.1),uv:face.surface&&face.surface!=='plain'?surfaceUV(face.p,face.surface):null};
  const zones=face.p.map(p=>roomAt(p[0],p[2]));
  if(zones.some(Boolean))item.lightSamples=face.p.map((p,i)=>[interiorLightAt(p,item.normal,0,zones[i]),interiorLightAt(p,item.normal,720,zones[i])]);
  for(let i=Math.floor(Math.min(...xs)/cell);i<=Math.floor(Math.max(...xs)/cell);i++)for(let j=Math.floor(Math.min(...zs)/cell);j<=Math.floor(Math.max(...zs)/cell);j++){const k=i+','+j;if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(item)}
 }
 let visibleKey='',visibleSet=null;
 function visible(eye){const key=[Math.floor((eye[0]-65)/cell),Math.floor((eye[0]+65)/cell),Math.floor((eye[2]-65)/cell),Math.floor((eye[2]+65)/cell)].join(':');if(key===visibleKey&&visibleSet)return visibleSet;let set=new Set();for(let i=Math.floor((eye[0]-65)/cell);i<=Math.floor((eye[0]+65)/cell);i++)for(let j=Math.floor((eye[2]-65)/cell);j<=Math.floor((eye[2]+65)/cell);j++)for(const f of tiles.get(i+','+j)||[])set.add(f);visibleKey=key;visibleSet=set;return set}
 let previousEye=null,previousForward=null,stillSince=0;
 let raster=null,image=null,last=0,adaptive=640,quality='auto',lastKey='',unchanged=0,atmosphere=null,groundMask=null,interiorMask=null;
 function texture(name,depth){const size=quality==='low'||depth>32?64:depth>15?128:256,key=name+':'+size;if(!tex.has(key))tex.set(key,surfacePixels(name,size));return tex.get(key)}
 function draw(frame){
  const {eye,right,forward,up,sky,light,entities=[],sunDirection,inside}=frame;
  const now=performance.now();
  const moving=!previousEye||Math.hypot(...eye.map((x,i)=>x-previousEye[i]))>.018||Math.hypot(...forward.map((x,i)=>x-previousForward[i]))>.009;
  if(moving)stillSince=now;
  const still=now-stillSince>260;
  if(now-last<(still?90:42))return;last=now;previousEye=[...eye];previousForward=[...forward];
  const limit=quality==='low'?360:quality==='high'?(still?1180:900):still?Math.max(800,adaptive):adaptive;
  const ratio=canvas.height/Math.max(1,canvas.width),w=Math.max(160,Math.min(canvas.width,limit,Math.round(Math.sqrt(limit*limit*.8/ratio)))),h=Math.max(100,Math.round(w*ratio));
  if(!raster||raster.width!==w||raster.height!==h){off.width=w;off.height=h;raster=makeRaster(w,h);image=out.createImageData(w,h)}
  const f=h*.64,near=.08; raster.clear(sky);
  const daylight=daylightWeight(frame.minutes);
  const useInterior=inside&&quality!=='low';if(useInterior)interiorMask=makeInteriorShadowMask(solids,eye,interiorMask);
  const useShadows=!inside&&frame.minutes>=360&&frame.minutes<1110&&isCity(eye[0],eye[2])&&quality!=='low';if(useShadows)groundMask=makeGroundShadowMask(data.buildings,data.scale,eye,sunDirection,frame.minutes,groundMask);
  function paint(face){
   if(face.detail&&face.bound){face.detailActive=detailVisible(Math.max(0,Math.hypot(face.bound.c[0]-eye[0],face.bound.c[2]-eye[2])-face.bound.r),quality,face.detailActive);if(!face.detailActive)return;}
   if(face.bound&&!inView(face.bound,eye,right,up,forward,w/(2*f),h/(2*f)))return;
   const poly0=face.p,normal=face.normal||faceNormal(poly0),floor=face.ground??(face.surface!=='water'&&poly0.every(p=>p[1]<.065&&p[1]>-.1));
   const shadow=useInterior&&poly0.every(p=>p[1]<.086&&p[1]>-.1)&&face.surface!=='water'?interiorMask:useShadows&&floor?groundMask:null;
   if(face.frontOnly){const [a,b,c]=poly0,ex=b[0]-a[0],ez=b[2]-a[2];if(Math.abs(c[1]-a[1])>.01&&(-ez*(eye[0]-a[0])+ex*(eye[2]-a[2]))>0)return}
   let min=Infinity,max=-Infinity,depth=0,poly=[];
   for(let i=0;i<poly0.length;i++){const p=poly0[i],d=[p[0]-eye[0],p[1]-eye[1],p[2]-eye[2]],z=dot(d,forward),uv=face.uv?.[i]||[0,0];poly.push([dot(d,right),dot(d,up),z,...uv,p[0],p[2],...(inside?(face.lightSamples?face.lightSamples[i][0].map((v,j)=>v+(face.lightSamples[i][1][j]-v)*daylight):face.bound?[.93,.93,.93]:interiorLightAt(p,normal,frame.minutes)):[1,1,1])]);min=Math.min(min,z);max=Math.max(max,z);depth+=z}
   if(max<near||min>65)return; if(min<near)poly=clipNear(poly,near);if(poly.length<3)return;
   const projected=poly.map(p=>{const iz=1/p[2];return [w/2+p[0]*f*iz,h/2-p[1]*f*iz,iz,p[3]*iz,p[4]*iz,p[5]*iz,p[6]*iz,p[7]*iz,p[8]*iz,p[9]*iz]});
   if(projected.every(p=>p[0]<0)||projected.every(p=>p[0]>w)||projected.every(p=>p[1]<0)||projected.every(p=>p[1]>h))return;
   depth/=poly0.length;
   const fog=inside?0:Math.max(0,Math.min(.86,(depth-21)/53));
   const shade=inside?1:outdoorLightAt(normal,poly0[0],eye,sunDirection);
   const color=face.k.map((v,i)=>(v*light*shade*(1-fog)+sky[i]*fog)*255),map=face.uv&&depth<55?texture(face.surface,depth):null;
   for(let j=1;j<projected.length-1;j++)raster.triangle(projected[0],projected[j],projected[j+1],color,map,shadow,inside,quality==='high'||quality==='auto'&&still);
  }
  for(const face of visible(eye))paint(face);
  for(const e of entities){const a=e.yaw||0,c=Math.cos(a),s=Math.sin(a);for(const face of e.mesh.faces)paint({k:face.k,surface:face.surface,uv:face.surface&&face.surface!=='plain'?surfaceUV(face.p,face.surface):null,p:face.p.map(([x,y,z])=>[x*c+z*s+e.x,y+(e.y||0),-x*s+z*c+e.z])})}
  if(!inside){const key=atmosphereKey(frame);if(key!==lastKey||!atmosphere){atmosphere=makeAtmosphere(frame);lastKey=key}drawAtmosphere(raster,atmosphere,frame,f)}
  image.data.set(raster.rgba);out.putImageData(image,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=quality==='high'?'high':'medium';ctx.drawImage(off,0,0,canvas.width,canvas.height);
  const elapsed=performance.now()-now;if(quality==='auto'){if(!still&&elapsed>78&&adaptive>440){adaptive=Math.max(440,adaptive-40);unchanged=0}else if(elapsed<30){if(++unchanged>35&&adaptive<800){adaptive+=20;unchanged=0}}else unchanged=0}
 }
 return {software:true,mode:'depth-canvas',resize(){},draw,setQuality(value){quality=value;adaptive=640}};
}

