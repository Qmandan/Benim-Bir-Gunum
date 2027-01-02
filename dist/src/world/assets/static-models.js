import {surfaceTriangle,withSurface,withOffset} from '../../engine/geometry.js';
import bed from './generated/bed.js';
import sofa from './generated/sofa.js';
import bench from './generated/bench.js';
import umbrella from './generated/umbrella.js';
import pavilion from './generated/pavilion.js';
import sedan from './generated/car-sedan.js';
import hatch from './generated/car-hatch.js';
import crossover from './generated/car-crossover.js';
import playground from './generated/playground.js';
export const models=Object.freeze({bed,sofa,bench,umbrella,pavilion,'car-sedan':sedan,'car-hatch':hatch,'car-crossover':crossover,playground});
const cache=new Map();
function unpack64(s,signed){
 const bytes=Uint8Array.from(atob(s),v=>v.charCodeAt(0)),view=new DataView(bytes.buffer);
 return Array.from({length:bytes.length/2},(_,i)=>signed?view.getInt16(i*2,true)/1000:view.getUint16(i*2,true));
}
export function decodeStaticModel(id){
 if(!models[id])throw Error('Unknown model '+id);
 if(!cache.has(id))cache.set(id,models[id].groups.map(g=>({...g,positions:unpack64(g.positions,true),indices:unpack64(g.indices,false)})));
 return cache.get(id);
}
// Placement uses same game axes and collision registry; models do not invent collision.
export function drawStaticModel(id,x=0,y=0,z=0,scale=1,yaw=0,colorOverrides={}){
 if(![x,y,z,scale,yaw].every(Number.isFinite)||scale<=0)throw Error('Invalid model placement');
 const c=Math.cos(yaw),s=Math.sin(yaw);
 withOffset(x,y,z,()=>{for(const g of decodeStaticModel(id)){
  const point=i=>{const j=i*3,a=g.positions[j]*scale,b=g.positions[j+2]*scale;return [a*c+b*s,g.positions[j+1]*scale,-a*s+b*c]};
  withSurface(g.surface,()=>{for(let i=0;i<g.indices.length;i+=3)surfaceTriangle(point(g.indices[i]),point(g.indices[i+1]),point(g.indices[i+2]),colorOverrides[g.surface]||g.color)});
 }});
}
