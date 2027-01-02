import {facadeStyle,exteriorTrim,facadeAccessories} from './exterior-details.js';
import {prism,box,withSurface,withDetail} from '../../../engine/geometry.js';
import {ccw,walls,panel,entrance,center} from './facade.js';
import {rankFrontages} from './frontage.js';
import {photoBay,facadeBayType} from './photo-frontage.js';
import {architectureProfile} from './architecture-plan.js';
import {architecturalBay,architecturalRoof} from './architecture-detail.js';
import {cityPlaces} from '../city-places.js';
const hubs=cityPlaces.filter(p=>['school','market','theatre','square','cafe','park','bakery','ferry'].includes(p.id));
export function detailedApartment(f,p){const [x,z]=center(p);return f.id%9===0||hubs.some(q=>Math.hypot(x-q.featureX,z-q.featureZ)<27)}
export function apartment(f,points,height){
 const p=ccw(points),id=f.id,design=facadeStyle(id),wall=design.wall,h=Math.max(1.4,height),profile=architectureProfile(id);
 prism(p,h,wall,id%3===0?'#a79a90':'#b8b6ad',true);
 const sides=rankFrontages(walls(p)),front=sides[0],rich=detailedApartment(f,p);
 for(const w of sides){
  if(w.len<1.65)continue;
  const main=w===front,detail=rich&&main&&w.len>2.7,bays=Math.min(main?(rich?5:3):(rich?3:2),Math.max(1,Math.floor(w.len/(main?(rich?1.95:2.05):2.6)))),floors=Math.max(1,Math.round(h/1.65)),step=h/floors;
  if(main&&(rich||profile.detail)){
   exteriorTrim(w,h,design,id,rich);
  }
  for(let floor=0;floor<floors;floor++){
   const y=floor*step;
   const realBay=Array.from({length:bays},(_,j)=>j).find(j=>facadeBayType(id,floor,j,bays).includes('balcony')||facadeBayType(id,floor,j,bays).includes('iron'))??Math.floor(bays/2);
   // Low-detail atlas bays already contain floor bands: do not draw duplicate distant trim.
   if(floor>0&&rich&&(main||w.len>4&&floor%2===0))panel(w,.5,w.len-.07,y-.045,.075,'#e6e0d3',.024);
   for(let j=0;j<bays;j++){
    const u=(j+.5)/bays,ww=Math.min(1.65,w.len/bays*.92);
    if(floor===0&&main&&j===0){if(rich)entrance(w,u,Math.min(1.12,w.len/bays*.8),0,Math.min(1.35,step*.88));else panel(w,u,w.len/bays*.88,.06,step-.12,'#eee9dc',.025,id%4===0?'facade-shop':'facade-window');continue}
    const kind=facadeBayType(id,floor,j,bays);
    // Use the photographic atlas on the close frontages as well as side walls.
    // True ledges and slab returns are restricted to important near buildings.
    if(profile.detail&&main&&w.len>2.7&&j===realBay)architecturalBay(w,u,w.len/bays*.91,y,step,kind,design,profile,id+j);
    else photoBay(w,u,w.len/bays*(main?.91:.88),y,step,kind,design,detail);
    if(detail&&floor>0&&kind==='facade-window')withDetail(()=>facadeAccessories(w,u,ww,y,step,id+j+floor));

   }
  }
 }
 if(profile.detail)architecturalRoof(sides,h,design,profile);
 if(rich&&h>3.2&&id%4===1){const [x,z]=center(p);withSurface('stone',()=>box(x,h,z,.55,.38,.58,'#b6b3a9'))}
}
