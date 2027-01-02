import {spatialBatches} from './mesh-batches.js';
import {detailVisible} from '../../dist/src/engine/detail-policy.js';
export const REGION_CELL=64,CHUNK_VERTICES=54000,PRELOAD_RADIUS=54,RETAIN_RADIUS=76,FRUSTUM_MARGIN=12;
function bounds(raw){const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<raw.length;i+=6)for(let j=0;j<3;j++){min[j]=Math.min(min[j],raw[i+j]);max[j]=Math.max(max[j],raw[i+j])}return {min,max};}
export function createRegionCatalog(raw,kinds,details=[]){
 const catalog=[];const stride=CHUNK_VERTICES*6;
 for(const group of spatialBatches(raw,kinds,REGION_CELL,details))for(let i=0;i<group.raw.length;i+=stride){
  const packed=Float32Array.from(group.raw.slice(i,i+stride));
  catalog.push({id:`${group.name}-${group.tile}-${Number(group.detail)}-${i}`,surface:group.name,tile:group.tile,detail:group.detail,raw:packed,vertices:packed.length/6,bounds:bounds(packed)});
 }
 return catalog;
}
export function horizontalDistance(b,eye){const dx=Math.max(b.min[0]-eye[0],0,eye[0]-b.max[0]),dz=Math.max(b.min[2]-eye[2],0,eye[2]-b.max[2]);return Math.hypot(dx,dz)}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d)};
// Conservative AABB/plane test; no centroid-only culling and no fixed horizontal
// radius can clip the wider landscape frustum. Camera convention matches Babylon.
export function viewVolume(frame,{far=130,near=.08,verticalSlope=1/1.28}={}){
 const f=norm(frame.forward),r=norm(cross(f,[0,1,0])),u=norm(cross(r,f));
 const right=Math.hypot(...r)>.5?r:[1,0,0],up=Math.hypot(...u)>.5?u:norm(cross(right,f));
 const hs=verticalSlope*(Number.isFinite(frame.aspect)&&frame.aspect>0?frame.aspect:1);
 const make=(a,s,b)=>norm(a.map((v,i)=>v*s+b[i]));
 const planes=[[f,-near],[f.map(v=>-v),far],[make(f,hs,right),0],[make(f,hs,right.map(v=>-v)),0],[make(f,verticalSlope,up),0],[make(f,verticalSlope,up.map(v=>-v)),0]];
 return {eye:frame.eye,planes};
}
export function intersectsView(b,view,margin=0){return view.planes.every(([n,d])=>{let sum=d;for(let i=0;i<3;i++)sum+=n[i]*((n[i]>=0?b.max[i]:b.min[i])-view.eye[i]);return sum>=-margin})}
// Residency is intentionally renderer-agnostic; create/release are supplied by
// Babylon (or tests). A full visible set is synchronously ready before drawing.
// Shared materials are not disposed by the chunk owner.
export function createWorldResidency(catalog,{create,release}){
 const resident=new Map();let uploads=0,releases=0,lastKey=null;
 const totalVertices=catalog.reduce((n,c)=>n+c.vertices,0);
 function update(frame,quality='auto'){
  const key=[...frame.eye,...frame.forward,frame.aspect,quality].join('|');if(key===lastKey)return;
  const view=viewVolume(frame),wanted=[],evict=[];
  for(const chunk of catalog){const loaded=resident.has(chunk.id),distance=horizontalDistance(chunk.bounds,frame.eye);
   const keep=chunk.detail?detailVisible(distance,quality,loaded):distance<=(loaded?RETAIN_RADIUS:PRELOAD_RADIUS)||intersectsView(chunk.bounds,view,loaded?FRUSTUM_MARGIN:0);
   if(keep&&!loaded)wanted.push(chunk);else if(!keep&&loaded)evict.push(chunk);
  }
  for(const chunk of evict){const item=resident.get(chunk.id);release(item.mesh);resident.delete(chunk.id);releases++}
  for(const chunk of wanted){const mesh=create(chunk);resident.set(chunk.id,{chunk,mesh});uploads++}
  lastKey=key;
 }
 function stats(){let residentVertices=0,detailVertices=0;for(const {chunk} of resident.values()){residentVertices+=chunk.vertices;if(chunk.detail)detailVertices+=chunk.vertices}return {totalChunks:catalog.length,residentChunks:resident.size,totalVertices,residentVertices,detailVertices,uploads,releases}}
 return {update,stats,get meshes(){return [...resident.values()].map(v=>v.mesh)},get ids(){return [...resident.keys()]}};
}
