// Build-time glTF 2.0 loader for authored static GLBs. Bakes node transforms,
// maps authored surface materials and shares compact indexed geometry with both renderers.
// Reject unsupported features rather than silently breaking rig/animation/texture assets.
import {NodeIO} from '@gltf-transform/core';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {surfaceNames} from '../../dist/src/engine/materials/surfaces.js';
const ids=['bed','sofa','bench','umbrella','pavilion','car-sedan','car-hatch','car-crossover','playground'];
const io=new NodeIO(),dir=new URL('../../dist/src/world/assets/generated/',import.meta.url);
await mkdir(dir,{recursive:true});
for(const id of ids){
 const input=new URL('../../assets-src/models/'+id+'.glb',import.meta.url);
 const bytes=await readFile(input),doc=await io.readBinary(bytes);
 const root=doc.getRoot(),groups=new Map(),bounds=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
 if(root.listAnimations().length||root.listSkins().length||root.listTextures().length||root.listExtensionsUsed().length)throw Error(id+': only untextured static assets supported');
 const scene=root.getDefaultScene()||root.listScenes()[0];if(!scene)throw Error(id+': no scene');
 function visit(node){
  const matrix=node.getWorldMatrix(),mesh=node.getMesh();
  if(mesh)for(const p of mesh.listPrimitives()){
   if(p.getMode()!==4||p.listTargets().length)throw Error(id+': requires static triangles');
   const material=p.getMaterial()?.getName()||'plain_ffffff';
   const match=material.match(/^([a-z-]+)_([0-9a-f]{6})(?:\.\d+)?$/i);
   if(!match||!surfaceNames.includes(match[1]))throw Error('Unmapped material: '+material);
   const key=match[1]+'_'+match[2],g=groups.get(key)||{surface:match[1],color:'#'+match[2],positions:[],indices:[],map:new Map()};
   groups.set(key,g);
   const pos=p.getAttribute('POSITION');if(!pos)throw Error('Missing POSITION');
   const source=p.getIndices()?.getArray()||Array.from({length:pos.getCount()},(_,i)=>i);
   for(const j of source){
    const [x,y,z]=pos.getElement(j,[]);
    const point=[matrix[0]*x+matrix[4]*y+matrix[8]*z+matrix[12],matrix[1]*x+matrix[5]*y+matrix[9]*z+matrix[13],matrix[2]*x+matrix[6]*y+matrix[10]*z+matrix[14]];
    if(point.some(v=>!Number.isFinite(v)||Math.abs(v)>32))throw Error('Invalid model coordinates');
    const q=point.map(v=>Math.round(v*1000)),k=q.join(',');
    for(let a=0;a<3;a++){bounds[a]=Math.min(bounds[a],q[a]);bounds[a+3]=Math.max(bounds[a+3],q[a])}
    if(!g.map.has(k)){g.map.set(k,g.positions.length/3);g.positions.push(...q)}
    g.indices.push(g.map.get(k));
   }
  }
  for(const child of node.listChildren())visit(child);
 }
 for(const node of scene.listChildren())visit(node);
 const pack=(arr,signed)=>{const b=Buffer.alloc(arr.length*2);arr.forEach((v,i)=>signed?b.writeInt16LE(v,i*2):b.writeUInt16LE(v,i*2));return b.toString('base64')};
 const output=[];
 let triangles=0;
 for(const g of groups.values()){
  if(g.positions.length/3>65535||g.indices.length%3)throw Error('Mesh budget or index error');
  // Discard triangles quantized to zero area before packing.
  const idx=[];for(let i=0;i<g.indices.length;i+=3){const [a,b,c]=g.indices.slice(i,i+3);if(a!==b&&b!==c&&a!==c)idx.push(a,b,c)}
  triangles+=idx.length/3;output.push({surface:g.surface,color:g.color,positions:pack(g.positions,true),indices:pack(idx,false)});
 }
 if(!triangles||triangles>4500)throw Error(id+': triangle budget '+triangles);
 const model={id,sourceHash:createHash('sha256').update(bytes).digest('hex'),bounds:bounds.map(n=>n/1000),triangles,groups:output};
 await writeFile(new URL(id+'.js',dir),'// Generated from original GLB. Do not edit.\nexport default '+JSON.stringify(model)+';\n');
 console.log(id,triangles,'triangles',model.bounds);
}
