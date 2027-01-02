import test from 'node:test';
import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine.js';
import {Vector3} from '@babylonjs/core/Maths/math.vector.js';
import {createGameScene,convertVertexData,VERTICAL_FOV} from '../src/engine/babylon-adapter.js';
import {buildWorld} from '../dist/src/world/world.js';
import {V,triangleSurfaces} from '../dist/src/engine/geometry.js';
import {cityById} from '../dist/src/world/osm/city-places.js';
import {petMesh} from '../dist/src/world/animals.js';
buildWorld();
test('Babylon mesh adaptörü konum, renk, indeks ve normal üretir',()=>{
 const data=convertVertexData([0,0,0,1,0,0,1,0,0,0,1,0,0,1,0,0,0,1]);
 assert.equal(data.positions.length,9);assert.equal(data.colors.length,12);
 assert.equal(data.normals.length,9);assert.deepEqual(data.indices,[0,1,2]);
 assert.ok(Math.abs(VERTICAL_FOV-2*Math.atan(1/1.28))<1e-12);
});
test('Babylon sahnesi, birinci şahıs kamera ve hareketli meshler NullEngine üzerinde çalışır',()=>{
 const engine=new NullEngine({renderWidth:800,renderHeight:600});
 const g=createGameScene(engine,V,triangleSurfaces);
 try{
  assert.equal(g.scene.useRightHandedSystem,true);assert.ok(g.chunks.length>1);const home=cityById('home');g.update({eye:[home.x,1.32,home.z],forward:[0,0,-1],sky:[.6,.8,.9],light:1});assert.ok(g.materials.has('asphalt'));assert.ok(g.materials.get('asphalt').bumpTexture);
  assert.ok(g.chunks.every(m=>m.getTotalVertices()<=54000));
  const mesh=petMesh('dog');
  g.update({eye:[-8,1.32,-8.9],forward:[0,0,-1],sky:[.6,.8,.9],light:1,entities:[{mesh,x:2,z:3}]});
  assert.ok(g.camera.position.equalsWithEpsilon(new Vector3(-8,1.32,-8.9)));
  const direction=g.camera.getForwardRay().direction;
  assert.ok(direction.z<-.99,'Kamera kuzeye, negatif Z yönüne bakmalı');
  g.scene.render();let dynamic=g.scene.meshes.find(m=>m.name.startsWith('moving-object'));
  assert.ok(dynamic?.isEnabled());assert.equal(dynamic.position.x,2);
  g.update({eye:[0,1.32,0],forward:[1,0,0],sky:[.6,.8,.9],light:1,entities:[]});
  assert.equal(dynamic.isEnabled(),false);g.scene.render();
  g.setQuality('high');g.update({eye:[0,1.32,0],forward:[1,0,0],sky:[.6,.8,.9],light:1,entities:[],sunDirection:[.2,-1,.4]});assert.ok(g.scene.getLightByName('sun').getShadowGenerator());assert.ok(g.chunks.every(m=>m.receiveShadows));g.scene.render();g.setQuality('low');assert.ok(!g.scene.getLightByName('sun').getShadowGenerator());
 }finally{engine.dispose()}
});
