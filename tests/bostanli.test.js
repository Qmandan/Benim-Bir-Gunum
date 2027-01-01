import test from 'node:test';
import assert from 'node:assert/strict';
import {buildWorld} from '../dist/src/world/world.js';
import {free,pathTo} from '../dist/src/engine/navigation.js';
import {stations,landmarks} from '../dist/src/gameplay/activities.js';
import {indoors,location} from '../dist/src/gameplay/simulation.js';
buildWorld();
test('Bostanlı sahil, köprü, teras, vapur ve bisiklet hedefleri ulaşılabilir',()=>{
  for(const id of ['coast','sunset','bridge','ferry','cycle']){
    const target=landmarks.find(l=>l.id===id);assert.ok(target,id);
    assert.ok(free(target.x,target.z),id);
    const path=pathTo(-8,-8.9,target.x,target.z);assert.ok(path.length,id);
    assert.ok(Math.hypot(path.at(-1)[0]-target.x,path.at(-1)[1]-target.z)<.6);
  }
  assert.ok(stations.some(s=>s.id==='kiosk'));assert.ok(stations.some(s=>s.id==='seapicnic'));
});
test('Körfez ve dereye girilmez; yaya köprüsü geçişi açık',()=>{
  assert.equal(free(10,43.3),false);assert.equal(free(29.5,28),false);assert.equal(free(29.5,39),false);
  assert.ok(free(29.5,32.4));let path=pathTo(25.5,36,33,36);assert.ok(path.length);
  assert.ok(path.some(([x,z])=>x>27.5&&x<31.5&&z>30.4&&z<34.4));
});
test('Sahil ve bisiklet yolu açık alan kabul edilir',()=>{
  assert.equal(location(9,37.8),'Bostanlı Sahili');assert.equal(indoors(9,37.8),false);
  assert.equal(location(12,26.6),'Sahil bisiklet yolu');assert.equal(indoors(12,26.6),false);
  assert.equal(indoors(-8,-8),true);
});
test('Kamusal okul, market, tiyatro, meydan, park kafe ve pastane bağlı ve erişilebilir',()=>{
 for(const id of ['school','market','theatre','square','park','cafe','bakery']){
   const t=landmarks.find(l=>l.id===id);assert.ok(t,id);assert.ok(free(t.x,t.z),id);
   assert.ok(pathTo(-8,-8.9,t.x,t.z).length,id);
 }
 const get=id=>landmarks.find(l=>l.id===id);
 assert.ok(get('market').z<get('school').z);
 assert.ok(get('school').z<get('theatre').z);
 assert.ok(get('park').z<get('theatre').z);
 assert.ok(get('ferry').x<get('theatre').x);
 assert.ok(get('bakery').x>get('school').x);
});
