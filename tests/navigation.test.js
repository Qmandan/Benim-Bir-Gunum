import test from 'node:test';import assert from 'node:assert/strict';
import {buildWorld} from '../dist/src/world/world.js';
import {free,pathTo} from '../dist/src/engine/navigation.js';
import {stations,landmarks} from '../dist/src/gameplay/activities.js';
import {V,solids} from '../dist/src/engine/geometry.js';
buildWorld();
test('Dünya geometrisi ve duvarlar',()=>{assert.ok(V.length>60000);assert.ok(solids.length>50);assert.ok(free(-8,-8.9));assert.equal(free(-12,-8),false)});
test('Tüm istasyon ve mahalle hedeflerine ulaşılabilir',()=>{for(const t of [...stations,...landmarks]){assert.ok(free(t.x,t.z),t.label+' kapalı');let path=pathTo(-8,-8.9,t.x,t.z);assert.ok(path.length,t.label+' rota yok');assert.ok(Math.hypot(path.at(-1)[0]-t.x,path.at(-1)[1]-t.z)<.6);for(let p of path)assert.ok(free(...p));}});
test('İstasyonlarda benzersiz kimlik ve etkinlik var',()=>{assert.equal(new Set(stations.map(s=>s.id)).size,stations.length);assert.ok(stations.flatMap(s=>s.actions).length>50)});
