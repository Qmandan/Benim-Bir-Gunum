import test from 'node:test';
import assert from 'node:assert/strict';
import {GREET_DURATION,GREET_BLEND,greetFrame,greetingPose,gaitFrame} from '../dist/src/engine/animation/transitions.js';
import {createParkSocial} from '../dist/src/world/life/park-social.js';
import {createRapierWorld} from '../dist/src/engine/physics/rapier-world.js';
import {createPassSession,fallbackBall,STEP,FLOOR_Y,BALL_RADIUS} from '../dist/src/engine/physics/ball-play.js';
import {characterPose} from '../dist/src/engine/animation/ajian-motion.js';
const near=(a,b,t=.0001)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`);
test('Greeting transitions blend original 51-joint samples, preserve lengths and hold endpoints',()=>{
 const f=gaitFrame(.38);assert.equal(greetFrame(0,f).kind,'in');assert.equal(greetFrame(1,f).kind,'wave');assert.equal(greetFrame(GREET_DURATION-.05,f).kind,'out');
 for(let t=0;t<GREET_DURATION;t+=.09){const p=greetingPose(greetFrame(t,f));for(const l of p.legs){near(Math.hypot(...l.hip.map((v,i)=>v-l.knee[i])),.32);near(Math.hypot(...l.knee.map((v,i)=>v-l.ankle[i])),.30)}assert.ok(Number.isFinite(p.lift))}
 const p0=greetingPose(greetFrame(0,f));assert.deepEqual(p0,characterPose('walk',f/12*(70/60)));
 assert.notDeepEqual(greetingPose(greetFrame(GREET_BLEND+.2,f)),greetingPose(greetFrame(GREET_BLEND+2,f)));
});
test('NPC greeting holds position, faces player and resumes without jumps; rejects distant or blocked requests',()=>{
 const pos=t=>[{id:'a',name:'A',x:Math.cos(t),z:Math.sin(t),variant:1,yaw:0},{id:'b',x:6,z:t,variant:2,yaw:0}];
 const state=createParkSocial(pos);assert.equal(state.greet('a',0,5,5),null);
 const g=state.greet('a',0,1.4,0);assert.ok(g);assert.equal(state.greet('a',0,1.4,0),null);
 const m=state.update(1);near(m[0].x,1);near(m[0].z,0);near(m[0].yaw,-Math.PI/2);assert.ok(m[0].gesture);near(m[1].z,1);
 const end=state.update(GREET_DURATION);near(end[0].x,1);near(end[0].z,0);assert.equal(state.isGreeting('a'),false);
 const next=state.update(GREET_DURATION+.1);near(next[0].x,Math.cos(.1));near(next[0].z,Math.sin(.1));
 assert.equal(createParkSocial(pos,{canReach:()=>false}).greet('a',0,1.4,0),null);
});
test('Rapier dynamic ball falls, bounces, cannot pass a wall; resources dispose safely',async()=>{
 const p=await createRapierWorld([[1,1.1,-2,2]]);const b=p.createBall({x:0,y:.8,z:0},[[1,1.1,-2,2]]);
 try{b.kick({x:4,y:1,z:0});let height=.8,min=.8,maxX=0;for(let i=0;i<180;i++){b.step();const v=b.position();min=Math.min(min,v.y);height=Math.max(height,v.y);maxX=Math.max(maxX,v.x)}assert.ok(height>.8);assert.ok(min>=FLOOR_Y+BALL_RADIUS-.04);assert.ok(maxX<1, String(maxX));}finally{b.dispose();b.dispose();p.dispose()}
});
test('Pass clock is fixed step and fallback still gives a real trajectory and optional return',()=>{
 const make=()=>createPassSession({player:{x:0,z:0},friend:{x:2,z:0}});
 const a=make(),b=make();for(let i=0;i<60;i++)a.advance(STEP);for(let i=0;i<30;i++)b.advance(2*STEP);near(a.position().x,b.position().x);near(a.position().y,b.position().y);assert.ok(a.position().x>.4);
 for(let i=0;i<180;i++)a.advance(STEP);assert.ok(a.done);assert.equal(a.mode,'fallback');assert.ok(a.returned);a.dispose();b.dispose();
 const wall=fallbackBall({x:0,y:.5,z:0},[[1,1.1,-2,2]]);wall.kick({x:4,y:0,z:0});for(let i=0;i<80;i++)wall.step();assert.ok(wall.position().x<1);wall.dispose();
});
test('Rapier pass session renders real finite positions and ends deterministically',async()=>{
 const w=await createRapierWorld([]),s=createPassSession({player:{x:40,z:17},friend:{x:40.5,z:18},backend:w.createBall});
 try{assert.equal(s.mode,'rapier');for(let i=0;i<192;i++){s.advance(STEP);assert.ok(Object.values(s.position()).every(Number.isFinite))}assert.ok(s.done);assert.ok(s.returned)}finally{s.dispose();w.dispose()}
});
