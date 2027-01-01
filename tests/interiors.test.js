import test from 'node:test';
import assert from 'node:assert/strict';
import {buildWorld} from '../dist/src/world/world.js';
import {V,faces,triangleSurfaces} from '../dist/src/engine/geometry.js';
import {free,pathTo} from '../dist/src/engine/navigation.js';
import {stations} from '../dist/src/gameplay/activities.js';
import {cityById,interiorSpawn,legacyArea} from '../dist/src/world/osm/city-places.js';
import {location,indoors} from '../dist/src/gameplay/simulation.js';
buildWorld();
test('Interior materials are mapped, and café portal and both activities stay reachable',()=>{
 for(const key of ['wood','ceramic','textile','paint','steel','laminate'])assert.ok(triangleSurfaces.includes(key),key);
 assert.equal(triangleSurfaces.length,V.length/18);assert.ok(faces.some(f=>f.surface==='wood'));
 const p=cityById('cafe');assert.equal(p.portal,'cafe');assert.equal(p.actions[0].special,'enter');assert.ok(p.actions.some(a=>a.id==='cafesnack'));
 const [x,z]=interiorSpawn.cafe;assert.ok(free(x,z));assert.equal(legacyArea(x,z),'cafe');assert.equal(location(x,z),'Park Kafe · İç mekân');assert.ok(indoors(x,z));
 for(const s of stations.filter(s=>s.id.startsWith('cafe-'))){assert.ok(free(s.x,s.z));assert.ok(pathTo(x,z,s.x,s.z).length);assert.equal(legacyArea(s.x,s.z),'cafe');}
});
