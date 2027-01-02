import test from 'node:test';
import assert from 'node:assert/strict';
import {vehicleRoutes,walkRoutes,crossings,segmentPoint,corridorClear,motorKinds} from '../dist/src/world/life/routes.js';
import {signalPhase,pedestrianGreen,crossingHint} from '../dist/src/world/life/traffic.js';
import {makeCar,stepCar,carPosition,walkPosition,parkChildren,createNeighborhoodLife} from '../dist/src/world/life/motion.js';
import {daylight} from '../dist/src/world/life/daylight.js';
import {buildWorld} from '../dist/src/world/world.js';
import {free} from '../dist/src/engine/navigation.js';
import {inBuilding,isCity} from '../dist/src/world/osm/city-network.js';
buildWorld();
test('Vehicles only use mapped motor roads; crossings and pedestrian paths avoid buildings',()=>{
 assert.ok(vehicleRoutes.length>80);assert.ok(walkRoutes.length>180);assert.ok(crossings.length>=8);
 for(const r of vehicleRoutes){assert.ok(motorKinds.has(r.segment.road.kind));for(const side of [-1,0,1])assert.ok(corridorClear(r.segment,1.5,r.segment.cost-1.5,side*r.segment.width*.23,.54))}
 for(const r of walkRoutes)for(let t=0;t<100;t+=2){const p=walkPosition(r,t);assert.ok(isCity(p.x,p.z));assert.ok(!inBuilding(p.x,p.z))}
});
test('Signal phases are mutually exclusive and player gets meaningful crossing hints',()=>{
 assert.equal(signalPhase(2),'cars');assert.equal(signalPhase(12),'amber');assert.equal(signalPhase(15),'walk');assert.equal(signalPhase(23),'clear');assert.equal(signalPhase(26),'cars');
 const c=crossings[0];assert.equal(pedestrianGreen(15-c.offset,c.offset),true);assert.match(crossingHint(15-c.offset,...c.center),/yeşil/);assert.match(crossingHint(1-c.offset,...c.center),/kırmızı/);
});
test('Vehicle yields to child and red signal, resumes on green, remains on road',()=>{
 const r=vehicleRoutes.find(r=>r.crossing),s=r.segment,c=makeCar(r);c.d=s.cost/2-2.2;
 for(let i=0;i<40;i++)stepCar(c,.05,15-r.crossing.offset,null);
 assert.ok(c.d<=s.cost/2-2+.001);assert.ok(c.stopped);
 const p=carPosition(c),before=c.d;stepCar(c,.2,1-r.crossing.offset,p);assert.equal(c.d,before);
 stepCar(c,.2,1-r.crossing.offset,null);assert.ok(c.d>before);
 for(let i=0;i<1600;i++){stepCar(c,.04,i*.04,null);let p=carPosition(c);assert.ok(isCity(...p)&&!inBuilding(...p));assert.ok(c.d>=1.5&&c.d<=s.cost-1.5)}
});
test('Park children move on free terrain, are approachable, and simulation freezes when paused',()=>{
 for(let t=0;t<50;t+=.1)for(const p of parkChildren(t))assert.ok(free(p.x,p.z));
 const life=createNeighborhoodLife();life.render(.1,42,15,true,daylight(720));const children=parkChildren(.1);assert.ok(life.friends(children[0].x,children[0].z).length>0);
 const a=life.render(.1,42,15,false,daylight(720)),b=life.render(2,42,15,false,daylight(720));assert.deepEqual(a.map(e=>[e.x,e.z]),b.map(e=>[e.x,e.z]));
});
test('Morning, noon, dusk and night have finite, distinct lighting and interiors stay lit',()=>{
 for(let t=0;t<1440;t++){const d=daylight(t);assert.ok(d.sky.every(Number.isFinite));assert.ok(d.sunDirection.every(Number.isFinite));assert.ok(Number.isFinite(d.light));}
 assert.ok(daylight(720).light>daylight(1320).light);assert.notDeepEqual(daylight(420).sunDirection,daylight(1020).sunDirection);assert.ok(daylight(0,true).light>=.9);
});

test('Actual park interaction starts a gesture and keeps child at same coordinates until completion',()=>{
 const life=createNeighborhoodLife(),light=daylight(720);life.render(.1,42,15,true,light);
 const actor=parkChildren(.1)[0],f=life.friends(actor.x,actor.z).find(f=>f.id===actor.id);
 assert.ok(f?.actions.some(a=>a.special==='greet'&&a.friendId===actor.id));
 const g=life.greet(actor.id,actor.x,actor.z);assert.ok(g);assert.equal(life.isGreeting(actor.id),true);
 const one=life.render(.1,actor.x,actor.z,true,light).find(e=>e.y===.08&&Math.hypot(e.x-actor.x,e.z-actor.z)<.0001);assert.ok(one);
 for(let t=0;t<g.duration+.2;t+=.1)life.render(.1,actor.x,actor.z,true,light);
 assert.equal(life.isGreeting(actor.id),false);
});
