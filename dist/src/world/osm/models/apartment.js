import {prism} from '../../../engine/geometry.js';
import {ccw,walls,panel,glazed,ledge,roofline} from './facade.js';
const palette=['#d6bda4','#b7c5c7','#e5d4b8','#d1c5bf','#c6a391','#dddcd1','#b9c5ae','#d7b4a3'];
const glass=['#45626e','#799398','#5b727d','#344e5e'];
export function apartment(f,points,height){
 const p=ccw(points),id=f.id,wall=palette[id%palette.length],h=Math.max(1.4,height);
 prism(p,h,wall,id%3===0?'#9f9088':'#b8b6ad',true);
 const sides=walls(p),front=[...sides].sort((a,b)=>b.len-a.len)[0];
 for(const w of sides){
  if(w.len<1.75)continue;
  const bays=Math.min(w===front?3:2,Math.max(1,Math.floor(w.len/2.5))),floors=Math.max(1,Math.round(h/1.65)),step=h/floors;
  // Ground-floor stone plinth, recessed door and alternating glazing.
  if(w===front)panel(w,.5,w.len-.08,.03,Math.min(.36,step*.24),'#aaa398',.025,'stone');
  for(let floor=0;floor<floors;floor++){
   const y=floor*step,wh=Math.min(.84,step*.54);
   if(floor>0&&w===front&&floor%2===0)panel(w,.5,w.len-.06,y-.05,.09,'#e4dfd3');
   // Alternate façade variation by footprint ID, not by personal property details.
   for(let j=0;j<bays;j++){
    const u=(j+.5)/bays,ww=Math.min(.97,w.len/bays*.57);
    if(floor===0&&w===front&&j===0){
     panel(w,u,Math.min(1,w.len/bays*.7),.04,Math.min(1.25,step*.88),'#46565b',.025,'glass');
     panel(w,u,.08,.32,.48,'#c9bda6',.052);continue;
    }
    if(w===front) {panel(w,u,ww,y+step*.31,wh,'#eae7dd');panel(w,u,ww*.80,y+step*.36,wh*.82,glass[(id+j+floor)%glass.length],.045,'glass')}
    else panel(w,u,ww,y+step*.31,wh,glass[(id+j+floor)%glass.length],.025,'glass');
    if(w===front&&floor>0&&(id+j)%4===0){
     const bw=ww*1.3;ledge(w,u,bw,y+step*.22,.3,'#d3cbbf');
     panel(w,u,bw,y+step*.22,.37,id%2?'#86999f':'#b5b8b1',.30);
    }
   }
  }
 }
}
