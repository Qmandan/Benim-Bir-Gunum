import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {NodeIO} from '@gltf-transform/core';
import {models,drawStaticModel,decodeStaticModel} from '../dist/src/world/assets/static-models.js';
import {mesh,V,solids,faces,triangleSurfaces,triangleDetails} from '../dist/src/engine/geometry.js';
import {build as home} from '../dist/src/world/home.js';
import {drawParkLayout} from '../dist/src/world/osm/models/public/park-cafe.js';
import {parkLayout} from '../dist/src/world/osm/models/landmarks.js';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine.js';
import {createGameScene} from '../src/engine/babylon-adapter.js';
test('Every compiled GLB matches original source, materials, index bounds and model budget',async()=>{
 for(const [id,model] of Object.entries(models)){
  const source=await readFile(new URL('../assets-src/models/'+id+'.glb',import.meta.url));
  assert.equal(createHash('sha256').update(source).digest('hex'),model.sourceHash);
  const doc=await new NodeIO().readBinary(source);assert.ok(doc.getRoot().listMeshes().length>0);
  const decoded=decodeStaticModel(id);assert.equal(decoded.reduce((n,g)=>n+g.indices.length/3,0),model.triangles);
  for(const g of decoded){assert.ok(g.positions.every(Number.isFinite));assert.ok(g.indices.every(i=>i>=0&&i<g.positions.length/3))}
  const before=solids.length;const m=mesh(()=>drawStaticModel(id));assert.equal(m.faces.length,model.triangles);assert.ok(m.vertices.every(Number.isFinite));assert.equal(solids.length,before);
  assert.ok(model.triangles<4500&&model.groups.length>1);
 }
});
test('Static GLB placement respects transforms and same triangle data in Babylon and CPU geometry',()=>{
 const raw=mesh(()=>drawStaticModel('bench')),placed=mesh(()=>drawStaticModel('bench',10,2,5,2,Math.PI/2));
 assert.equal(raw.faces.length,placed.faces.length);
 const [x,y,z]=raw.faces[0].p[0],p=placed.faces[0].p[0];
 assert.ok(Math.abs(p[0]-10-2*z)<1e-5);assert.ok(Math.abs(p[1]-2-2*y)<1e-5);assert.ok(Math.abs(p[2]-5+2*x)<1e-5);
 const engine=new NullEngine();
 try{const g=createGameScene(engine,raw.vertices,raw.surfaceKinds);assert.ok(g.chunks.length>0);assert.equal(g.chunks.reduce((n,m)=>n+m.getTotalVertices(),0),raw.vertices.length/6)}
 finally{engine.dispose()}
});
test('Home uses imported bed and sofa while maintaining original collision rectangles; park fixtures remain decorative',()=>{
 const oldV=V.length,oldF=faces.length,oldT=triangleSurfaces.length,oldS=solids.length;
 try{
  home();const has=r=>solids.some(s=>s.every((v,i)=>Math.abs(v-r[i])<1e-6));
  assert.ok(has([-11.35,-9.25,-12.1,-8.7]));assert.ok(has([-11.2,-9.7,-.15,3.15]));
  const hasAsset=(id,x,z)=>faces.some(f=>f.p.length===3&&Math.abs(f.p[0][0]-x-models[id].bounds[0])<.12&&Math.abs(f.p[0][2]-z)<2);
  assert.ok(hasAsset('bed',-10.3,-10.4));assert.ok(hasAsset('sofa',-10.45,1.5));
  const count=solids.length,m=mesh(()=>drawParkLayout(parkLayout()));assert.equal(solids.length,count);assert.ok(m.faces.length>models.pavilion.triangles+models.bench.triangles+models.umbrella.triangles);
 }finally{V.length=oldV;faces.length=oldF;triangleSurfaces.length=oldT;triangleDetails.length=oldT;solids.length=oldS}
});
