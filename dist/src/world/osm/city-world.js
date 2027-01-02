import {buildStreetFurniture} from './models/street-furniture.js';
import {buildRoadDetails} from './models/road-details.js';
import {buildCrossings} from '../life/traffic.js';
import {box,polygon,strip,withSurface} from '../../engine/geometry.js';
import {data,citySegments,cityBounds} from './city-network.js';
import {apartment} from './models/apartment.js';
import {publicBuilding,cafeAndPlayground,parkLayout} from './models/landmarks.js';
import {parkTrees,streetDetails} from './models/streetscape.js';
export function clipPolygon(p,b=cityBounds){
 const [l,r,t,bot]=b;
 for(const [axis,val,sign] of [[0,l,1],[0,r,-1],[1,t,1],[1,bot,-1]]){let result=[];for(let i=0;i<p.length;i++){let a=p[i],c=p[(i+1)%p.length],aa=(a[axis]-val)*sign>=0,cc=(c[axis]-val)*sign>=0;if(aa)result.push(a);if(aa!==cc){let u=(val-a[axis])/(c[axis]-a[axis]);result.push([a[0]+u*(c[0]-a[0]),a[1]+u*(c[1]-a[1])])}}p=result;if(!p.length)break}
 return p;
}
const coast=data.coast.reduce((a,p)=>a.length?[...a,...p.slice(1)]:p,[]);
export const land=clipPolygon([...coast,[coast.at(-1)[0],-1000],[coast[0][0],-1000]]);
const [l,r,t,b]=cityBounds;
export function buildCity(){
 // Actual coastline geometry, with simplified flat terrain elevation.
 withSurface('water',()=>box((l+r)/2,-.45,(t+b)/2,r-l,.3,b-t,'#5da4bd'));
 for(let x=l;x<r;x+=20)for(let z=t;z<b;z+=20){let p=clipPolygon(land,[x,Math.min(x+20,r),z,Math.min(z+20,b)]);if(p.length>=3)withSurface('earth',()=>polygon(p,-.08,'#c9c6b4'))}
 for(const p of data.parks){const poly=clipPolygon(p.points);if(poly.length>=3)withSurface('grass',()=>polygon(poly,.005,p.kind==='pitch'?'#8fba8b':'#a0bc87'))}
 for(const w of data.water){if(Array.isArray(w)){const p=clipPolygon(w);if(p.length>=3)withSurface('water',()=>polygon(p,.012,'#56a9bd'))}else for(let i=1;i<w.line.length;i++)withSurface('water',()=>strip(w.line[i-1],w.line[i],w.width*data.scale,.015,'#58a8bd'))}
 // Road, cycle and pedestrian paths from the source data; widths are estimates.
 for(const s of citySegments){
  let path=['footway','path','steps','pedestrian'].includes(s.road.kind);
  withSurface('paving',()=>strip(s.pa,s.pb,s.width+.85,.029,path?'#d7d0bc':'#ddd5cb'));
  withSurface(path?'paving':'asphalt',()=>strip(s.pa,s.pb,s.width,.045,path?'#c5bba5':s.road.kind==='cycleway'?'#598ca3':'#85898a'));
  if(['primary','secondary','tertiary','primary_link'].includes(s.road.kind)&&s.cost>4){let n=Math.ceil(s.cost/4);for(let i=0;i<n;i++){let a=i/n,b=Math.min(1,a+0.4/n);strip([s.pa[0]+(s.pb[0]-s.pa[0])*a,s.pa[1]+(s.pb[1]-s.pa[1])*a],[s.pa[0]+(s.pb[0]-s.pa[0])*b,s.pa[1]+(s.pb[1]-s.pa[1])*b],.07,.058,'#e5e2cc')}}
 }
 buildCrossings();buildRoadDetails();
 for(const way of data.tram)for(let i=1;i<way.length;i++){let a=way[i-1],b=way[i];if(a[0]>=l&&a[0]<=r&&a[1]>=t&&a[1]<=cityBounds[3]&&b[0]>=l&&b[0]<=r&&b[1]>=t&&b[1]<=cityBounds[3]){const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;for(const side of [-1,1]){const o=.31*side,x=-dz/len*o,z=dx/len*o;withSurface('steel',()=>strip([a[0]+x,a[1]+z],[b[0]+x,b[1]+z],.055,.063,'#858d8e'))}}}
 // Source footprints retained, independent architectural model modules.
 for(const f of data.buildings){const p=clipPolygon(f.points);if(p.length<3)continue;const h=f.height*data.scale;if(!publicBuilding(f,p,h))apartment(f,p,h)}
 const fixtures=parkLayout();streetDetails(fixtures);parkTrees(fixtures);cafeAndPlayground(fixtures);buildStreetFurniture(fixtures);
}
