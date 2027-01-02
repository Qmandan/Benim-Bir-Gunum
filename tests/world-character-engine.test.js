import test from 'node:test';
import assert from 'node:assert/strict';
import {createNpcDecision} from '../dist/src/engine/behavior/npc-decision.js';
import {parkRoutine} from '../dist/src/world/life/park-routine.js';
import {parkRoutes} from '../dist/src/world/life/generated/park-routes.js';
import {buildWorld} from '../dist/src/world/world.js';
import {free} from '../dist/src/engine/navigation.js';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {Document,NodeIO} from '@gltf-transform/core';
buildWorld();
test('Mistreevous independent decisions prioritize a greeting over rest and resume walking',()=>{
 const a=createNpcDecision(),b=createNpcDecision();
 assert.equal(a.decide({resting:true}),'rest');assert.equal(b.decide({}),'walk');
 assert.equal(a.decide({resting:true,greeting:true}),'greet');assert.equal(b.decide({resting:true}),'rest');
 assert.equal(a.decide({}),'walk');
});
test('Recast park routes detour around a real solid and stay walkable across cycles',()=>{
 assert.ok(parkRoutes.some(r=>r.legs.some(l=>l.length>2)));
 assert.ok(!free(44,13.5)); // direct path between the second actor's stops is blocked
 let rest=new Set(),walk=new Set();
 for(let t=0;t<90;t+=.05){const actors=parkRoutine(t),next=parkRoutine(t+.05);for(let i=0;i<actors.length;i++){
  const a=actors[i],b=next[i];assert.ok(free(a.x,a.z));assert.ok(Math.hypot(b.x-a.x,b.z-a.z)<.07);
  (a.resting?rest:walk).add(a.id);
 }}
 assert.equal(rest.size,2);assert.equal(walk.size,2);
});
test('Offline glTF Transform processes an original GLB and preserves named mesh node',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'bbg-glb-'));
 try{
  const d=new Document(),buf=d.createBuffer(),scene=d.createScene();
  const pos=d.createAccessor().setType('VEC3').setArray(new Float32Array([0,0,0,1,0,0,0,1,0])).setBuffer(buf);
  const mesh=d.createMesh().addPrimitive(d.createPrimitive().setAttribute('POSITION',pos));
  scene.addChild(d.createNode('test-fixture').setMesh(mesh));
  const io=new NodeIO(),infile=join(dir,'source.glb'),out=join(dir,'optimized.glb');await io.write(infile,d);
  const p=spawnSync(process.execPath,['scripts/assets/optimize-model.mjs',infile,out],{encoding:'utf8'});
  assert.equal(p.status,0,p.stderr+'\n'+p.stdout);
  assert.equal((await readFile(out)).subarray(0,4).toString(),'glTF');
  const doc=await io.read(out);assert.ok(doc.getRoot().listNodes().some(n=>n.getName()==='test-fixture'));
  assert.notEqual(spawnSync(process.execPath,['scripts/assets/optimize-model.mjs',infile,out]).status,0);
 }finally{await rm(dir,{recursive:true,force:true})}
});
