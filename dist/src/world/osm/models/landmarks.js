// Public landmark models: original, approximate exteriors on source footprints.
import {prism,polygon,box,cyl,withOffset} from '../../../engine/geometry.js';
import {data,pointIn,inBuilding,cityFree,nearestSegment,isCity} from '../city-network.js';
import {cityById} from '../city-places.js';
import {ccw,walls,panel,glazed,ledge,roofline,sign,center} from './facade.js';
export const landmarkModels=new Map([[384738291,'market'],[377719863,'theatre'],[867141367,'school'],[37246474,'ferry']]);
function broadSides(p){return walls(p).sort((a,b)=>b.len-a.len)}
export function publicBuilding(f,points,height){
 const type=landmarkModels.get(f.id);if(!type)return false;
 const p=ccw(points),h=type==='school'?Math.max(3,height):type==='ferry'?Math.min(3.4,height):Math.max(3,height),sides=broadSides(p);
 const cols={market:'#c1c5a1',theatre:'#d7bf9d',school:'#e5cba1',ferry:'#e4dfd3'};
 prism(p,h,cols[type],type==='theatre'?'#867a70':'#b7b5a6',true);roofline(p,h);
 for(const w of sides){
  if(w.len<1.8)continue;
  if(type==='market'){
   for(let y=1.7;y<h-.4;y+=1.25){panel(w,.5,w.len*.94,y,.65,'#6a7472');const n=Math.ceil(w.len/3);for(let i=0;i<n;i++)panel(w,(i+.5)/n,.19,y,.65,'#c1c5a1',.05)}
   panel(w,.5,w.len*.94,.12,1.17,'#54737b',.025,'glass');panel(w,.5,w.len*.94,1.29,.35,'#c76b35');
  } else if(type==='theatre'){
   panel(w,.5,w.len*.9,.12,1.7,'#586a6d',.025,'glass');panel(w,.5,w.len*.91,1.82,.38,'#8d674c');
   for(let j=0;j<Math.floor(w.len/1.45);j++)panel(w,(j+.5)/Math.floor(w.len/1.45),.10,.12,1.7,'#bea98e',.05);
  }else{
   const n=Math.min(12,Math.max(1,Math.floor(w.len/1.7)));
   for(let y=.45;y<h-.6;y+=1.4)for(let j=0;j<n;j++)glazed(w,(j+.5)/n,Math.min(.96,w.len/n*.65),y,.8,'#f4e6cf','#64828a');
   panel(w,.5,w.len*.96,.04,.22,'#a49d91');
  }
 }
 const main=sides[0];
 if(type==='market'){sign(main,'MMM MIGROS',.5,1.28,.53,'#fff1e0','#c46632');}
 if(type==='theatre'){sign(main,'SUAT TASER',.5,2.18,.82,'#fff3dc','#69534b');}
 if(type==='school'){sign(main,'RESITPASA ILKOKULU',.5,h-.65,.55,'#fdf6e8','#4b777d');}
 if(type==='ferry'){sign(main,'BOSTANLI ISKELE',.5,h-.66,.54,'#fdf6e8','#377381');}
 return true;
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
export function cafeAndPlayground(){
 const c=cityById('cafe'),p=findFixture(c.featureX,c.featureZ,2.2,9);
 if(p){const [x,z]=p;withOffset(x,0,z,()=>{
  const poly=[[-1.65,-1.2],[1.65,-1.2],[1.65,1.2],[-1.65,1.2]];
  prism(poly,1.6,'#657e7e','#9d7655');
  for(const w of walls(poly)){panel(w,.5,w.len*.9,.13,1.15,'#8eb7bc',.025,'glass');for(let j=1;j<4;j++)panel(w,j/4,.07,.13,1.15,'#795b45',.05)}
  sign(walls(poly)[0],'PARK KAFE',.5,1.29,.27,'#fff1d2','#755339');
  box(0,1.6,0,3.8,.15,2.9,'#a47d55');
 });}
 const play=data.parks.find(p=>p.id===484830904);if(play){const [x,z]=center(play.points);const q=findFixture(x,z,.9,4);if(q){withOffset(...[q[0],0,q[1]],()=>{
  box(0,.06,0,1.45,.1,1.25,'#d99c76');
  for(const a of [-.48,.48])for(const b of [-.4,.4])box(a,.12,b,.09,1.05,.09,'#537c9b');
  box(0,.86,0,1.1,.12,.9,'#e3b74d');box(0,1.17,0,1.35,.12,1.14,'#c97864');
  for(let i=0;i<5;i++)box(0,.17+i*.14,.58+i*.16,.52,.1,.21,'#80a4ba');
 });}}
 if(p){for(const dx of [-3.1,3.1]){const q=[p[0]+dx,p[1]];if(clearFixture(...q,1)){cyl(q[0],.05,q[1],.36,.08,'#aa8e6f');cyl(q[0],.13,q[1],.04,1.5,'#88755f');cyl(q[0],1.63,q[1],.84,.26,'#ead16c',.12);}}}
 // A decorative bakery sign at the public POI vicinity, not an identified residence.
 const b=cityById('bakery'),q=findFixture(b.featureX,b.featureZ,.5,7);
 if(q){box(q[0],.03,q[1],.09,1.1,.09,'#8e7661');const s=walls([[q[0]-.44,q[1]-.1],[q[0]+.44,q[1]-.1],[q[0]+.44,q[1]+.1],[q[0]-.44,q[1]+.1]])[0];sign(s,'ULUOGLU',.5,.81,.28,'#fff0d0','#895a4d')}
}
