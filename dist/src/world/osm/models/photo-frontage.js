// Original photographic bays + small real geometry: the atlas gives glass,
// curtains, shadows and flower pots while the slab/parapet has true depth.
// The OSM footprint is unchanged; these are representative buildings.
import {withDetail} from '../../../engine/geometry.js';
import {panel,facadeBlock,ledge} from './facade.js';
export const facadeBayType=(id,floor,bay,bays)=>{
 const pattern=id%5;
 if(floor===0)return id%4===0&&bay>0?'facade-shop':'facade-window';
 const balcony=pattern===0?bay===bays-1:pattern===1?bay%2===0:pattern===2?bay===0:pattern===3?(floor+bay)%3===0:floor%2===0;
 return balcony?(id%2?'facade-iron':'facade-balcony'):'facade-window';
};
export function photoBay(w,u,width,y,step,type,design,detail=false){
 const pad=Math.min(.08,step*.04),h=step-2*pad;
 const depth=.028,white='#ffffff';
 panel(w,u,width,y+pad,h,white,depth,type);
 if(!detail)return;
 if(type==='facade-shop'){
  facadeBlock(w,u,width*.94,y+h*.92,.065,.012,.24,design.accent,'awning');
  // Door sill grounded in the street, with a light stone threshold.
  withDetail(()=>ledge(w,u,width*.84,y+.075,.115,design.base));return;
 }
 if(type==='facade-balcony'||type==='facade-iron'){
  const bottom=y+pad+h*(type==='facade-iron'?.10:.055);
  facadeBlock(w,u,width*.92,bottom,.075,.012,.28,design.trim,'stone');
  // The photographed rail stays on the wall; a narrow return at both sides
  // adds parallax without a second rail across the photographed one.
  withDetail(()=>{for(const side of [-1,1])facadeBlock(w,u+side*width*.43/w.len,.043,bottom+.05,h*.37,.025,.28,design.accent,'steel')});
 }else{
  withDetail(()=>ledge(w,u,width*.71,y+pad+h*.225,.115,design.trim));
 }
}
