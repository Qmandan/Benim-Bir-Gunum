import {faces} from './geometry.js';
import {surfaceUV} from './materials/surfaces.js';
import {createCanvasSurfaces} from './materials/canvas-surfaces.js';
export function softwareRenderer(canvas){
const ctx=canvas.getContext('2d',{alpha:false});
if(!ctx){document.getElementById('error').hidden=false;throw Error('No canvas support')}
let last=0;const paintSurface=createCanvasSurfaces(ctx);
// Static spatial culling: only draw nearby geometry in the larger GIS world.
const tiles=new Map(),cell=25;
for(const face of faces){let xs=face.p.map(p=>p[0]),zs=face.p.map(p=>p[2]);for(let i=Math.floor(Math.min(...xs)/cell);i<=Math.floor(Math.max(...xs)/cell);i++)for(let j=Math.floor(Math.min(...zs)/cell);j<=Math.floor(Math.max(...zs)/cell);j++){let k=i+','+j;if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(face)}}
function visibleFaces(eye){let set=new Set();for(let i=Math.floor((eye[0]-70)/cell);i<=Math.floor((eye[0]+70)/cell);i++)for(let j=Math.floor((eye[2]-70)/cell);j<=Math.floor((eye[2]+70)/cell);j++)for(let f of tiles.get(i+','+j)||[])set.add(f);return set}
return {software:true,resize(){},draw({eye,right,forward,up,aspect,sky,light,entities=[]}){
const now=performance.now();if(now-last<45)return;last=now;
const w=canvas.width,h=canvas.height,f=h*.64,near=.08;
const rgb=a=>'rgb('+a.map(v=>Math.round(Math.min(1,Math.max(0,v))*255)).join(',')+')';
const skyGradient=ctx.createLinearGradient(0,0,0,h*.78);skyGradient.addColorStop(0,rgb(sky.map((v,i)=>v*(i===2?.91:.82))));skyGradient.addColorStop(.7,rgb(sky));skyGradient.addColorStop(1,rgb(sky.map(v=>v*.88+.12)));ctx.fillStyle=skyGradient;ctx.fillRect(0,0,w,h);
let items=[];
const dynamic=entities.flatMap(e=>{let a=e.yaw||0,c=Math.cos(a),s=Math.sin(a);return e.mesh.faces.map(face=>({k:face.k,p:face.p.map(([x,y,z])=>[x*c+z*s+e.x,y+(e.y||0),-x*s+z*c+e.z])}))});
for(const face of [...visibleFaces(eye),...dynamic]){
// A building roof is an upward surface, never visible from beneath it.
if(face.surface==='roof'&&face.p.every(p=>p[1]>=eye[1]-.01))continue;
// Detailed footprint walls/panels are authored in CCW ground winding. Ignore the
// back wall to avoid painter artefacts when a façade is close to the camera.
if(face.frontOnly||face.surface==='plaster'||face.surface==='glass'){
 const [a,b,c]=face.p,ex=b[0]-a[0],ez=b[2]-a[2];
 if(Math.abs(c[1]-a[1])>.01&&(-ez*(eye[0]-a[0])+ex*(eye[2]-a[2]))>0)continue;
}
let poly=[], min=Infinity,max=-Infinity,depth=0;
for(const p of face.p){let x=p[0]-eye[0],y=p[1]-eye[1],z=p[2]-eye[2];let q=[x*right[0]+y*right[1]+z*right[2],x*up[0]+y*up[1]+z*up[2],x*forward[0]+y*forward[1]+z*forward[2]];poly.push(q);min=Math.min(min,q[2]);max=Math.max(max,q[2]);depth+=q[2]}
if(max<near||min>65)continue;
if(min<near){let clipped=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length];if(a[2]>=near)clipped.push(a);if((a[2]>=near)!=(b[2]>=near)){let t=(near-a[2])/(b[2]-a[2]);clipped.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,near])}}poly=clipped}
if(poly.length<3)continue;
let xy=poly.map(p=>[w/2+p[0]*f/p[2],h/2-p[1]*f/p[2]]);
if(xy.every(p=>p[0]<0)||xy.every(p=>p[0]>w)||xy.every(p=>p[1]<0)||xy.every(p=>p[1]>h))continue;
depth/=face.p.length;let fog=Math.max(0,Math.min(.82,(depth-21)/53));
let floor=face.p.every(p=>p[1]<.075);
items.push({xy,depth,surface:face.surface,uv:face.surface&&face.surface!=='plain'&&min>=near&&depth<34?surfaceUV(face.p,face.surface):null,c:rgb(face.k.map((v,i)=>v*light*(1-fog)+sky[i]*fog)),d:floor?1000-Math.max(...face.p.map(p=>p[1]))*1000+depth*.001:depth});
}
items.sort((a,b)=>b.d-a.d);
for(const v of items){ctx.fillStyle=v.c;ctx.beginPath();ctx.moveTo(...v.xy[0]);for(let i=1;i<v.xy.length;i++)ctx.lineTo(...v.xy[i]);ctx.closePath();ctx.fill();ctx.strokeStyle=v.c;ctx.lineWidth=.65;ctx.stroke();paintSurface(v,f)}
}}}
