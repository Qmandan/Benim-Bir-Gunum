import test from 'node:test';
import assert from 'node:assert/strict';
import {mesh} from '../dist/src/engine/geometry.js';
import {walls} from '../dist/src/world/osm/models/facade.js';
import {facadeStyle} from '../dist/src/world/osm/models/exterior-details.js';
import {facadeBayType,photoBay} from '../dist/src/world/osm/models/photo-frontage.js';
import {apartment} from '../dist/src/world/osm/models/apartment.js';
import {drainPlacements,buildRoadDetails} from '../dist/src/world/osm/models/road-details.js';
import {cityFree,inBuilding} from '../dist/src/world/osm/city-network.js';
import {surfacePixels} from '../dist/src/engine/materials/surfaces.js';

test('Yakın apartman cepheleri gerçek fotoğraf atlasını ve derinlikli balkon/denizlik geometrisini birlikte kullanır',()=>{
 const p=[[0,0],[8,0],[8,5],[0,5]],model=mesh(()=>apartment({id:9},p,6.6));
 const photo=model.faces.filter(f=>f.surface.startsWith('facade-'));
 assert.ok(photo.length>10);
 assert.ok(photo.some(f=>f.k.every(c=>c===1)),'Fotoğrafın özgün rengi korunmalı');
 assert.ok(new Set(photo.map(f=>f.surface)).size>=2);
 assert.ok(model.faces.some(f=>f.surface==='stone'&&f.p.some(q=>q[0]<-.09||q[0]>8.09||q[2]<-.09||q[2]>5.09)));
 assert.ok(model.vertices.every(Number.isFinite));
});
test('Cephe tipleri farklılaşır; detay geometrisi düz fotoğrafın üzerinde derinlik sağlar',()=>{
 const types=new Set();
 for(let id=0;id<10;id++)for(let f=0;f<4;f++)for(let b=0;b<3;b++)types.add(facadeBayType(id,f,b,3));
 assert.equal(types.size,4);
 const w=walls([[0,0],[4,0],[4,4],[0,4]])[0];
 for(const type of types){
  const m=mesh(()=>photoBay(w,.5,1.6,1.6,1.65,type,facadeStyle(0),true));
  assert.ok(m.faces.some(f=>f.surface===type));
  assert.ok(m.faces.some(f=>f.p.some(p=>p[2]<-.1)));
  assert.ok(m.vertices.every(Number.isFinite));
 }
 assert.notDeepEqual(surfacePixels('facade-window',32).rgba,surfacePixels('facade-iron',32).rgba);
});
test('Yağmur suyu ızgaraları yolda, bina dışında ve yalnızca yüzey ayrıntısıdır',()=>{
 const drains=drainPlacements();
 assert.ok(drains.length>10&&drains.length<=100);
 for(const d of drains){assert.ok(cityFree(...d.p));assert.ok(!inBuilding(...d.p));assert.ok(Math.abs(d.lateral)<d.s.width/2)}
 const model=mesh(buildRoadDetails);
 assert.equal(model.faces.length,drains.length*6);
 assert.ok(model.faces.every(f=>f.p.every(p=>p[1]<.07)));
});
