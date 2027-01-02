import test from 'node:test';
import assert from 'node:assert/strict';
import {models,drawStaticModel,decodeStaticModel} from '../dist/src/world/assets/static-models.js';
import {carMesh,vehicleDetail,vehicleModelIds} from '../dist/src/world/life/models/vehicle.js';
import {createNeighborhoodLife,makeCar,carPosition} from '../dist/src/world/life/motion.js';
import {vehicleRoutes} from '../dist/src/world/life/routes.js';
import {drawParkLayout} from '../dist/src/world/osm/models/public/park-cafe.js';
import {parkLayout,clearFixture} from '../dist/src/world/osm/models/landmarks.js';
import {mesh,solids,triangleSurfaces} from '../dist/src/engine/geometry.js';
import {buildCity} from '../dist/src/world/osm/city-world.js';

test('Three distinct, source compiled vehicle profiles keep the established traffic envelope',()=>{
 assert.equal(new Set(vehicleModelIds).size,3);
 assert.equal(new Set(vehicleModelIds.map(id=>models[id].sourceHash)).size,3);
 assert.equal(new Set(vehicleModelIds.map(id=>models[id].bounds[4])).size,3);
 for(const id of vehicleModelIds){const m=models[id],b=m.bounds;assert.ok(m.triangles<=2500);assert.ok(b[0]>=-.55&&b[3]<=.55&&b[2]>=-1.13&&b[5]<=1.13&&b[1]>=0);const groups=decodeStaticModel(id);for(const s of ['auto-paint','auto-glass','rubber','steel','plain'])assert.ok(groups.some(g=>g.surface===s),id+':'+s)}
});
test('Near traffic uses original high-detail GLB with 6 distinct colors; far traffic is cheaper with same footprint',()=>{
 const count=solids.length,n=triangleSurfaces.length,seen=new Set();
 for(let i=0;i<6;i++){
  const a=carMesh(i),b=carMesh(i,false),model=models[vehicleModelIds[i%3]];
  assert.equal(a.vertices.length/18,model.triangles);assert.ok(a.smooth);assert.ok(b.vertices.length<a.vertices.length*.5);
  const colors=a.faces.filter(f=>f.surface==='auto-paint').map(f=>f.k.join(','));assert.equal(new Set(colors).size,1);seen.add(colors[0]);
  assert.ok(a.vertices.every(Number.isFinite));assert.ok(a.faces.some(f=>f.surface==='rubber'));
 }
 assert.equal(seen.size,6);assert.equal(solids.length,count);assert.equal(triangleSurfaces.length,n);
 assert.equal(vehicleDetail(14),true);assert.equal(vehicleDetail(16),false);assert.equal(vehicleDetail(16,true),true);assert.equal(vehicleDetail(18.1,true),false);
});
test('Actual street traffic reuses the high-detail geometry and does not change its simulation position when paused',()=>{
 const [x,z]=carPosition(makeCar(vehicleRoutes[0])),life=createNeighborhoodLife();
 const select=items=>items.find(e=>e.mesh.surfaceKinds.includes('auto-paint')&&Math.hypot(e.x-x,e.z-z)<.001);
 const a=select(life.render(0,x,z,false));const b=select(life.render(.5,x,z,false));
 assert.ok(a&&b);assert.equal(a.mesh,b.mesh);assert.ok(a.mesh.smooth);assert.equal(a.x,b.x);assert.equal(a.z,b.z);
});
test('Playground GLB includes continuous authored slide and fits existing public decorative placement without collision changes',()=>{
 const placement=parkLayout().find(p=>p.kind==='play');assert.ok(placement&&clearFixture(placement.x,placement.z,placement.r));
 const source=models.playground,b=source.bounds;
 assert.ok(source.triangles<=700);assert.ok(Math.max(Math.abs(b[0]),Math.abs(b[2]),Math.abs(b[3]),Math.abs(b[5]))<placement.r);
 const base=mesh(()=>drawStaticModel('playground')),n=solids.length,actual=mesh(()=>drawParkLayout([placement]));assert.equal(base.vertices.length,actual.vertices.length);assert.equal(solids.length,n);
 assert.ok(actual.vertices.every(Number.isFinite));
 const city=mesh(buildCity);assert.ok(city.vertices.length/6<548715,city.vertices.length/6);
});
