// Original Aegean-inspired modular facade kit, not a survey of private homes.
// All dimensions use the same projected units as the OSM model. No solids added.
import {surfaceQuad,withSurface,withDetail} from '../../../engine/geometry.js';
import {panel,facadeBlock,ledge,balcony} from './facade.js';
import {storefront} from './exterior-details.js';
export function architecturalBay(w,u,width,y,step,type,design,profile,id){
 const h=step*.66,ww=width*.70,base=y+step*.17;
 if(type==='facade-shop'&&y===0){storefront(w,u,width*.90,step,id);return;}
 const isBalcony=y>0&&(type==='facade-balcony'||type==='facade-iron');
 const openingY=isBalcony?y+.08:base,openingH=isBalcony?step*.83:h;
 // A dark recess, an independently textured window, and a physical sill.
 panel(w,u,ww*1.06,openingY-.035,openingH+.07,'#6c625a',.035,'stone');
 panel(w,u,ww,openingY,openingH,'#ffffff',.052,profile.window);
 withDetail(()=>ledge(w,u,ww*1.10,openingY-.045,.125,design.trim));
 if(isBalcony){
  // True projection and side return instead of painted railings.
  balcony(w,u,width*.92,y+.085,profile.rail);
 }else if(profile.variant===2&&y>0){
  panel(w,u,ww*.94,openingY+openingH*.80,openingH*.16,'#c9c4b6',.065,'shutter');
 }
}
export function architecturalRoof(walls,h,design,profile){
 // Keep the source roof plane; only an edge cap is added. This works for
 // concave outlines too: no bounding-box rooftop objects outside footprint.
 for(const w of walls){if(w.len<.8)continue;
  const a=w.at(.01,h,.015),b=w.at(.99,h,.015),c=w.at(.99,h+.18,.015),d=w.at(.01,h+.18,.015);
  const ai=w.at(.01,h+.18,-.055),bi=w.at(.99,h+.18,-.055);
  withSurface('stone',()=>{surfaceQuad(a,b,c,d,design.trim);surfaceQuad(d,c,bi,ai,profile.roof);});
 }
}
