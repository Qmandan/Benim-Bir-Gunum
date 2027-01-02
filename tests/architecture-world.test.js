import test from 'node:test';
import assert from 'node:assert/strict';
import {architectureIds,architectureProfile,DETAIL_LIMIT} from '../dist/src/world/osm/models/architecture-plan.js';
import {architecturalBay,architecturalRoof} from '../dist/src/world/osm/models/architecture-detail.js';
import {data,cityFree,routeCity} from '../dist/src/world/osm/city-network.js';
import {homeAreas,cityPlaces} from '../dist/src/world/osm/city-places.js';
import {center,walls,ccw} from '../dist/src/world/osm/models/facade.js';
import {landmarkModels} from '../dist/src/world/osm/models/landmarks.js';
import {facadeStyle} from '../dist/src/world/osm/models/exterior-details.js';
import {apartment} from '../dist/src/world/osm/models/apartment.js';
import {mesh,solids} from '../dist/src/engine/geometry.js';
import {buildCity} from '../dist/src/world/osm/city-world.js';

test('Bounded deterministic public-district detail selection covers fictional home options',()=>{
 assert.equal(architectureIds.length,DETAIL_LIMIT);
 assert.equal(new Set(architectureIds).size,architectureIds.length);
 assert.deepEqual(architectureIds,[...architectureIds].sort((a,b)=>a-b));
 const models=data.buildings.filter(f=>architectureIds.includes(f.id));
 assert.equal(models.length,DETAIL_LIMIT);
 assert.ok(models.every(f=>!landmarkModels.has(f.id)&&architectureProfile(f.id).detail));
 for(const hub of [...homeAreas.map(a=>a.point),...cityPlaces.filter(p=>['market','school','bakery','cafe'].includes(p.id)).map(p=>[p.featureX,p.featureZ])])assert.ok(models.some(f=>Math.hypot(...center(f.points).map((n,i)=>n-hub[i]))<=36));
});
test('Real balcony projection, separate window materials and roof trim are finite',()=>{
 const p=[[0,0],[5,0],[5,4],[0,4]],w=walls(p)[0],style=facadeStyle(0),profile=architectureProfile(0);
 const bay=mesh(()=>architecturalBay(w,.5,1.9,1.65,1.65,'facade-balcony',style,profile,0));
 assert.ok(bay.surfaceKinds.includes('window-clear'));
 assert.ok(bay.faces.some(f=>f.p.some(q=>q[2]<-.40)));
 assert.ok(bay.vertices.every(Number.isFinite));
 const roof=mesh(()=>architecturalRoof(walls(ccw(p)),6,style,profile));
 assert.ok(roof.faces.some(f=>f.p.some(q=>q[1]>6.1)));
 assert.ok(roof.faces.every(f=>f.p.every(q=>q[1]>=6&&q[1]<=6.18)));
});
test('Selected building retains source massing and adds no gameplay collision',()=>{
 const f=data.buildings.find(f=>architectureIds.includes(f.id)),p=ccw(f.points),n=solids.length,h=f.height*data.scale;
 const m=mesh(()=>apartment(f,p,h));assert.ok(m.faces.some(f=>f.surface.startsWith('window-')));
 assert.ok(m.faces.some(f=>f.surface==='roof'&&f.p.every(v=>Math.abs(v[1]-h)<1e-5)));
 assert.equal(solids.length,n);assert.ok(m.vertices.every(Number.isFinite));
});
test('City geometry stays below existing mobile vertex budget and public routing remains unchanged',()=>{
 const a=cityPlaces.find(p=>p.id==='school'),b=cityPlaces.find(p=>p.id==='market'),before=routeCity(a.x,a.z,b.x,b.z),n=solids.length;
 const m=mesh(buildCity);assert.ok(m.vertices.length/6<548715,m.vertices.length/6);assert.ok(m.vertices.every(Number.isFinite));
 assert.equal(solids.length,n);assert.deepEqual(routeCity(a.x,a.z,b.x,b.z),before);assert.ok(cityFree(a.x,a.z)&&cityFree(b.x,b.z));
});
