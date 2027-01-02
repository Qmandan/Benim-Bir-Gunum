import {vehicleRoutes,walkRoutes,segmentPoint} from './routes.js';
import {signalPhase,signalEntities,crossingHint} from './traffic.js';
import {carMesh,shadowMesh} from './models.js';
import {vehicleDetail} from './models/vehicle.js';
import {animatedHumanMesh,posedHumanMesh,legacyAnimatedHumanMesh,riggedIdleMesh} from './models/person.js';
import {greetingPose} from '../../engine/animation/transitions.js';
import {createParkSocial} from './park-social.js';
import {parkRoutine} from './park-routine.js';
import {getMotion} from '../../engine/animation/ajian-motion.js';
import {isCity} from '../osm/city-network.js';
import {free} from '../../engine/navigation.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(x,z,p)=>Math.hypot(x-p[0],z-p[1]);
const heading=s=>Math.atan2(s.pb[0]-s.pa[0],-(s.pb[1]-s.pa[1]));
export function carYaw(c){return -heading(c.route.segment)-(c.dir===-1?Math.PI:0)-(c.turn>0?(1-c.turn/.85)*Math.PI:0)}
export function carPosition(c){const {segment:s}=c.route;return segmentPoint(s,c.d,c.lateral*s.width*.23)}
export function makeCar(route){return {route,d:Math.min(route.segment.cost-2,2+route.segment.cost*(.16+(route.index%7)*.09)),dir:1,lateral:1,turn:0,turnFrom:1,stopped:false}}
export function stepCar(c,dt,time,player,occupants=[]){
 const s=c.route.segment,p=carPosition(c);
 c.stopped=false;
 // Yield to the player and other nearby moving cars before advancing.
 if(player&&dist(...p,player)<3.4||occupants.some(q=>dist(...p,q)<2.35)){c.stopped=true;return}
 if(c.turn>0){c.turn=Math.max(0,c.turn-dt);c.lateral=c.turnFrom*(2*c.turn/.85-1);if(!c.turn){c.dir=-c.turnFrom;c.lateral=c.dir}return}
 const speed=2.6+(c.route.index%4)*.35,end=c.dir===1?s.cost-1.5:1.5;
 let next=c.d+c.dir*speed*dt;
 if(c.route.crossing&&signalPhase(time,c.route.crossing.offset)!=='cars'){
  const stop=s.cost/2-c.dir*2.0;
  if((stop-c.d)*c.dir>=-.001&&(next-stop)*c.dir>=0){next=stop;c.stopped=true}
 }
 c.d=clamp(next,1.5,s.cost-1.5);
 if(Math.abs(c.d-end)<.001){c.turn=.85;c.turnFrom=c.dir}
}
export function walkPosition(route,time){
 const s=route.segment,len=s.cost-1.4,progress=(time*(.72+(route.index%4)*.09)+route.index*1.7)%(2*len),dir=progress<len?1:-1;
 const d=.7+(dir===1?progress:2*len-progress);
 const [x,z]=segmentPoint(s,d,route.lateral);return {x,z,yaw:-heading(s)-(dir===-1?Math.PI:0)};
}
export const parkChildren=parkRoutine;
export function createNeighborhoodLife(){
 const cars=vehicleRoutes.map(makeCar),humans=new Map(),gestureMeshes=new Map(),idleMeshes=new Map(),vehicles=new Map(),shadows=[shadowMesh(.52,.38),shadowMesh(1.12,2.2)];
 let seconds=0,children=[];
 const social=createParkSocial(parkChildren,{canReach:(x,z,a,b)=>{const n=Math.ceil(Math.hypot(a-x,b-z)/.15);for(let i=1;i<n;i++)if(!free(x+(a-x)*i/n,z+(b-z)*i/n))return false;return true}});
 // Twelve stable phases per gait (six outfits, two sizes), at most 144
 // walk meshes. Stable identity also bounds the Babylon geometry pool.
 const human=(v,time,child,name='walk',detail=true)=>{const duration=getMotion(name).duration,steps=12,f=Math.floor(((time%duration+duration)%duration)/duration*steps),k=v+':'+name+':'+f+':'+child+':'+detail;
  if(humans.has(k)){const m=humans.get(k);humans.delete(k);humans.set(k,m);return m}const m=(detail?animatedHumanMesh:legacyAnimatedHumanMesh)(v,name,f/steps*duration,child);if(humans.size>=72)humans.delete(humans.keys().next().value);humans.set(k,m);return m};
 const vehicle=(v,detail)=>{const key=v+':'+detail;if(!vehicles.has(key))vehicles.set(key,carMesh(v,detail));return vehicles.get(key)};
 function render(dt,x,z,active,lighting){
  if(active)seconds+=dt;
  let entities=[];children=[];
  const add=(entry,car=false,ground=.066)=>{
   const distance=Math.hypot(entry.x-x,entry.z-z);if(distance>31)return;
   entities.push(entry);
   if(distance<18){const o=lighting?.shadowOffset||[.09,.12];entities.push({mesh:shadows[car?1:0],x:entry.x+o[0],z:entry.z+o[1],y:ground,yaw:entry.yaw})}
  };
  if(isCity(x,z)){
   const nearby=cars.filter(c=>dist(x,z,carPosition(c))<45);
   const positions=nearby.map(carPosition);
   for(let i=0;i<nearby.length;i++){const c=nearby[i];if(active)stepCar(c,dt,seconds,[x,z],positions.filter((_,j)=>i!==j));const [px,pz]=carPosition(c),angle=carYaw(c);const distance=dist(x,z,[px,pz]);if(distance<=31){c.detail=vehicleDetail(distance,c.detail);add({mesh:vehicle(c.route.index%6,c.detail),x:px,z:pz,y:.05,yaw:angle},true)}else c.detail=false}
   const walks=walkRoutes.filter(r=>dist(x,z,r.center)<45).map(r=>({r,p:walkPosition(r,seconds)})).sort((a,b)=>dist(x,z,[a.p.x,a.p.z])-dist(x,z,[b.p.x,b.p.z])).slice(0,14);
   for(const {r,p} of walks){const child=r.index%7===0,phase=seconds*(.72+(r.index%4)*.09)/(1.18*(child?.73:1))+r.index*.19;add({mesh:human(r.index%6,phase,child,'walk',dist(x,z,[p.x,p.z])<10),...p,y:.055})}
   entities.push(...signalEntities(seconds,x,z));
  }else if(x>33&&x<52&&z>8&&z<24){
   children=social.update(seconds);
   for(const p of children){let m;if(p.gesture){const k='greet:'+p.variant+':'+p.gesture.key;if(gestureMeshes.has(k)){m=gestureMeshes.get(k);gestureMeshes.delete(k)}else{m=posedHumanMesh(p.variant,greetingPose(p.gesture),true);if(gestureMeshes.size>=48)gestureMeshes.delete(gestureMeshes.keys().next().value)}gestureMeshes.set(k,m)}else if(p.behavior==='rest'){if(!idleMeshes.has(p.variant))idleMeshes.set(p.variant,riggedIdleMesh(p.variant,true));m=idleMeshes.get(p.variant)}else m=human(p.variant,p.clock*.98+p.variant*.19,true);
    add({mesh:m,x:p.x,z:p.z,y:.08,yaw:p.yaw},false,.072)}
  }
  return entities;
 }
 function friends(x,z){return children.filter(p=>Math.hypot(x-p.x,z-p.z)<1.75).map(p=>({id:p.id,x:p.x,z:p.z,label:'Arkadaşım '+p.name,icon:'👋',region:'Park Kafe · Çocuk parkı',d:Math.hypot(x-p.x,z-p.z),actions:[{id:p.id+'-hello',icon:'👋',name:'Selamlaş',special:'greet',friendId:p.id,message:p.name+': Merhaba! Birlikte oynamak çok güzel.',delta:[0,0,8,0]},{id:p.id+'-play',icon:'🤝',name:'Birlikte seksek oyna',special:'hopscotch',message:p.name+': Harika bir oyun!',delta:[-2,0,12,0]}]}))}
 return {render,friends,greet:(id,x,z)=>children.some(p=>p.id===id)?social.greet(id,seconds,x,z):null,isGreeting:id=>social.isGreeting(id),hint:(x,z)=>isCity(x,z)?crossingHint(seconds,x,z):null};
}


