import test from 'node:test';
import assert from 'node:assert/strict';
import {data,citySegments,connectedNodes,cityFree,inBuilding,routeCity,projectGeo} from '../dist/src/world/osm/city-network.js';
import {cityPlaces} from '../dist/src/world/osm/city-places.js';
import {land,clipPolygon} from '../dist/src/world/osm/city-world.js';
import {triangulate} from '../dist/src/engine/geometry.js';
import {free,pathTo} from '../dist/src/engine/navigation.js';
test('OSM derivative is attributed, populated and excludes private address tags',()=>{
 assert.equal(data.license,'ODbL-1.0');assert.ok(data.buildings.length>800);assert.ok(data.roads.length>250);
 assert.ok(data.coast.length>=1);assert.ok(data.parks.length>10);
 assert.ok(data.public['1251560980']);assert.ok(data.public['384738291']);
 assert.ok(!JSON.stringify(data).includes('addr:'));
 assert.ok(land.length>50);assert.ok(triangulate(land).length>50);
});
test('All public map targets are mutually reachable via connected safe centerlines',()=>{
 assert.ok(connectedNodes.size>700);assert.ok(citySegments.length>900);
 for(const a of cityPlaces)for(const b of cityPlaces){
  assert.ok(cityFree(a.x,a.z),a.id);let route=routeCity(a.x,a.z,b.x,b.z);assert.ok(route.length,a.id+' → '+b.id);
  for(let i=1;i<route.length;i++){const p=route[i-1],q=route[i],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])*4);for(let j=0;j<=n;j++){const t=j/(n||1),x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;assert.ok(cityFree(x,z),a.id+' → '+b.id);assert.equal(inBuilding(x,z),false);}}
 }
});
test('Water and building interiors block outdoor movement, route uses correct navigation system',()=>{
 const p=projectGeo(38.4505,27.094);assert.equal(cityFree(...p),false);
 let b=data.buildings.find(b=>{const p=b.points;return inBuilding(p.reduce((s,v)=>s+v[0],0)/p.length,p.reduce((s,v)=>s+v[1],0)/p.length)});
 const p0=b.points,x=p0.reduce((s,v)=>s+v[0],0)/p0.length,z=p0.reduce((s,v)=>s+v[1],0)/p0.length;
 assert.equal(free(x,z),false);
 const [a,c]=cityPlaces;assert.ok(pathTo(a.x,a.z,c.x,c.z).length);assert.deepEqual(pathTo(-8,-8.9,c.x,c.z),[]);
});
test('Five original gameplay interiors are reachable through city entry actions',()=>{
 for(const id of ['home','school','market','park','pets']){let p=cityPlaces.find(p=>p.id===id);assert.equal(p.portal,id);assert.equal(p.actions[0].special,'enter')}
 for(const p of cityPlaces)assert.ok(p.actions.length,p.label);
});
test('Local fictional home choices stay on reachable public routes',async()=>{
 const {homeAreas,setHomeArea,cityById,interiorSpawn}=await import('../dist/src/world/osm/city-places.js');
 for(const a of homeAreas){setHomeArea(a.id);const h=cityById('home'),s=cityById('school');assert.ok(cityFree(h.x,h.z));assert.ok(routeCity(h.x,h.z,s.x,s.z).length)}
 setHomeArea('neighborhood');assert.deepEqual(interiorSpawn.school,[58,9.2]);
});
