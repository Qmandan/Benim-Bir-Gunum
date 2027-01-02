import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {NodeIO} from '@gltf-transform/core';
import {getMotion,sampleMotion,jointTransforms,jointNames} from '../dist/src/engine/animation/ajian-motion.js';
import {deformCharacter,skinInfo} from '../dist/src/engine/animation/skinned-character.js';
import {animatedHumanMesh,legacyAnimatedHumanMesh} from '../dist/src/world/life/models/person.js';
import {greetFrame,greetingPose,GREET_DURATION} from '../dist/src/engine/animation/transitions.js';
import {createNeighborhoodLife,parkChildren} from '../dist/src/world/life/motion.js';
import {buildWorld} from '../dist/src/world/world.js';
import {daylight} from '../dist/src/world/life/daylight.js';
const minY=groups=>groups.reduce((min,g)=>{for(let i=1;i<g.pos.length;i+=3)min=Math.min(min,g.pos[i]);return min},Infinity);
test('Source GLB contains actual named skin joints and normalized weights',async()=>{
 const b=await readFile(new URL('../assets-src/characters/human-rig.glb',import.meta.url));
 assert.equal(createHash('sha256').update(b).digest('hex'),skinInfo.sourceHash);
 const r=(await new NodeIO().readBinary(b)).getRoot();const skin=r.listSkins()[0];assert.equal(skin.listJoints().length,51);
 assert.deepEqual(new Set(skin.listJoints().map(j=>j.getName())),new Set(jointNames));
 assert.ok(skinInfo.usedJoints>=45&&skinInfo.triangles<=4200);
 for(const n of r.listNodes().filter(n=>n.getMesh()))for(const p of n.getMesh().listPrimitives()){assert.ok(p.getAttribute('JOINTS_0'));const w=p.getAttribute('WEIGHTS_0');for(let i=0;i<w.getCount();i++)assert.ok(Math.abs(w.getElement(i,[]).reduce((a,b)=>a+b,0)-1)<.001)}
});
test('Skin follows all four motion clips; child/adult finite ground, navigation owns horizontal translation',()=>{
 for(const clip of ['walk','run','sit','wave'])for(const t of [0,.25,1]){
  const s=sampleMotion(getMotion(clip),getMotion(clip).duration*t,false),j=jointTransforms(s);
  const adult=deformCharacter(j),child=deformCharacter(j,{child:true});
  for(const g of [...adult,...child])assert.ok(g.pos.every(Number.isFinite));
  assert.ok(Math.abs(minY(adult))<1e-6&&Math.abs(minY(child))<1e-6);
  const shifted=deformCharacter(jointTransforms({...s,root:[s.root[0]+20,s.root[1],s.root[2]-30]}));
  for(let i=0;i<adult.length;i++)assert.ok(adult[i].pos.every((v,k)=>Math.abs(v-shifted[i].pos[k])<1e-5));
 }
 const height=g=>{let max=0;for(const a of g)for(let i=1;i<a.pos.length;i+=3)max=Math.max(max,a.pos[i]);return max};
 const j=jointTransforms(sampleMotion(getMotion('wave'),0));assert.ok(height(deformCharacter(j,{child:true}))<height(deformCharacter(j)));
});
test('Weighted fingers and neck change actual vertices, not just limb position',()=>{
 const s=sampleMotion(getMotion('wave'),.7),j=jointTransforms(s),before=deformCharacter(j);
 const changed=structuredClone(j);changed.leftIndexProximal.rotation=[0,0,Math.sin(.4),Math.cos(.4)];
 changed.head.rotation=[0,Math.sin(.2),0,Math.cos(.2)];
 const after=deformCharacter(changed);
 for(const name of ['skin','hair'])assert.notDeepEqual(before.find(g=>g.material===name).pos,after.find(g=>g.material===name).pos);
});
test('Park runtime uses detailed rig and greeting retains weighted pose, distant LOD remains available',()=>{
 buildWorld();const life=createNeighborhoodLife(),p=parkChildren(.1)[0];
 const entities=life.render(.1,p.x,p.z,true,daylight(720));assert.ok(entities.some(e=>e.mesh.rigged));
 assert.ok(life.greet(p.id,p.x,p.z));const next=life.render(.2,p.x,p.z,true,daylight(720));assert.ok(next.some(e=>e.mesh.rigged));
 assert.ok(greetingPose(greetFrame(GREET_DURATION*.5,0)).joints.head);
 assert.equal(animatedHumanMesh(0,'walk',.4).rigged,true);assert.ok(!legacyAnimatedHumanMesh(0,'walk',.4).rigged);
});
test('Babylon NullEngine accepts weighted model and uses shared material groups',async()=>{
 const {NullEngine}=await import('@babylonjs/core/Engines/nullEngine.js');
 const {createGameScene}=await import('../src/engine/babylon-adapter.js');
 const engine=new NullEngine(),m=animatedHumanMesh(1,'wave',1,true);
 try{const game=createGameScene(engine,[],[]);game.update({eye:[0,1.32,0],forward:[0,0,-1],sky:[.6,.8,.9],light:1,entities:[{mesh:m,x:0,z:-2}]});const root=game.scene.meshes.find(o=>o.name==='moving-object-1-0');assert.ok(root?.isEnabled());assert.ok(root.getChildMeshes().some(n=>n.material.name==='surface-skin'));assert.equal(root.getChildMeshes().reduce((n,p)=>n+p.getTotalVertices(),0),m.vertices.length/6)}finally{engine.dispose()}
});
