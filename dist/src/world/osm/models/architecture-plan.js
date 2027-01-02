// Pure architecture contract: OSM footprints/heights stay the source of massing.
// Public points of interest and fictional game home areas select a bounded detail pack.
import {data,cityBounds} from '../city-network.js';
import {cityPlaces,homeAreas} from '../city-places.js';
import {center} from './facade.js';
import {landmarkModels} from './landmarks.js';
export const DETAIL_LIMIT=56;
const publicHubs=cityPlaces.filter(p=>['school','market','theatre','square','cafe','park','bakery','ferry'].includes(p.id)).map(p=>[p.featureX,p.featureZ]);
const hubs=[...homeAreas.map(p=>p.point),...publicHubs];
const [l,r,t,b]=cityBounds;
const candidates=data.buildings.map(f=>({id:f.id,point:center(f.points),height:f.height*data.scale})).filter(f=>!landmarkModels.has(f.id)&&f.height>=3.2&&f.point[0]>=l&&f.point[0]<=r&&f.point[1]>=t&&f.point[1]<=b);
// Round robin protects detail coverage near each hub rather than selecting only
// one busy district. IDs break ties, so iteration order cannot change the plan.
const ranked=hubs.map(p=>candidates.map(c=>({id:c.id,d:Math.hypot(c.point[0]-p[0],c.point[1]-p[1])})).filter(c=>c.d<=36).sort((a,b)=>a.d-b.d||a.id-b.id));
const selected=new Set();
for(let i=0;i<Math.max(...ranked.map(r=>r.length))&&selected.size<DETAIL_LIMIT;i++)for(const list of ranked){if(selected.size>=DETAIL_LIMIT)break;if(list[i])selected.add(list[i].id)}
export const architectureIds=Object.freeze([...selected].sort((a,b)=>a-b));
export function architectureProfile(id){
 const variant=((id%4)+4)%4;
 return Object.freeze({detail:selected.has(id),variant,rail:variant%2,window:['window-clear','window-curtain','window-shutter','window-clear'][variant],roof:['#9a8d7b','#8d8f8c','#a6816c','#b3ab99'][variant]});
}
