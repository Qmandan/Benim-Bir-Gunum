// Public landmark models: original, approximate exteriors on source footprints.
import {prism,polygon,box,cyl,withOffset} from '../../../engine/geometry.js';
import {data,pointIn,inBuilding,cityFree,nearestSegment,isCity} from '../city-network.js';
import {cityById} from '../city-places.js';
import {ccw,walls,panel,sign,center} from './facade.js';
import {rankFrontages} from './frontage.js';
import {marketModel} from './public/market.js';
import {theatreModel} from './public/theatre.js';
import {schoolModel} from './public/school.js';
import {ferryModel} from './public/ferry.js';
import {makeParkLayout,drawParkLayout} from './public/park-cafe.js';
export const landmarkModels=new Map([[384738291,'market'],[377719863,'theatre'],[867141367,'school'],[37246474,'ferry']]);
const models={market:marketModel,theatre:theatreModel,school:schoolModel,ferry:ferryModel};
export function publicBuilding(f,points,height){
 const type=landmarkModels.get(f.id);if(!type)return false;
 const p=ccw(points),sides=rankFrontages(walls(p));models[type](p,height,sides);return true;
}
// Free-space checks protect the connected street corridor. Decorative fixtures
// deliberately do not change navigation or imply a precise café floor plan.
export function clearFixture(x,z,r=.4){
 if(!isCity(x,z))return false;
 for(const [dx,dz] of [[0,0],[r,0],[-r,0],[0,r],[0,-r],[r,r],[-r,r],[r,-r],[-r,-r]])if(!isCity(x+dx,z+dz)||inBuilding(x+dx,z+dz)||cityFree(x+dx,z+dz))return false;
 const n=nearestSegment(x,z,true);return !n||n.d>n.s.width/2+r;
}
export function findFixture(x,z,r=1,max=9){
 for(let d=0;d<=max;d+=.65)for(let i=0;i<12;i++){const a=i*Math.PI/6,p=[x+Math.cos(a)*d,z+Math.sin(a)*d];if(clearFixture(...p,r))return p}return null;
}
export function parkLayout(){return makeParkLayout(data,cityById('cafe'),clearFixture)}
export function cafeAndPlayground(placements=parkLayout()){
 drawParkLayout(placements);
 // A decorative bakery sign at the public POI vicinity, not an identified residence.
 const b=cityById('bakery'),q=findFixture(b.featureX,b.featureZ,.5,7);
 if(q){box(q[0],.03,q[1],.09,1.1,.09,'#8e7661');const s=walls([[q[0]-.44,q[1]-.1],[q[0]+.44,q[1]-.1],[q[0]+.44,q[1]+.1],[q[0]-.44,q[1]+.1]])[0];sign(s,'ULUOGLU',.5,.81,.28,'#fff0d0','#895a4d')}
}
