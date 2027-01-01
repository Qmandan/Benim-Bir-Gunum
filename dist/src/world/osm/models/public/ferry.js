import {prism} from '../../../../engine/geometry.js';
import {panel,frameWindow,entrance,facadeBlock,sign,roofline} from '../facade.js';
export function ferryModel(p,h,sides){
 const height=Math.min(3.3,Math.max(2.8,h));prism(p,height,'#e2ddd3','#a2b0b4',true);
 for(const w of sides){
  if(w.len<1.4)continue;
  const n=Math.max(1,Math.floor(w.len/1.6));for(let j=0;j<n;j++)frameWindow(w,(j+.5)/n,Math.min(1.22,w.len/n*.84),.48,1.05,{frame:'#e6e9e5',glass:'#60818b'});
  facadeBlock(w,.5,w.len*.96,1.75,.15,.015,.22,'#3d7e99');
  panel(w,.5,w.len*.97,.06,.18,'#929a98',.03,'stone');
 }
 for(const w of sides.slice(0,2))if(w.len>3){entrance(w,.5,1.5,0,1.52);sign(w,'BOSTANLI ISKELE',.5,2.0,.54,'#fdf6e8','#36748e')}
}
