import {box,strip,surfaceQuad} from '../../../engine/geometry.js';
import {citySegments,pointIn} from '../city-network.js';
import {cityPlaces} from '../city-places.js';
import {clearFixture} from './landmarks.js';
import {walls,sign} from './facade.js';
const latin=s=>s.toLocaleUpperCase('tr-TR').replaceAll('İ','I').replaceAll('Ş','S').replaceAll('Ğ','G').replaceAll('Ü','U').replaceAll('Ö','O').replaceAll('Ç','C').replace(/[^A-Z0-9 /.-]/g,'');
export function signPlacements(fixtures=[]){
 const chosen=[],targets=cityPlaces.filter(p=>['school','market','theatre','square','cafe','bakery','ferry','park'].includes(p.id));
 for(const t of targets){
  const candidates=citySegments.filter(s=>s.road.name&&s.cost>5).sort((a,b)=>Math.hypot((a.pa[0]+a.pb[0])/2-t.x,(a.pa[1]+a.pb[1])/2-t.z)-Math.hypot((b.pa[0]+b.pb[0])/2-t.x,(b.pa[1]+b.pb[1])/2-t.z));
  let found=false;
  for(const s of candidates.slice(0,20)){const dx=(s.pb[0]-s.pa[0])/s.cost,dz=(s.pb[1]-s.pa[1])/s.cost;
   for(const side of [-1,1]){const x=(s.pa[0]+s.pb[0])/2-dz*(s.width/2+.95)*side,z=(s.pa[1]+s.pb[1])/2+dx*(s.width/2+.95)*side;
    if(!clearFixture(x,z,.36)||chosen.some(p=>Math.hypot(x-p.x,z-p.z)<12)||fixtures.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+.6))continue;
    chosen.push({x,z,dx,dz,text:latin(s.road.name),name:s.road.name});found=true;break;
   }if(found)break;
  }
 }return chosen;
}
export function buildStreetFurniture(fixtures=[]){
 for(const p of signPlacements(fixtures)){
  box(p.x,.03,p.z,.075,1.65,.075,'#65716d');
  const {x,z,dx,dz}=p,w=.83,dep=.035;
  const q=[[x-dx*w-dz*dep,z-dz*w+dx*dep],[x+dx*w-dz*dep,z+dz*w+dx*dep],[x+dx*w+dz*dep,z+dz*w-dx*dep],[x-dx*w+dz*dep,z-dz*w-dx*dep]];
  const sides=walls(q).filter(w=>w.len>1);
  for(const side of sides){sign(side,p.text,.5,1.38,.27,'#f2f3e7','#496b81')}
 }
}
