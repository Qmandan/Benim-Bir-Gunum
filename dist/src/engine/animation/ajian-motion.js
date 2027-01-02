// Renderer-independent Ajian JSON playback. No network request, Python runtime,
// or restricted character assets are needed. Source notices: ./ajian/.
import rig from './ajian/rig.js';
import walk from './ajian/walk.js';
import run from './ajian/run.js';
import sit from './ajian/sit.js';
import wave from './ajian/wave.js';
const ROW=3+51*4,identity=[0,0,0,1];
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n);
const normalize=q=>{const n=Math.hypot(...q);if(!Number.isFinite(n)||n<1e-8)throw Error('Invalid rotation');return mul(q,1/n)};
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
export function slerp(a,b,t){
 const d=dot(a,b);if(d<0)b=mul(b,-1);
 const c=Math.min(1,Math.abs(d));if(c>.9995)return normalize(mix(a,b,t));
 const angle=Math.acos(c),s=Math.sin(angle);return normalize(add(mul(a,Math.sin((1-t)*angle)/s),mul(b,Math.sin(t*angle)/s)));
}
export function multiply(a,b){const u=a.slice(0,3),v=b.slice(0,3);return [...add(add(mul(v,a[3]),mul(u,b[3])),cross(u,v)),a[3]*b[3]-dot(u,v)]}
export function rotate(q,v){const u=q.slice(0,3),t=mul(cross(u,v),2);return add(add(v,mul(t,q[3])),cross(u,t))}
export const jointNames=Object.freeze([...rig.names]);
const byId=new Map(rig.ids.map((id,i)=>[id,i]));
const parents=rig.ids.map(id=>byId.get(rig.parent[id])??-1);
const offsets=rig.ids.map((id,i)=>parents[i]<0?rig.rest[id]:sub(rig.rest[id],rig.rest[rig.parent[id]]));
if(jointNames.length!==51||parents.some((p,i)=>p>=i)||parents.filter(p=>p<0).length!==1)throw Error('Invalid portable rig');
export function validateMotionJSON(clip){
 if(!Number.isFinite(clip?.duration)||clip.duration<=0||!Array.isArray(clip.poses)||clip.poses.length<2||clip.poses.length>12000)throw Error('Invalid motion duration or frame count');
 for(const row of clip.poses){if(!Array.isArray(row)||row.length!==ROW||!row.every(Number.isFinite))throw Error('Invalid motion row');for(let i=3;i<ROW;i+=4){const n=Math.hypot(...row.slice(i,i+4));if(n<.95||n>1.05)throw Error('Invalid motion quaternion')}}
 return clip;
}
function decode(packed){const binary=atob(packed.data);if(binary.length!==packed.frames*ROW*2)throw Error('Invalid clip length');
 const poses=Array.from({length:packed.frames},(_,f)=>Array.from({length:ROW},(_,i)=>{const j=(f*ROW+i)*2,n=binary.charCodeAt(j)|(binary.charCodeAt(j+1)<<8);return ((n&32768)?n-65536:n)/(i<3?1000:32767)}));
 return validateMotionJSON({duration:packed.duration,poses,loop:packed.loop});
}
const encoded={walk,run,sit,wave},cache=new Map();
export function getMotion(name){if(!Object.hasOwn(encoded,name))throw Error('Unknown motion '+name);if(!cache.has(name))cache.set(name,decode(encoded[name]));return cache.get(name)}
export function sampleMotion(clip,time,loop=clip.loop??false){
 if(!Number.isFinite(time))throw Error('Invalid sample time');
 const t=loop?((time%clip.duration)+clip.duration)%clip.duration:Math.max(0,Math.min(clip.duration,time));
 const frame=t/clip.duration*(clip.poses.length-1),a=Math.floor(frame),b=Math.min(a+1,clip.poses.length-1),f=frame-a,p=clip.poses[a],q=clip.poses[b];
 const rotations=[];for(let i=3;i<ROW;i+=4)rotations.push(slerp(normalize(p.slice(i,i+4)),normalize(q.slice(i,i+4)),f));
 return {root:mix(p.slice(0,3),q.slice(0,3),f),rotations};
}
export function jointTransforms(sample){
 const rotations=[],positions=[],byName={};
 for(let i=0;i<jointNames.length;i++){const parent=parents[i],local=multiply(rig.bind[rig.ids[i]]||identity,sample.rotations[i]);
  rotations[i]=parent<0?local:multiply(rotations[parent],local);
  positions[i]=parent<0?[...sample.root]:add(positions[parent],rotate(rotations[parent],offsets[i]));
  byName[jointNames[i]]={position:positions[i],rotation:rotations[i]};
 }
 return byName;
}
// Retarget via bone directions onto our own proportions. Translation in X/Z is
// deliberately ignored: navigation controls position, never the animation clip.
const along=(a,b,length)=>mul(sub(b,a),length/(Math.hypot(...sub(b,a))||1));
export function characterPose(name,time){
 return characterPoseFromSample(sampleMotion(getMotion(name),time));
}
export function blendSamples(a,b,t){const f=Math.max(0,Math.min(1,t));if(f===0)return a;if(f===1)return b;return {root:mix(a.root,b.root,f),rotations:a.rotations.map((q,i)=>slerp(q,b.rotations[i],f))}}
export function characterPoseFromSample(sample){
 const j=jointTransforms(sample);
 const pos=n=>j[n].position,legs=[],arms=[];
 for(const [side,label] of [[-1,'left'],[1,'right']]){
  const hip=[side*.084,.72,0],knee=add(hip,along(pos(label+'UpperLeg'),pos(label+'LowerLeg'),.32)),ankle=add(knee,along(pos(label+'LowerLeg'),pos(label+'Foot'),.30));
  const shoulder=[side*.178,1.11,0],elbow=add(shoulder,along(pos(label+'UpperArm'),pos(label+'LowerArm'),.204)),wrist=add(elbow,along(pos(label+'LowerArm'),pos(label+'Hand'),.16)),hand=add(wrist,along(pos(label+'Hand'),pos(label+'MiddleProximal'),.045));
  legs.push({hip,knee,ankle});arms.push({shoulder,elbow,wrist,hand});
 }
 // Place the lower foot at the model ground plane. Prop contacts and chair
 // alignment require a later interaction/IK stage, not arbitrary root motion.
 const lift=.105-Math.min(...legs.map(l=>l.ankle[1]));
 return {legs,arms,lift,joints:j};
}

