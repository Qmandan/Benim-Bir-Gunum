// Independent NPC contact state. A greeting freezes only that actor's path clock;
// after waving it resumes from exactly the same point rather than teleporting.
import {createNpcDecision} from '../../engine/behavior/npc-decision.js';
import {GREET_DURATION,GREET_BLEND,gaitFrame,greetFrame,angleMix} from '../../engine/animation/transitions.js';
export function createParkSocial(positionAt,{canReach=()=>true}={}){
 const pauses=new Map(),greetings=new Map(),decisions=new Map();
 const decide=(id,facts)=>{if(!decisions.has(id))decisions.set(id,createNpcDecision());return decisions.get(id).decide(facts)};
 const localClock=(id,time)=>time-(pauses.get(id)||0);
 function update(time){
  for(const [id,g] of greetings)if(time-g.start>=GREET_DURATION){pauses.set(id,(pauses.get(id)||0)+GREET_DURATION);greetings.delete(id)}
  return positionAt(time).map(defaultActor=>{
   const id=defaultActor.id,g=greetings.get(id);
   if(!g){const p=positionAt(localClock(id,time)).find(a=>a.id===id);return {...p,clock:localClock(id,time),behavior:decide(id,{resting:p.resting})}}
   const elapsed=Math.max(0,time-g.start),t=elapsed<GREET_BLEND?elapsed/GREET_BLEND:elapsed>GREET_DURATION-GREET_BLEND?(GREET_DURATION-elapsed)/GREET_BLEND:1;
   return {...g.actor,behavior:decide(id,{greeting:true,resting:g.actor.resting}),clock:g.clock,yaw:angleMix(g.actor.yaw,g.targetYaw,t),gesture:greetFrame(elapsed,g.phase)};
  })
 }
 function greet(id,time,x,z){
  if(![time,x,z].every(Number.isFinite)||greetings.has(id))return null;
  const actor=update(time).find(p=>p.id===id);
  if(!actor||Math.hypot(actor.x-x,actor.z-z)>1.75||!canReach(x,z,actor.x,actor.z))return null;
  const clock=localClock(id,time),phase=gaitFrame(clock*.98+actor.variant*.19);
  // The model faces -Z and the renderer rotates about Y.
  const targetYaw=-Math.atan2(x-actor.x,-(z-actor.z));
  greetings.set(id,{actor,clock,phase,targetYaw,start:time});
  return {x:actor.x,z:actor.z,duration:GREET_DURATION};
 }
 return {update,greet,isGreeting:id=>greetings.has(id)};
}

