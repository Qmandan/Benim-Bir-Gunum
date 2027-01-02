import test from 'node:test';
import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine.js';
import {createGameScene} from '../src/engine/babylon-adapter.js';
import {humanMesh,carMesh} from '../dist/src/world/life/models.js';
import {surfacePixels,splitSurfaces} from '../dist/src/engine/materials/surfaces.js';
import {setPhotoSurface,photoSample} from '../dist/src/engine/materials/photo-surfaces.js';
import {mesh,triangleSurfaces} from '../dist/src/engine/geometry.js';
import {urbanTree} from '../dist/src/world/osm/models/vegetation.js';
test('Human and vehicle meshes carry their own material groups without modifying world geometry',()=>{
 const n=triangleSurfaces.length;
 for(const m of [humanMesh(0,1),humanMesh(1,3,true),carMesh(2)]){
  assert.equal(m.surfaceKinds.length,m.vertices.length/18);
  assert.ok(m.vertices.every(Number.isFinite));
  const groups=splitSurfaces(m.vertices,m.surfaceKinds);assert.ok(groups.length>=4);
  assert.equal(groups.reduce((s,g)=>s+g.raw.length,0),m.vertices.length);
 }
 assert.equal(triangleSurfaces.length,n);
 assert.ok(humanMesh(0,1).surfaceKinds.includes('skin'));
 assert.ok(carMesh(2).surfaceKinds.includes('auto-glass'));
});
test('GPU dynamic material groups follow one transform, become invisible on removal',()=>{
 const engine=new NullEngine();const g=createGameScene(engine,[],[]);
 const car=carMesh(3),f={eye:[0,1.32,0],forward:[0,0,-1],sky:[.6,.8,.9],light:1};
 try{
  g.update({...f,entities:[{mesh:car,x:2,z:-4,yaw:.7}]});
  const root=g.scene.meshes.find(m=>m.name==='moving-object-1-0');
  assert.ok(root);assert.equal(root.position.x,2);assert.equal(root.rotation.y,.7);
  assert.ok(root.getChildMeshes().some(m=>m.material.name==='surface-auto-glass'));
  assert.ok(root.getChildMeshes().every(m=>m.isEnabled()));
  g.update({...f,entities:[]});assert.ok(root.getChildMeshes().every(m=>!m.isEnabled()));
 }finally{engine.dispose()}
});
test('Original new atlas samples affect all four surfaces and fallback remains valid',()=>{
 for(const name of ['wood','textile','ceramic','foliage']){
  const old=surfacePixels(name,16).rgba;setPhotoSurface(name,1,new Uint8Array([110,145,95,255]));
  assert.deepEqual(photoSample(name,.4,.5),[110,145,95]);assert.notDeepEqual(surfacePixels(name,16).rgba,old);
 }
});
test('Leaf clusters stay under mobile tree geometry budget',()=>{
 for(let i=0;i<3;i++){const m=mesh(()=>urbanTree(0,0,1,i));assert.ok(m.vertices.length/6<500);assert.ok(m.surfaceKinds.includes('foliage'));assert.ok(m.surfaceKinds.includes('wood'))}
});
