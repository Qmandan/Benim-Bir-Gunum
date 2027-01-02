// Finite, deterministic animation state for shared CPU/Babylon cached meshes.
// The actor's X/Z position is owned solely by movement, never by clip root motion.
import {getMotion,sampleMotion,blendSamples,characterPoseFromSample} from './ajian-motion.js';
export const GREET_BLEND=.36;
export const WAVE_STEPS=32, WALK_STEPS=12, BLEND_STEPS=3;
const walkDuration=getMotion('walk').duration,waveDuration=getMotion('wave').duration;
export const GREET_DURATION=2*GREET_BLEND+waveDuration;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const gaitFrame=time=>Math.floor(((time%walkDuration+walkDuration)%walkDuration)/walkDuration*WALK_STEPS);
export const walkTime=frame=>frame/WALK_STEPS*walkDuration;
export function greetFrame(elapsed,phase){
 const t=clamp(elapsed,0,GREET_DURATION),walk=clamp(Math.floor(phase),0,WALK_STEPS-1);
 if(t<GREET_BLEND)return {kind:'in',walk,frame:Math.min(BLEND_STEPS-1,Math.floor(t/GREET_BLEND*BLEND_STEPS)),key:'in:'+walk+':'+Math.floor(t/GREET_BLEND*BLEND_STEPS)};
 if(t<GREET_BLEND+waveDuration){const frame=Math.min(WAVE_STEPS-1,Math.floor((t-GREET_BLEND)/waveDuration*WAVE_STEPS));return {kind:'wave',frame,key:'wave:'+frame}}
 const frame=Math.min(BLEND_STEPS,Math.floor((t-GREET_BLEND-waveDuration)/GREET_BLEND*BLEND_STEPS+1e-8));
 return {kind:'out',walk,frame,key:'out:'+walk+':'+frame};
}
export function greetingPose(f){
 const wave=getMotion('wave'),walk=getMotion('walk');
 if(f.kind==='wave')return characterPoseFromSample(sampleMotion(wave,f.frame/(WAVE_STEPS-1)*wave.duration,false));
 const a=sampleMotion(walk,walkTime(f.walk)),b=sampleMotion(wave,f.kind==='in'?0:wave.duration,false);
 const alpha=f.kind==='in'?f.frame/BLEND_STEPS:1-f.frame/BLEND_STEPS;
 return characterPoseFromSample(blendSamples(a,b,alpha));
}
// Wrap shortest rotation rather than snapping past +/- PI.
export function angleMix(a,b,t){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*clamp(t,0,1)}
