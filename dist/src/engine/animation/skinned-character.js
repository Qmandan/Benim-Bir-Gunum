import rig from './ajian/rig.js';
import {jointNames,rotate} from './ajian-motion.js';
import packed from '../../world/life/models/generated/human-rig.js';
import {surfaceTriangle,withSurface,mesh} from '../geometry.js';
export const skinInfo=Object.freeze({triangles:packed.triangles,usedJoints:packed.usedJoints,sourceHash:packed.sourceHash});
const rest=rig.ids.map(id=>rig.rest[id]);const headIndex=jointNames.indexOf('head');
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
function ints(s,signed){const b=bytes(s),v=new DataView(b.buffer);return Array.from({length:b.length/2},(_,i)=>signed?v.getInt16(i*2,true)/1000:v.getUint16(i*2,true))}
let groups;
function data(){
 if(!groups)groups=packed.groups.map(g=>({material:g.material,pos:ints(g.positions,true),indices:ints(g.indices,false),joints:bytes(g.joints),weights:bytes(g.weights)}));return groups;
}
const skin=['#e1af89','#bd825c','#926044','#efc3a4','#d49c76','#f1c6a0'],hair=['#4c3429','#302726','#77503b','#94724c','#45362d','#855839'],shirts=['#647e8d','#b46f70','#c3a258','#6c8465','#9c83a6','#62758e'],pants=['#455666','#566d79','#605e51','#506477','#495a6d','#363d43'];
function style(name,i){switch(name){case 'skin':return ['skin',skin[i]];case 'hair':return ['hair',hair[i]];case 'textile':return ['textile',shirts[i]];case 'denim':return ['denim',pants[i]];case 'rubber':return ['rubber','#45494d'];case 'sole':return ['rubber','#d9d4c9'];case 'eye-white':return ['plain','#f6ede4'];case 'iris':return ['plain','#49382b'];default:return ['textile','#e8dec8']}}
export function deformCharacter(joints,{child=false}={}){
 if(!jointNames.every(n=>joints[n]?.position?.every(Number.isFinite)&&joints[n]?.rotation?.every(Number.isFinite)))throw Error('Incomplete skin pose');
 const values=jointNames.map(n=>joints[n]),root=values[0].position,scale=child?.66:.88;
 let minY=Infinity;
 const result=data().map(g=>{
  const pos=new Float32Array(g.pos.length);
  for(let i=0;i<g.pos.length/3;i++){
   const p=i*3;let x=0,y=0,z=0;
   for(let k=0;k<4;k++){let w=g.weights[i*4+k]/255;if(!w)continue;
    const n=g.joints[i*4+k],base=rest[n],j=values[n],headScale=child&&n===headIndex?1.10:1;
    const q=rotate(j.rotation,[(g.pos[p]-base[0])*headScale,(g.pos[p+1]-base[1])*headScale,(-g.pos[p+2]-base[2])*headScale]);
    x+=(q[0]+j.position[0]-root[0])*w;y+=(q[1]+j.position[1])*w;z-=(q[2]+j.position[2]-root[2])*w;
   }
   pos[p]=x*scale;pos[p+1]=y*scale;pos[p+2]=z*scale;minY=Math.min(minY,pos[p+1]);
  }
  return {...g,pos};
 });
 // Horizontal root belongs to navigation; exact lowest skinned vertex defines local ground.
 for(const g of result)for(let i=1;i<g.pos.length;i+=3)g.pos[i]-=minY;
 return result;
}
export function riggedCharacterMesh(variant,joints,child=false){
 const i=((variant%6)+6)%6,groups=deformCharacter(joints,{child});
 const result=mesh(()=>{for(const g of groups){
  const [surface,color]=style(g.material,i);const at=n=>[g.pos[n*3],g.pos[n*3+1],g.pos[n*3+2]];
  withSurface(surface,()=>{for(let k=0;k<g.indices.length;k+=3)surfaceTriangle(at(g.indices[k]),at(g.indices[k+1]),at(g.indices[k+2]),color)});
 }});
 result.smooth=true;result.rigged=true;return result;
}
