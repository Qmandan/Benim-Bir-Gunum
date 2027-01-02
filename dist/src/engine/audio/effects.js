// MIT ZzFX vendor copy; only subtle original UI sound effects, no music.
// Audio context remains absent until the player explicitly enables sounds.
import {ZZFX} from './vendor/zzfx.js';
const presets=Object.freeze({
 success:[.25,0,480,.015,.025,.11,0,1,.9],
 arrival:[.18,0,360,.012,.018,.09,0,1,.6],
 click:[.14,0,230,.006,.012,.045,0,1,0]
});
const cache=new Map();
export function effectSamples(name){
 if(!Object.hasOwn(presets,name))return null;
 if(!cache.has(name))cache.set(name,ZZFX.buildSamples(...presets[name]));
 return cache.get(name);
}
export function createEffects({enabled=false,contextFactory=()=>{const C=globalThis.AudioContext||globalThis.webkitAudioContext;return C?new C():null}}={}){
 let active=enabled,context=null,last=-Infinity;
 const sources=new Set();
 function enable(value){
  active=!!value;
  if(!active){for(const source of sources){try{source.stop()}catch{}}sources.clear();return}
  try{context??=contextFactory();const pending=context?.resume?.();pending?.catch?.(()=>{})}catch{context=null}
 }
 function play(name,now=Date.now()){
  if(!active||!context||context.state!=='running'||now-last<120)return false;
  const samples=effectSamples(name);if(!samples)return false;
  try{
   // Use the generated PCM directly, avoiding StereoPannerNode requirements.
   const buffer=context.createBuffer(1,samples.length,ZZFX.sampleRate);buffer.getChannelData(0).set(samples);
   const source=context.createBufferSource(),gain=context.createGain();gain.gain.value=.24;
   source.buffer=buffer;source.connect(gain);gain.connect(context.destination);sources.add(source);
   source.onended=()=>{sources.delete(source);source.disconnect();gain.disconnect()};source.start();last=now;return true;
  }catch{return false}
 }
 return {enable,play,get enabled(){return active}};
}
