// Select a visually clear public street viewpoint of a model. No access route,
// address, gate or building interior is inferred. The navigation graph is unchanged.
import {data,citySegments,cityFree,inBuilding,closestOn} from './city-network.js';
import {cityById} from './city-places.js';
import {walls} from './models/facade.js';
import {rankFrontages} from './models/frontage.js';
const buildingIds={school:867141367,market:384738291,theatre:377719863,ferry:37246474};
const ids=['school','market','bakery','theatre','square','cafe','park','ferry','coast','sunset'];
export function viewClear(a,b){const n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.35));for(let i=0;i<=n;i++){const t=i/n;if(inBuilding(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))return false}return true}
export function publicViewpoint(place){
 const f=data.buildings.find(b=>b.id===buildingIds[place.id]);
 if(!f)return {...place,lookX:place.featureX,lookZ:place.featureZ,lookY:1.32};
 let best=null;
 const height=f.height*data.scale,sides=rankFrontages(walls(f.points));
 for(let wIndex=0;wIndex<Math.min(4,sides.length);wIndex++){
  const w=sides[wIndex];if(w.len<2)continue;
  const p=w.at(.5,0,.12),out=w.at(.5,0,1),dx=out[0]-p[0],dz=out[2]-p[2],target=[p[0],p[2]];
  for(const s of citySegments){const q=closestOn([p[0]+dx*8,p[2]+dz*8],s.pa,s.pb),d=Math.hypot(q[0]-p[0],q[1]-p[2]);
   if(d<2||d>26||!cityFree(...q))continue;
   const cos=((q[0]-p[0])*dx+(q[1]-p[2])*dz)/(Math.hypot(dx,dz)*d);
   if(cos<.4||!viewClear(q,target))continue;
   const score=Math.abs(d-Math.max(6,Math.min(12,w.len*.37)))+5*(1-cos)+wIndex*.85;
   if(!best||score<best.score)best={score,x:q[0],z:q[1],lookX:target[0],lookZ:target[1],lookY:Math.min(3,height*.48)};
  }
 }
 return best?{...place,...best}:{...place,lookX:place.featureX,lookZ:place.featureZ,lookY:1.4};
}
let cached=null;
export function neighborhoodViews(){return cached??=ids.map(id=>publicViewpoint(cityById(id)))}
export function viewAngles(view,x,z){const dx=view.lookX-x,dz=view.lookZ-z,d=Math.hypot(dx,dz);return d>.1?{yaw:Math.atan2(dx,-dz),pitch:Math.max(-.17,Math.min(.30,Math.atan2(view.lookY-1.32,d)))}:null}
