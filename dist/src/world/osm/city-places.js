import {data,projectGeo,publicCenter,snap,nearestPublicNode} from './city-network.js';
import {landmarks,stations} from '../../gameplay/activities.js';
// Fictional game home and animal center use public pedestrian meeting points;
// no relationship with any actual private residence is represented.
const geo=(lat,lon)=>projectGeo(lat,lon);
const base={
 home:geo(38.4570,27.1017),
 school:publicCenter(1251560980),
 market:publicCenter(384738291),
 park:publicCenter(37208685),
 pets:geo(38.4576,27.0979),
 coast:geo(38.4535,27.0986),
 sunset:geo(38.45515,27.0928),
 bridge:geo(38.45537,27.09308),
 ferry:publicCenter(37246474),
 cycle:geo(38.45335,27.0992),
 theatre:publicCenter(377719863),
 square:geo(38.45482,27.0996),
 cafe:geo(38.45495,27.0986),
 bakery:geo(38.455538,27.103206)
};
// Looking toward a public model is separate from path/portal coordinates.
const schoolBuilding=data.buildings.find(b=>b.id===867141367);
const schoolView=schoolBuilding?.points.reduce((acc,p)=>[acc[0]+p[0]/schoolBuilding.points.length,acc[1]+p[1]/schoolBuilding.points.length],[0,0])||base.school;
export const exteriorViewIds=new Set(['school','market','park','theatre','cafe','ferry','bakery']);
export function exteriorLook(place,x,z){
 if(!place||!exteriorViewIds.has(place.id))return null;
 const [tx,tz]=place.id==='school'?schoolView:[place.featureX,place.featureZ];
 const distance=Math.hypot(tx-x,tz-z);
 if(!Number.isFinite(distance)||distance<.15)return null;
 return {yaw:Math.atan2(tx-x,-(tz-z)),pitch:Math.min(.16,Math.max(-.10,Math.atan2(place.id==='theatre'?1.1:place.id==='market'?1.25:.15,distance)))};
}
const portalIds=new Set(['home','school','market','park','pets','cafe']);
const stationIds={coast:'coast',sunset:'sunset',bridge:'bridge',ferry:'ferry',cycle:'cyclelane',theatre:'theatre',square:'square',cafe:'parkcafe',bakery:'bakery'};
export const cityPlaces=landmarks.map(l=>{
 const [x,z]=nearestPublicNode(...base[l.id]);
 const [featureX,featureZ]=base[l.id];
 const actions=portalIds.has(l.id)?[{id:'enter-'+l.id,name:{home:'Evime gir',school:'Okula gir',market:'Markete gir',park:'Çocuk parkına gir',pets:'Hayvan dostları merkezine gir',cafe:'Kafenin içine gir'}[l.id],icon:'🚪',special:'enter',portal:l.id}]:stations.find(s=>s.id===stationIds[l.id])?.actions||[];
 if(l.id==='cafe')actions.push(...(stations.find(s=>s.id==='parkcafe')?.actions||[]));
 return {...l,x,z,featureX,featureZ,portal:portalIds.has(l.id)?l.id:null,region:'Bostanlı',actions,city:true};
});
export const cityById=id=>cityPlaces.find(p=>p.id===id);
export const legacyById=id=>landmarks.find(p=>p.id===id);
export function legacyArea(x,z){if(x>74&&x<85&&z>-13&&z<-4)return 'cafe';if(x>45&&x<59&&z>-18&&z<-5)return 'market';if(x>52&&x<65&&z>-1&&z<12)return 'school';if(x>33&&x<52&&z>8&&z<24)return 'park';if(x>-4&&x<6&&z>8&&z<18)return 'pets';return 'home'}

export const interiorSpawn={home:[0,-2.5],school:[58,9.2],market:[52,-7.3],park:[34.8,14],pets:[1,15],cafe:[80,-5.4]};
export const homeAreas=[
 {id:'neighborhood',label:'Mahalle içi',point:base.home},
 {id:'bakery',label:'Pastane çevresi',point:geo(38.45585,27.1028)},
 {id:'park',label:'Park çevresi',point:geo(38.4562,27.0988)}
];
export function setHomeArea(id){
 const area=homeAreas.find(a=>a.id===id)||homeAreas[0],home=cityById('home');
 const [x,z]=nearestPublicNode(...area.point);Object.assign(home,{x,z,featureX:area.point[0],featureZ:area.point[1]});return area.id;
}
