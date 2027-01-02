// Offline skinned GLB compiler. Only the project's named Ajian reference rig is accepted.
import {NodeIO} from '@gltf-transform/core';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {jointNames} from '../../dist/src/engine/animation/ajian-motion.js';
const input=new URL('../../assets-src/characters/human-rig.glb',import.meta.url),bytes=await readFile(input);
const r=(await new NodeIO().readBinary(bytes)).getRoot(),groups=new Map(),used=new Set();
if(r.listSkins().length!==1||r.listSkins()[0].listJoints().length!==51||r.listAnimations().length||r.listTextures().length)throw Error('Unexpected character skin');
const names=r.listSkins()[0].listJoints().map(n=>n.getName());
if(new Set(names).size!==51||!jointNames.every(n=>names.includes(n)))throw Error('Invalid joint names');
for(const n of r.listNodes().filter(n=>n.getMesh())){
 if(!n.getSkin())throw Error('Unskinned character part');
 // Project Blender export keeps geometry in common rest space.
 const m=n.getWorldMatrix(),id=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];if(m.some((x,i)=>Math.abs(x-id[i])>1e-5))throw Error('Unexpected mesh transformation');
 for(const p of n.getMesh().listPrimitives()){
  const material=p.getMaterial()?.getName();if(!['skin','hair','textile','denim','rubber','sole','eye-white','iris','trim'].includes(material))throw Error('Unknown skin material '+material);
  const group=groups.get(material)||{material,pos:[],joints:[],weights:[],indices:[],lookup:new Map()};groups.set(material,group);
  const P=p.getAttribute('POSITION'),J=p.getAttribute('JOINTS_0'),W=p.getAttribute('WEIGHTS_0');
  if(!P||!J||!W||p.getMode()!==4||!p.getIndices())throw Error('Missing indexed skin attributes');
  for(const i of p.getIndices().getArray()){
   const xyz=P.getElement(i,[]).map(x=>Math.round(x*1000)),j=J.getElement(i,[]).map(k=>jointNames.indexOf(names[k])),raw=W.getElement(i,[]);
   if(xyz.some(x=>!Number.isFinite(x)||Math.abs(x)>2500)||j.some(k=>k<0)||raw.some(x=>x<0||!Number.isFinite(x)))throw Error('Invalid skin vertex');
   const sum=raw.reduce((a,b)=>a+b,0);if(sum<.99||sum>1.01)throw Error('Weights not normalized');
   const w=raw.map(v=>Math.round(v/sum*255));let max=w.indexOf(Math.max(...w));w[max]+=255-w.reduce((a,b)=>a+b,0);
   j.forEach((k,l)=>{if(w[l])used.add(k)});
   const key=[...xyz,...j,...w].join(',');
   if(!group.lookup.has(key)){group.lookup.set(key,group.pos.length/3);group.pos.push(...xyz);group.joints.push(...j);group.weights.push(...w)}
   group.indices.push(group.lookup.get(key));
  }
 }
}
const pack=(a,signed)=>{const b=Buffer.alloc(a.length*2);a.forEach((x,i)=>signed?b.writeInt16LE(x,i*2):b.writeUInt16LE(x,i*2));return b.toString('base64')};
let triangles=0;
const out=[...groups.values()].map(g=>{
 if(g.pos.length/3>65535||g.indices.length%3)throw Error('Mesh budget');
 const indices=[];for(let i=0;i<g.indices.length;i+=3){const [a,b,c]=g.indices.slice(i,i+3);if(a!==b&&a!==c&&b!==c)indices.push(a,b,c)}
 triangles+=indices.length/3;
 return {material:g.material,positions:pack(g.pos,true),indices:pack(indices,false),joints:Buffer.from(g.joints).toString('base64'),weights:Buffer.from(g.weights).toString('base64')};
});
if(triangles>4200||used.size<35)throw Error('Character budget or insufficient joint influences');
const dir=new URL('../../dist/src/world/life/models/generated/',import.meta.url);await mkdir(dir,{recursive:true});
await writeFile(new URL('human-rig.js',dir),'// Authored skinned GLB; generated, do not edit.\nexport default '+JSON.stringify({sourceHash:createHash('sha256').update(bytes).digest('hex'),triangles,usedJoints:used.size,groups:out})+';\n');
console.log('Skinned GLB:',triangles,'triangles,',used.size,'weighted joints');
