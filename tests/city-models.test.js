import test from 'node:test';
import assert from 'node:assert/strict';
import {data,pointIn,cityFree} from '../dist/src/world/osm/city-network.js';
import {landmarkModels,findFixture,clearFixture,parkLayout} from '../dist/src/world/osm/models/landmarks.js';
import {walls,ccw,center} from '../dist/src/world/osm/models/facade.js';
import {buildCity} from '../dist/src/world/osm/city-world.js';
import {V,faces,solids} from '../dist/src/engine/geometry.js';
import {cityById,exteriorLook} from '../dist/src/world/osm/city-places.js';
test('Public models match sourced footprints, outward normals work in either winding',()=>{
 for(const id of landmarkModels.keys())assert.ok(data.buildings.some(b=>b.id===id));
 const school=data.buildings.find(b=>b.id===867141367);
 assert.ok(pointIn(center(school.points),data.public[1251560980].points));
 for(const p of [[[0,0],[2,0],[2,2],[0,2]],[[0,0],[0,2],[2,2],[2,0]]]){
  for(const w of walls(p)){const [x,,z]=w.at(.5,0,.1);assert.equal(pointIn([x,z],p),false)}
 }
});
test('Decor has finite geometry, bounded vertex cost and leaves paths unchanged',()=>{
 const c=cityById('cafe'),q=findFixture(c.featureX,c.featureZ,2.2,9);
 assert.ok(q);assert.ok(clearFixture(...q,2.2));assert.equal(cityFree(...q),false);
 buildCity();
 assert.ok(V.length/6>200000&&V.length/6<575000,V.length/6);
 assert.ok(V.every(Number.isFinite));assert.ok(faces.length>50000);
 assert.equal(solids.length,0);assert.ok(cityFree(c.x,c.z));
});

test('Park fixtures stay apart and outside public travel corridors; sightseeing orientation is finite',()=>{
 const layout=parkLayout(),park=data.parks.find(p=>p.id===37208685),play=data.parks.find(p=>p.id===484830904);
 for(const kind of ['cafe','play','fountain','table','bench'])assert.ok(layout.some(q=>q.kind===kind),kind);
 for(const q of layout){
  assert.ok(clearFixture(q.x,q.z,q.r));
  assert.ok(pointIn([q.x,q.z],q.kind==='play'?play.points:park.points));
  for(const other of layout.filter(p=>p!==q))assert.ok(Math.hypot(q.x-other.x,q.z-other.z)>=q.r+other.r+.34);
 }
 for(const id of ['school','market','theatre','cafe','ferry','park','bakery']){
  const p=cityById(id),v=exteriorLook(p,p.x,p.z);assert.ok(Number.isFinite(v.yaw)&&Number.isFinite(v.pitch));assert.ok(cityFree(p.x,p.z));
 }
});
