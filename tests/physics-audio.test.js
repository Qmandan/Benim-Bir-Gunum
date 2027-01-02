import test from 'node:test';
import assert from 'node:assert/strict';
import {createRapierWorld} from '../dist/src/engine/physics/rapier-world.js';
import {resolveMovement} from '../dist/src/engine/physics/movement.js';
import {effectSamples,createEffects} from '../dist/src/engine/audio/effects.js';
import {sanitizePreferences} from '../dist/src/gameplay/preferences.js';
test('Rapier capsule sweeps stop at a wall, allow free motion and movement away',async()=>{
 const p=await createRapierWorld([[1,1.1,-2,2],[0,0,0,1]]);
 try{
  assert.equal(p.count,1);
  const hit=p.sweep(0,0,3,0);assert.equal(hit.hit,true);assert.ok(hit.dx>.7&&hit.dx<.81,JSON.stringify(hit));
  assert.equal(p.sweep(0,0,0,3).hit,false);
  const away=p.sweep(.78,0,-.5,0);assert.ok(away.dx<-.45,JSON.stringify(away));
 }finally{p.dispose();p.dispose()}
 assert.throws(()=>p.sweep(0,0,1,0));
});
test('Local movement cannot tunnel through narrow walls and can slide along them',async()=>{
 const p=await createRapierWorld([[1,1.06,-3,3]]);
 const free=(x,z)=>!(x>.77&&x<1.29&&Math.abs(z)<3.23);
 try{
  const r=resolveMovement({x:0,z:0,dx:2,dz:1,free,isCity:()=>false,physics:p});
  assert.ok(r.x<=.77&&r.x>.58,JSON.stringify(r));assert.ok(r.z>.95);assert.equal(r.blocked,true);
 }finally{p.dispose()}
});
test('Fallback and city constraints remain active between endpoints',()=>{
 const r=resolveMovement({x:0,z:0,dx:2,dz:0,free:x=>!(x>.8&&x<1.2),isCity:()=>true});
 assert.ok(r.x<=.8&&r.x>.6);assert.equal(r.blocked,true);
 const n=resolveMovement({x:0,z:0,dx:1,dz:1,free:()=>true,isCity:()=>true});assert.ok(Math.abs(n.x-1)<1e-9&&Math.abs(n.z-1)<1e-9);
 const denied=resolveMovement({x:0,z:0,dx:.5,dz:0,free:()=>true,isCity:()=>false,canEnter:x=>x<.2});assert.ok(denied.x<.2);
});
test('ZzFX samples are short, finite and only requested effects are generated',()=>{
 for(const n of ['click','arrival','success']){const a=effectSamples(n);assert.ok(a.length>100&&a.length<15000);assert.ok(a.every(Number.isFinite));assert.equal(effectSamples(n),a);assert.ok(Math.max(...a.map(Math.abs))<=.3)}
 assert.equal(effectSamples('missing'),null);
});
test('Sound is opt-in, unsupported audio is harmless, and preference persists',()=>{
 let calls=0;const f=createEffects({contextFactory:()=>{calls++;return null}});
 assert.equal(f.play('success'),false);assert.equal(calls,0);f.enable(true);assert.equal(calls,1);assert.equal(f.play('success'),false);f.enable(false);assert.equal(f.enabled,false);
 assert.equal(sanitizePreferences({}).effects,false);assert.equal(sanitizePreferences({effects:true}).effects,true);
});
test('Enabled audio plays only one effect inside cooldown and stops on disable',()=>{
 let started=0,stopped=0,created=0;
 const context={state:'running',destination:{},resume:()=>Promise.resolve(),createBuffer:(_channels,n)=>({getChannelData:()=>new Float32Array(n)}),
 createBufferSource:()=>({connect(){},disconnect(){},start(){started++},stop(){stopped++}}),
 createGain:()=>({gain:{value:0},connect(){},disconnect(){}})};
 const f=createEffects({contextFactory:()=>{created++;return context}});
 f.enable(true);assert.equal(created,1);assert.equal(f.play('success',1000),true);assert.equal(f.play('arrival',1050),false);assert.equal(f.play('arrival',1200),true);assert.equal(started,2);
 f.enable(false);assert.equal(stopped,2);assert.equal(f.play('click',1500),false);
});
