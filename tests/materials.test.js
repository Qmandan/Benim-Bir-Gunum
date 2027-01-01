import test from 'node:test';
import assert from 'node:assert/strict';
import {surfacePixels,surfaceUV,surfaces,splitSurfaces} from '../dist/src/engine/materials/surfaces.js';
import {V,triangleSurfaces,faces,mesh,withSurface,box} from '../dist/src/engine/geometry.js';
import {buildCity} from '../dist/src/world/osm/city-world.js';
test('Material maps have deterministic RGBA and normal data, UV projection supports repeated tiles',()=>{
 for(const name of Object.keys(surfaces)){
  const a=surfacePixels(name,32),b=surfacePixels(name,32);
  assert.equal(a.rgba.length,32*32*4);assert.equal(a.normal.length,a.rgba.length);assert.deepEqual(a,b);
  assert.ok(a.rgba.filter((_,i)=>i%4===3).every(a=>a===255));
 }
 assert.notDeepEqual(surfacePixels('asphalt',32).rgba,surfacePixels('paving',32).rgba);
 const p=[[1,0,0],[2,0,0],[2,2,0],[1,2,0]];
 const a=surfaceUV(p,'plaster'),b=surfaceUV(p.slice(0,3),'plaster');
 assert.deepEqual(a.slice(0,3),b);assert.deepEqual(surfaceUV(p,'glass'),[[0,0],[1,0],[1,1],[0,1]]);
});
test('Geometry tags exactly one material per triangle and dynamic mesh generation restores metadata',()=>{
 buildCity();
 assert.equal(triangleSurfaces.length,V.length/18);
 for(const name of ['plaster','asphalt','paving','glass','roof','grass','water'])assert.ok(triangleSurfaces.includes(name),name);
 const n=triangleSurfaces.length;mesh(()=>withSurface('glass',()=>box(0,0,0,1,1,1,'#ffffff')));assert.equal(triangleSurfaces.length,n);
 const groups=splitSurfaces(V,triangleSurfaces);
 assert.equal(groups.reduce((n,g)=>n+g.raw.length,0),V.length);assert.ok(faces.some(f=>f.surface==='glass'));
});
