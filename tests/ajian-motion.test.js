import test from 'node:test';
import assert from 'node:assert/strict';
import {getMotion,sampleMotion,jointTransforms,jointNames,slerp,characterPose,validateMotionJSON} from '../dist/src/engine/animation/ajian-motion.js';
import {animatedHumanMesh,humanMesh} from '../dist/src/world/life/models/person.js';
import {solids,faces} from '../dist/src/engine/geometry.js';
const near=(a,b,t=.0001)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`);
test('Four actual Ajian clips decode 51 rotations and valid finite rows',()=>{
 for(const name of ['walk','run','sit','wave']){const c=getMotion(name);assert.ok(c.poses.length>=10);assert.equal(c.poses[0].length,207);const s=sampleMotion(c,c.duration*.4);assert.equal(s.rotations.length,51);for(const q of s.rotations)near(Math.hypot(...q),1);}
 assert.equal(jointNames.length,51);assert.throws(()=>validateMotionJSON({duration:1,poses:[[],[]]}));assert.throws(()=>getMotion('missing'));
});
test('Quaternion sampling handles antipodal signs, wrapping and non-loop clamping',()=>{
 const q=slerp([0,0,0,1],[0,0,0,-1],.5);near(q[3],1);
 const c=getMotion('walk');assert.deepEqual(sampleMotion(c,0),sampleMotion(c,c.duration));const sit=getMotion('sit');assert.deepEqual(sampleMotion(sit,0),sampleMotion(sit,-1));assert.deepEqual(sampleMotion(sit,sit.duration),sampleMotion(sit,20));
});
test('Sparse rig IDs preserve actual lengths and all 51 named joints',()=>{
 const j=jointTransforms(sampleMotion(getMotion('walk'),.3));assert.equal(Object.keys(j).length,51);for(const a of Object.values(j)){assert.ok(a.position.every(Number.isFinite));near(Math.hypot(...a.rotation),1)}
 const length=(a,b)=>Math.hypot(...j[a].position.map((v,i)=>v-j[b].position[i]));
 near(length('leftUpperLeg','leftLowerLeg'),Math.hypot(-.007,-.415,.028));
});
test('Retarget preserves our own proportions and grounds lowest ankle',()=>{
 for(const name of ['walk','run','sit','wave'])for(let t=0;t<getMotion(name).duration;t+=.23){const p=characterPose(name,t);near(Math.min(...p.legs.map(l=>l.ankle[1]+p.lift)),.105);for(const l of p.legs){near(Math.hypot(...l.hip.map((v,i)=>v-l.knee[i])),.32);near(Math.hypot(...l.knee.map((v,i)=>v-l.ankle[i])),.30)}}
 assert.notDeepEqual(characterPose('walk',0),characterPose('walk',.4));
});
test('Actual original adult and child meshes follow Ajian motion without altering world solids',()=>{
 const n=solids.length,f=faces.length;
 const a=animatedHumanMesh(0,'walk',0),b=animatedHumanMesh(0,'walk',.38),c=animatedHumanMesh(0,'wave',1,true);
 assert.notDeepEqual(a.vertices,b.vertices);
 for(const m of [a,b,c,humanMesh(0,1)]){assert.ok(m.vertices.every(Number.isFinite));assert.ok(m.surfaceKinds.includes('skin'));assert.ok(m.surfaceKinds.includes('denim'));assert.equal(m.vertices.length/18,m.surfaceKinds.length)}
 assert.equal(solids.length,n);assert.equal(faces.length,f);
});
