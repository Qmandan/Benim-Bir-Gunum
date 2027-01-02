import {prism} from '../../../../engine/geometry.js';
import {panel,frameWindow,facadeBlock,sign,roofline} from '../facade.js';
// Public-facing texture and color character only; fictionalized architecture.
export function schoolModel(p,h,sides){
 const height=Math.max(3.3,h);prism(p,height,'#c9bfa6','#8c857b',true);
 roofline(p,height,'#ebe0c8');
 for(const w of sides){
  if(w.len<1.5)continue;
  // Continuous ashlar stone on the street-facing elevation.
  panel(w,.5,w.len*.994,.01,height-.035,'#d4c7af',.012,'ashlar');
  panel(w,.5,w.len*.98,.035,.29,'#a29a87',.023,'stone');
  const n=Math.max(1,Math.min(12,Math.floor(w.len/1.7))),floors=Math.max(2,Math.round(height/1.56)),step=height/floors;
  for(let row=0;row<floors;row++)for(let j=0;j<n;j++){
   const u=(j+.5)/n,ww=Math.min(1.13,w.len/n*.74),y=row*step+.35,wh=Math.min(.91,step*.59);
   // Deep stone surround, blue joinery, shaded sill and upper lintel.
   panel(w,u,ww*1.11,y-.035,wh+.08,'#e2d5bb',.028,'ashlar');
   frameWindow(w,u,ww,y,wh,{frame:'#47758b',glass:'#648899',divider:true});
   facadeBlock(w,u,ww*1.08,y+wh+.026,.065,.019,.105,'#c5b99e','ashlar');
   panel(w,u,ww*.80,y+wh*.59,.027,'#47758b',.073);
  }
  for(let row=1;row<floors;row++)facadeBlock(w,.5,w.len*.97,row*step-.06,.12,.015,.093,'#c2b59b','ashlar');
 }
 for(const w of sides.slice(0,2))if(w.len>3.4)sign(w,'MUSTAFA RESIT PASA',.5,height-.35,.32,'#fbf4df','#3a6674');
}
