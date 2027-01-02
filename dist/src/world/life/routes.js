import {citySegments,inBuilding,isCity} from '../osm/city-network.js';
import {cityPlaces} from '../osm/city-places.js';
export const motorKinds=new Set(['primary','primary_link','tertiary','residential','unclassified','living_street']);
export const walkKinds=new Set(['footway','path','pedestrian']);
export function segmentPoint(s,d,lateral=0){
 const ux=(s.pb[0]-s.pa[0])/s.cost,uz=(s.pb[1]-s.pa[1])/s.cost;
 return [s.pa[0]+ux*d-uz*lateral,s.pa[1]+uz*d+ux*lateral];
}
export function corridorClear(s,start,end,lateral,r=.16){
 for(let d=start;d<=end+.4;d+=.4){const p=segmentPoint(s,Math.min(d,end),lateral);
  for(const [dx,dz] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(!isCity(p[0]+dx,p[1]+dz)||inBuilding(p[0]+dx,p[1]+dz))return false;
 }return true;
}
const midpoint=s=>segmentPoint(s,s.cost/2);
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const spaced=(list,p,spacing)=>list.every(a=>distance(a.center,p)>spacing);
const candidates=citySegments.filter(s=>motorKinds.has(s.road.kind)&&s.cost>=15&&s.width>=3&&[-1,0,1].every(side=>corridorClear(s,1.5,s.cost-1.5,side*s.width*.23,.54)));
export function chooseCrossings(){
 const chosen=[],suitable=candidates.filter(s=>s.cost>=20&&[-1,1].every(side=>corridorClear(s,s.cost/2-1,s.cost/2+1,side*(s.width/2+.4),.14)));
 function add(s){chosen.push({id:'cross-'+s.a+'-'+s.b,segment:s,center:midpoint(s),offset:chosen.length*4})}
 for(const p of cityPlaces.filter(p=>['school','market','theatre','square','bakery','home','pets'].includes(p.id))){
  const s=suitable.slice().sort((a,b)=>distance(midpoint(a),[p.x,p.z])-distance(midpoint(b),[p.x,p.z])).find(s=>distance(midpoint(s),[p.x,p.z])<42&&spaced(chosen,midpoint(s),18));if(s)add(s);
 }
 for(const s of suitable){if(chosen.length>=12)break;if(spaced(chosen,midpoint(s),55))add(s)}return chosen;
}
export const crossings=chooseCrossings();
export const vehicleRoutes=(()=>{
 const chosen=crossings.map(c=>({segment:c.segment,center:c.center,crossing:c}));
 for(const s of candidates)if(spaced(chosen,midpoint(s),20))chosen.push({segment:s,center:midpoint(s),crossing:null});
 return chosen.map((r,i)=>({...r,index:i}));
})();
export const walkRoutes=(()=>{
 const chosen=[];for(const s of citySegments){if(s.cost<5||(!motorKinds.has(s.road.kind)&&!walkKinds.has(s.road.kind)))continue;
  const center=midpoint(s);if(!spaced(chosen,center,9))continue;
  const offsets=walkKinds.has(s.road.kind)?[s.width*.18,-s.width*.18]:[s.width/2+.20,-s.width/2-.20];
  const lateral=offsets.find(l=>corridorClear(s,.7,s.cost-.7,l,.20));if(lateral===undefined)continue;
  chosen.push({segment:s,center,lateral,index:chosen.length});
 }return chosen;
})();
