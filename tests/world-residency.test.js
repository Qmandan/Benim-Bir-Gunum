import test from 'node:test';
import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine.js';
import {createGameScene} from '../src/engine/babylon-adapter.js';
import {createRegionCatalog,createWorldResidency,horizontalDistance,viewVolume,intersectsView,CHUNK_VERTICES} from '../src/engine/world-residency.js';
import {detailVisible} from '../dist/src/engine/detail-policy.js';
import {V,faces,triangleSurfaces,triangleDetails,withDetail,withSurface,mesh,box} from '../dist/src/engine/geometry.js';
import {photoBay} from '../dist/src/world/osm/models/photo-frontage.js';
import {walls} from '../dist/src/world/osm/models/facade.js';
import {facadeStyle} from '../dist/src/world/osm/models/exterior-details.js';
import {buildWorld} from '../dist/src/world/world.js';
import {cityById} from '../dist/src/world/osm/city-places.js';
const frame=(eye,forward=[0,0,-1],aspect=1)=>({eye,forward,aspect,sky:[.6,.8,.9],light:1,minutes:720,entities:[]});
const pointBounds=(x,y,z)=>({min:[x,y,z],max:[x,y,z]});

test('Camera planes preserve wide landscape, near edges and triangles overlapping a tile/frustum boundary',()=>{
 const f=frame([0,1.32,0],[0,0,-1],2),view=viewVolume(f);
 assert.ok(intersectsView(pointBounds(150,1.32,-110),view),'Wide screen point is beyond a radial 130 cutoff but is visible');
 assert.equal(intersectsView(pointBounds(190,1.32,-110),view),false);
 assert.equal(intersectsView(pointBounds(0,1.32,10),view),false);
 assert.equal(intersectsView(pointBounds(0,1.32,-131),view),false);
 assert.ok(intersectsView({min:[-200,0,-120],max:[-150,3,-100]},view));
 const oblique=viewVolume(frame([3,2,5],[1,.4,0],1));
 assert.ok(intersectsView(pointBounds(53,22,5),oblique));
});
test('Detail metadata is independent from materials and rolls back after capturing mesh',()=>{
 const n=triangleSurfaces.length,m=mesh(()=>{box(0,0,0,1,1,1,'#ffffff');withDetail(()=>withSurface('steel',()=>box(1,0,0,1,1,1,'#ffffff')));box(2,0,0,1,1,1,'#ffffff')});
 assert.equal(m.detailKinds.length,m.surfaceKinds.length);assert.equal(m.detailKinds.filter(Boolean).length,12);assert.equal(triangleDetails.length,n);
 assert.ok(m.faces.filter(f=>f.detail).every(f=>f.surface==='steel'));
 assert.ok(m.faces.some(f=>!f.detail));
 const w=walls([[0,0],[4,0],[4,4],[0,4]])[0],bay=mesh(()=>photoBay(w,.5,1.6,1.65,1.65,'facade-balcony',facadeStyle(0),true));
 assert.ok(bay.faces.some(f=>!f.detail&&f.surface==='facade-balcony'));
 assert.ok(bay.faces.some(f=>!f.detail&&f.surface==='stone'),'balcony slab is not culled');assert.ok(bay.faces.some(f=>f.detail));
});
test('Scoped GPU region residency retains visible geometry, unloads remote meshes, reloads on return and has detail hysteresis',()=>{
 const geo=mesh(()=>{box(0,0,0,1,1,1,'#ffffff');box(0,0,-100,1,1,1,'#ffffff');box(400,0,0,1,1,1,'#ffffff');withDetail(()=>box(30,0,0,1,1,1,'#ffffff'))});
 const catalog=createRegionCatalog(geo.vertices,geo.surfaceKinds,geo.detailKinds),created=[],released=[];
 const r=createWorldResidency(catalog,{create:c=>{created.push(c.id);return {id:c.id}},release:m=>released.push(m.id)});
 const loc=frame([0,1.32,0]);r.update(loc);const a=r.stats();assert.equal(a.residentVertices,108);assert.equal(a.detailVertices,36);
 r.update(loc);assert.deepEqual(r.stats(),a);
 r.update(frame([400,1.32,0]));assert.equal(r.stats().residentVertices,36);assert.equal(released.length,a.residentChunks);
 r.update(loc,'auto');assert.equal(r.stats().residentVertices,108);assert.ok(r.stats().uploads>4);
 r.update(loc,'low');assert.equal(r.stats().detailVertices,36);
 r.update(frame([-12,1.32,0]),'low');assert.equal(r.stats().detailVertices,0);
 r.update(loc,'low');assert.equal(r.stats().detailVertices,36);
 assert.equal(detailVisible(46,'auto',false),false);assert.equal(detailVisible(46,'auto',true),true);
});
test('Actual world catalog preserves every source vertex and public routes never reference unavailable base geometry',()=>{
 buildWorld();const catalog=createRegionCatalog(V,triangleSurfaces,triangleDetails);const total=V.length/6;
 assert.equal(catalog.reduce((n,c)=>n+c.vertices,0),total);assert.ok(catalog.every(c=>c.vertices<=CHUNK_VERTICES&&c.vertices%3===0));
 assert.ok(catalog.some(c=>c.detail));const r=createWorldResidency(catalog,{create:c=>c.id,release:()=>{}});
 const initial=frame([-8,1.32,-8.9],[0,0,-1],.56);r.update(initial);assert.ok(r.stats().residentVertices<total*.4);
 for(const id of ['school','market','park','ferry','bakery']){const p=cityById(id);for(const forward of [[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]]){const f=frame([p.x,1.32,p.z],forward,1.78);r.update(f);const ids=new Set(r.ids),view=viewVolume(f);for(const c of catalog)if(!c.detail&&intersectsView(c.bounds,view))assert.ok(ids.has(c.id),c.id);assert.ok(r.stats().residentVertices<total)}}
 r.update(initial);assert.ok(r.stats().residentVertices<total*.4);assert.ok(r.stats().releases>0);
});
test('Babylon NullEngine disposes unloaded mesh geometry but retains shared materials and reloads at new camera position',()=>{
 const geo=mesh(()=>{withSurface('wood',()=>box(8,0,8,2,2,2,'#ffffff'));withSurface('wood',()=>box(350,0,8,2,2,2,'#ffffff'))});
 const engine=new NullEngine(),g=createGameScene(engine,geo.vertices,geo.surfaceKinds,undefined,{details:geo.detailKinds});
 try{assert.equal(g.chunks.length,1);const first=g.chunks[0],material=first.material;
  g.update(frame([350,1.32,0]));assert.ok(first.isDisposed());assert.equal(g.chunks.length,1);assert.equal(g.chunks[0].material,material);assert.equal(g.getStreamingStats().releases,1);
  g.update(frame([0,1.32,0]));assert.equal(g.chunks.length,1);assert.equal(g.getStreamingStats().uploads,3);g.scene.render();
 }finally{engine.dispose()}
});
