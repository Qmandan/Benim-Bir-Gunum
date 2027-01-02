import {parkRoutes} from './generated/park-routes.js';
const tracks=parkRoutes.map(route=>{
 const stages=[];let total=0;
 for(const leg of route.legs){
  for(let i=1;i<leg.length;i++){
   const a=leg[i-1],b=leg[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(length<.001)continue;
   const duration=length/route.speed,yaw=-Math.atan2(b[0]-a[0],-(b[1]-a[1]));
   stages.push({a,b,start:total,duration,yaw});total+=duration;
  }
  const prev=stages.at(-1);stages.push({a:prev.b,b:prev.b,start:total,duration:route.rest,yaw:prev.yaw,resting:true});total+=route.rest;
 }
 return {...route,stages,total};
});
export function parkRoutine(time){
 return tracks.map(({id,name,variant,total,stages},i)=>{
  const local=((time+i*.65)%total+total)%total;
  const s=stages.find(s=>local<s.start+s.duration)||stages.at(-1);
  const f=Math.min(1,Math.max(0,(local-s.start)/s.duration));
  return {id,name,variant,x:s.a[0]+(s.b[0]-s.a[0])*f,z:s.a[1]+(s.b[1]-s.a[1])*f,yaw:s.yaw,resting:!!s.resting};
 });
}
