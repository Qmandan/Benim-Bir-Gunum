import {storefront} from '../exterior-details.js';
import {prism} from '../../../../engine/geometry.js';
import {panel,facadeBlock,entrance,sign,roofline,frameWindow} from '../facade.js';
// Multi-level parking over street-level market. Original design on GIS outline.
export function marketModel(p,h,sides){
 prism(p,h,'#b8c7aa','#a0ab96',true);roofline(p,h,'#d6e0c4');
 const front=sides[0],second=sides[1];
 for(const w of sides){
  if(w.len<1.8)continue;
  panel(w,.5,w.len*.98,.04,.21,'#9e9c8c',.029,'stone');
  for(let y=1.85;y<h-.6;y+=1.25){
   panel(w,.5,w.len*.965,y,.72,'#374841',.029);
   const n=Math.max(1,Math.ceil(w.len/2.6));
   for(let j=0;j<n;j++){
    const u=(j+.5)/n;
    facadeBlock(w,u,.20,y-.04,.79,.01,.075,'#cad9ba');
    panel(w,u,Math.min(1.8,w.len/n*.70),y+.12,.055,'#747b72',.047);
   }
   facadeBlock(w,.5,w.len*.98,y-.12,.12,.015,.12,'#b0c09d');
  }
  const bays=Math.max(1,Math.floor(w.len/2.2));
  for(let j=0;j<bays;j++){let u=(j+.5)/bays;if((w===front||w===second)&&j===Math.floor(bays/2))entrance(w,u,Math.min(1.9,w.len/bays*.9),.03,1.33);else if(w===front||w===second)storefront(w,u,Math.min(1.95,w.len/bays*.88),1.48,j);else frameWindow(w,u,Math.min(1.95,w.len/bays*.88),.14,1.05,{frame:'#d8d6c6',glass:'#54757d',divider:true})}
  facadeBlock(w,.5,w.len*.98,1.42,.17,.012,.18,'#d1ddbc');
  if(w===front||w===second)sign(w,'MMM MIGROS',.5,1.57,.52,'#ed7625','#c7d4b8');
 }
}
