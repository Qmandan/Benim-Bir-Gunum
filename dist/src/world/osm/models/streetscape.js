import {box,ball,strip,withSurface} from '../../../engine/geometry.js';
import {data,citySegments,pointIn,isCity} from '../city-network.js';
import {clearFixture} from './landmarks.js';
import {center} from './facade.js';
const colors=['#608b59','#789d66','#527f5c','#91a96a'];
export function parkTrees(fixtures=[]){
 let count=0;
 for(const park of data.parks){
  if(park.kind==='pitch'||park.kind==='playground')continue;
  const p=park.points, xs=p.map(v=>v[0]),zs=p.map(v=>v[1]);
  const minX=Math.max(data.bounds[0],Math.min(...xs)),maxX=Math.min(data.bounds[1],Math.max(...xs)),minZ=Math.max(data.bounds[2],Math.min(...zs)),maxZ=Math.min(data.bounds[3],Math.max(...zs));
  let local=0;for(let x=minX+2;x<maxX-1&&local<12;x+=6)for(let z=minZ+2;z<maxZ-1&&local<12;z+=6){
   if(!pointIn([x,z],p)||!clearFixture(x,z,1.1)||fixtures.some(q=>Math.hypot(x-q.x,z-q.z)<q.r+1.2))continue;
   box(x,.04,z,.18,1.6,.18,'#80694d');withSurface('foliage',()=>ball(x,1.83,z,.92,.85,.85,colors[(local+park.id)%4],7,4));
   withSurface('foliage',()=>ball(x+.32,2.2,z-.12,.71,.66,.7,colors[(local+park.id+1)%4],7,4));
   local++;count++;
  }
 }
 return count;
}
export function streetDetails(fixtures=[]){
 let count=0,trees=0;const planted=[];for(const s of citySegments){
  if(s.cost<5||s.road.kind==='cycleway'||['footway','path','steps','pedestrian'].includes(s.road.kind))continue;
  const dx=s.pb[0]-s.pa[0],dz=s.pb[1]-s.pa[1],n=s.cost,ox=-dz/n,oz=dx/n;
  // Continuous pale walking edge and curb; geometry only, unchanged route graph.
  for(const side of [-1,1]){
   const d=(s.width/2+.20)*side,a=[s.pa[0]+ox*d,s.pa[1]+oz*d],b=[s.pb[0]+ox*d,s.pb[1]+oz*d];
   strip(a,b,.12,.052,'#b2a99b');
  }
  // Aegean street greenery, placed only in unobstructed space.
  if(trees<95&&s.cost>6&&s.a%3===0){
   for(const side of [-1,1]){const x=(s.pa[0]+s.pb[0])/2+ox*(s.width/2+1.0)*side,z=(s.pa[1]+s.pb[1])/2+oz*(s.width/2+1.0)*side;
    if(!clearFixture(x,z,.56)||fixtures.some(q=>Math.hypot(x-q.x,z-q.z)<q.r+.9)||planted.some(p=>Math.hypot(x-p[0],z-p[1])<4))continue;
    box(x,.035,z,.48,.12,.48,'#afac96');box(x,.14,z,.13,1.35,.13,'#846b50');
    withSurface('foliage',()=>ball(x,1.7,z,.72,.80,.68,colors[trees%4],8,5));planted.push([x,z]);trees++;break;
   }
  }
  // Low density street lights offset from the walking corridor.
  if(count>=65||s.a%5!==0)continue;
  const x=(s.pa[0]+s.pb[0])/2+ox*(s.width/2+.64),z=(s.pa[1]+s.pb[1])/2+oz*(s.width/2+.64);
  if(clearFixture(x,z,.22)&&!fixtures.some(q=>Math.hypot(x-q.x,z-q.z)<q.r+.4)){box(x,.02,z,.065,2.6,.065,'#656d6b');box(x,2.53,z,.34,.09,.18,'#ded4b6');count++}
 }
 return count;
}
