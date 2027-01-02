// Ground-level details, kept separate from the OSM routing graph.
// No obstacles or new traffic interactions are introduced by this module.
import {strip,withSurface} from '../../../engine/geometry.js';
import {citySegments,cityFree,inBuilding} from '../city-network.js';
import {segmentPoint} from '../../life/routes.js';
export function drainPlacements(){
 const out=[];
 for(const s of citySegments){
  if(s.cost<7||!['residential','living_street','tertiary','secondary'].includes(s.road.kind)||s.a%5!==0)continue;
  for(const side of [-1,1]){
   const along=Math.min(s.cost-1.4,Math.max(1.4,s.cost*.32));
   const lateral=side*(s.width/2-.12),p=segmentPoint(s,along,lateral);
   if(inBuilding(...p)||!cityFree(...p)||out.some(d=>Math.hypot(p[0]-d.p[0],p[1]-d.p[1])<3))continue;
   out.push({s,along,lateral,p});if(out.length>=100)return out;
  }
 }
 return out;
}
export function buildRoadDetails(){
 for(const {s,along,lateral} of drainPlacements()){
  const a=segmentPoint(s,along-.18,lateral),b=segmentPoint(s,along+.18,lateral);
  withSurface('steel',()=>strip(a,b,.19,.061,'#575b57'));
  for(let n=-2;n<=2;n++){
   const t=along+n*.055;
   strip(segmentPoint(s,t,lateral-.073),segmentPoint(s,t,lateral+.073),.019,.064,'#292f2e');
  }
 }
}
