import {prism,polygon,surfaceQuad,withSurface} from '../../../../engine/geometry.js';
import {panel,facadeBlock,entrance,sign,roofline,center} from '../facade.js';
// Retractable-roof inspired ribbed canopy; not an exact structural plan.
export function theatreModel(p,h,sides){
 const height=Math.min(5.2,Math.max(3.4,h*.67));prism(p,height,'#d8d9d4','#b7bbb8',true);
 const c=center(p);
 withSurface('canopy',()=>{for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];const q=[c[0]+(a[0]-c[0])*.66,c[1]+(a[1]-c[1])*.66],r=[c[0]+(b[0]-c[0])*.66,c[1]+(b[1]-c[1])*.66];surfaceQuad([a[0],height,a[1]],[b[0],height,b[1]],[r[0],height+.68,r[1]],[q[0],height+.68,q[1]],'#c9d5d6',.90+i%2*.13)}})
 withSurface('canopy',()=>polygon(p.map(a=>[c[0]+(a[0]-c[0])*.66,c[1]+(a[1]-c[1])*.66]),height+.68,'#d0d7d5'));
 for(const w of sides){
  if(w.len<1.0)continue;
  panel(w,.5,w.len*.96,.13,Math.min(1.65,height*.45),'#47616a',.03,'glass');
  const n=Math.max(1,Math.floor(w.len/1.4));
  for(let j=0;j<n;j++)facadeBlock(w,(j+.5)/n,.10,.09,1.76,.01,.095,'#9da7aa');
  facadeBlock(w,.5,w.len*.96,1.88,.17,.012,.22,'#7c878a');
  panel(w,.5,w.len*.92,2.21,height-2.44,'#dadfdb',.027,'plaster');
  facadeBlock(w,.5,w.len*.98,height-.18,.19,.01,.13,'#6c7a7c');
 }
 for(const w of sides.slice(0,2)){if(w.len<4)continue;entrance(w,.5,Math.min(3.2,w.len*.48),0,1.74);sign(w,'SUAT TASER',.5,2.15,.58,'#fff3d9','#675348');facadeBlock(w,.5,w.len*.78,1.94,.13,.015,.42,'#b2bab6')}
}
