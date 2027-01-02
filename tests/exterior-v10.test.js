import test from 'node:test';
import assert from 'node:assert/strict';
import {spatialBatches,smoothNormals} from '../src/engine/mesh-batches.js';
import {data,citySegments,cityFree} from '../dist/src/world/osm/city-network.js';
import {facadeStyle} from '../dist/src/world/osm/models/exterior-details.js';
import {signPlacements} from '../dist/src/world/osm/models/street-furniture.js';
import {parkLayout,clearFixture} from '../dist/src/world/osm/models/landmarks.js';
import {urbanTree} from '../dist/src/world/osm/models/vegetation.js';
import {humanMesh,carMesh} from '../dist/src/world/life/models.js';
import {mesh,V,triangleSurfaces} from '../dist/src/engine/geometry.js';
import {buildCity} from '../dist/src/world/osm/city-world.js';
test('Facade palette and material details are varied, city geometry stays below previous budget',()=>{
 assert.equal(new Set(Array.from({length:6},(_,i)=>facadeStyle(i).wall)).size,6);
 buildCity();assert.ok(V.length/6<548715);assert.ok(V.every(Number.isFinite));
 for(const name of ['tile','brick','shutter','awning','foliage'])assert.ok(triangleSurfaces.includes(name),name);
});
test('Street names originate from OSM, signposts do not block routes',()=>{
 const places=signPlacements(parkLayout());assert.ok(places.length>=6);
 for(const p of places){assert.ok(data.roads.some(r=>r.name===p.name));assert.ok(clearFixture(p.x,p.z,.36));assert.ok(!cityFree(p.x,p.z));}
});
test('Original human and car models stay in motion envelope; tree mesh has bounded detail',()=>{
 for(let variant=0;variant<6;variant++){
  const car=carMesh(variant),human=humanMesh(variant,1);assert.ok(human.smooth);
  for(const m of [car,human])assert.ok(m.vertices.every(Number.isFinite));
  const xs=car.vertices.filter((_,i)=>i%6===0),zs=car.vertices.filter((_,i)=>i%6===2);
  assert.ok(Math.max(...xs)<=.55&&Math.min(...xs)>=-.55);assert.ok(Math.max(...zs)<=1.13&&Math.min(...zs)>=-1.13);
  assert.notDeepEqual(human.vertices,humanMesh(variant,3).vertices);
 }
 for(let i=0;i<3;i++){const m=mesh(()=>urbanTree(0,0,1,i));assert.ok(m.vertices.length/6<500);assert.ok(m.vertices.every(Number.isFinite))}
});
test('Spatial material batching preserves every vertex and normals smooth shared positions only',()=>{
 const raw=[0,0,0,1,1,1,1,0,0,1,1,1,1,1,0,1,1,1,100,0,0,1,1,1,101,0,0,1,1,1,101,1,0,1,1,1];
 const b=spatialBatches(raw,['plain','plain']);assert.equal(b.length,2);assert.deepEqual(b.flatMap(g=>g.raw),raw);
 const n=smoothNormals([0,0,0,0,0,0,1,0,0],[1,0,0,0,1,0,0,0,1]);assert.deepEqual(n.slice(0,3),n.slice(3,6));assert.deepEqual(n.slice(6),[0,0,1]);
});

