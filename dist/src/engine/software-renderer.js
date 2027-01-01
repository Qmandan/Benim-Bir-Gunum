import {faces} from './geometry.js';
export function softwareRenderer(canvas){
const ctx=canvas.getContext('2d',{alpha:false});
if(!ctx){document.getElementById('error').hidden=false;throw Error('No canvas support')}
let last=0;
return {software:true,resize(){},draw({eye,right,forward,up,aspect,sky,light,entities=[]}){
const now=performance.now();if(now-last<45)return;last=now;
const w=canvas.width,h=canvas.height,f=h*.64,near=.08;
const rgb=a=>'rgb('+a.map(v=>Math.round(Math.min(1,Math.max(0,v))*255)).join(',')+')';
ctx.fillStyle=rgb(sky);ctx.fillRect(0,0,w,h);
let items=[];
const dynamic=entities.flatMap(e=>{let a=e.yaw||0,c=Math.cos(a),s=Math.sin(a);return e.mesh.faces.map(face=>({k:face.k,p:face.p.map(([x,y,z])=>[x*c+z*s+e.x,y+(e.y||0),-x*s+z*c+e.z])}))});
for(const face of [...faces,...dynamic]){
let poly=[], min=Infinity,max=-Infinity,depth=0;
for(const p of face.p){let x=p[0]-eye[0],y=p[1]-eye[1],z=p[2]-eye[2];let q=[x*right[0]+y*right[1]+z*right[2],x*up[0]+y*up[1]+z*up[2],x*forward[0]+y*forward[1]+z*forward[2]];poly.push(q);min=Math.min(min,q[2]);max=Math.max(max,q[2]);depth+=q[2]}
if(max<near||min>65)continue;
if(min<near){let clipped=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length];if(a[2]>=near)clipped.push(a);if((a[2]>=near)!=(b[2]>=near)){let t=(near-a[2])/(b[2]-a[2]);clipped.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,near])}}poly=clipped}
if(poly.length<3)continue;
let xy=poly.map(p=>[w/2+p[0]*f/p[2],h/2-p[1]*f/p[2]]);
if(xy.every(p=>p[0]<0)||xy.every(p=>p[0]>w)||xy.every(p=>p[1]<0)||xy.every(p=>p[1]>h))continue;
depth/=face.p.length;let fog=Math.max(0,Math.min(.82,(depth-21)/53));
let floor=face.p.every(p=>p[1]<.075);
items.push({xy,c:rgb(face.k.map((v,i)=>v*light*(1-fog)+sky[i]*fog)),d:floor?1000-Math.max(...face.p.map(p=>p[1]))*1000+depth*.001:depth});
}
items.sort((a,b)=>b.d-a.d);
for(const v of items){ctx.fillStyle=v.c;ctx.beginPath();ctx.moveTo(...v.xy[0]);for(let i=1;i<v.xy.length;i++)ctx.lineTo(...v.xy[i]);ctx.closePath();ctx.fill();ctx.strokeStyle=v.c;ctx.lineWidth=.65;ctx.stroke()}
}}}
