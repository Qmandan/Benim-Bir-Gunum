import {prism} from '../../../../engine/geometry.js';
import {panel,frameWindow,facadeBlock,entrance,sign,roofline} from '../facade.js';
// Fictionalized public-facing school exterior, not its access/security layout.
export function schoolModel(p,h,sides){
 const height=Math.max(3.3,h);prism(p,height,'#e1d0ae','#a59a8b',true);roofline(p,height);
 for(const w of sides){
  if(w.len<1.5)continue;
  panel(w,.5,w.len*.95,.035,.30,'#a6a194',.025,'stone');
  if(w===sides[0])panel(w,.5,w.len*.97,.32,.095,'#b9a98d',.03,'brick');
  const n=Math.max(1,Math.min(12,Math.floor(w.len/1.7))),floors=Math.max(2,Math.round(height/1.56)),step=height/floors;
  for(let row=0;row<floors;row++)for(let j=0;j<n;j++){
   const u=(j+.5)/n;
   if(row===0&&w===sides[0]&&j===Math.floor(n/2)){entrance(w,u,Math.min(1.6,w.len/n*.9),0,1.36);continue}
   frameWindow(w,u,Math.min(1.22,w.len/n*.78),row*step+.44,.76,{frame:'#eeece3',glass:'#65828a',divider:true});
  }
  if(w===sides[0])for(let j=0;j<n;j+=3){const u=(j+.5)/n;panel(w,u,.07,.32,Math.max(.7,height-.48),'#a69e88',.051,'steel');}
  for(let row=1;row<floors;row++)facadeBlock(w,.5,w.len*.97,row*step-.06,.12,.015,.08,'#afaa91');
 }
 for(const w of sides.slice(0,2))if(w.len>3.4)sign(w,'RESITPASA ILKOKULU',.5,height-.52,.47,'#fbf4df','#3a6674');
}
