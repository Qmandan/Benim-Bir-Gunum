import {facadeStyle,storefront,balconyDetails,windowDetails,exteriorTrim,facadeAccessories} from './exterior-details.js';
import {prism,box,withSurface} from '../../../engine/geometry.js';
import {ccw,walls,panel,facadeBlock,frameWindow,balcony,entrance,center} from './facade.js';
import {rankFrontages} from './frontage.js';
import {cityPlaces} from '../city-places.js';
const hubs=cityPlaces.filter(p=>['school','market','theatre','square','cafe','park','bakery','ferry'].includes(p.id));
export function detailedApartment(f,p){const [x,z]=center(p);return f.id%9===0||hubs.some(q=>Math.hypot(x-q.featureX,z-q.featureZ)<27)}
const glazing=['#496575','#6d8b92','#58727f','#3c5262'];
export function apartment(f,points,height){
 const p=ccw(points),id=f.id,design=facadeStyle(id),wall=design.wall,h=Math.max(1.4,height);
 prism(p,h,wall,id%3===0?'#a79a90':'#b8b6ad',true);
 const sides=rankFrontages(walls(p)),front=sides[0],style=id%4,rich=detailedApartment(f,p);
 for(const w of sides){
  if(w.len<1.65)continue;
  const main=w===front,detail=rich&&main&&w.len>2.7,bays=Math.min(main?(rich?4:3):(rich?3:2),Math.max(1,Math.floor(w.len/(main?2.05:2.6)))),floors=Math.max(1,Math.round(h/1.65)),step=h/floors;
  if(main){
   exteriorTrim(w,h,design,id,rich);
  }
  for(let floor=0;floor<floors;floor++){
   const y=floor*step,wh=Math.min(.89,step*.56),wy=y+step*.28;
   if(floor>0&&(main&&(rich||floor%2===0)||!main&&rich&&w.len>4&&floor%2===0))panel(w,.5,w.len-.07,y-.045,.075,'#e6e0d3',.024);
   for(let j=0;j<bays;j++){
    const u=(j+.5)/bays,ww=Math.min(main?1.14:.98,w.len/bays*.67),glass=glazing[(id+j+floor)%glazing.length];
    if(floor===0&&main&&j===0){if(rich)entrance(w,u,Math.min(1.12,w.len/bays*.8),0,Math.min(1.35,step*.88));else panel(w,u,w.len/bays*.88,.06,step-.12,'#eee9dc',.025,id%4===0?'facade-shop':'facade-window');continue}
    if(detail){
     if(floor===0&&j>0&&id%4===0&&w.len>4.5){storefront(w,u,Math.min(w.len/bays*.88,1.60),step,id+j);continue}
     // Distinct apartment archetypes: paired windows, shutters, door + balcony.
     const isBalcony=floor>0&&y+step*.18>1.68&&(style===0?j===bays-1:style===1?(id+j)%3===0:style===2?j===0:floor%2===0&&j===bays-1);
     if(isBalcony){
      panel(w,u,ww,y+step*.13,step*.77,'#e3ded2',.03);
      panel(w,u,ww*.78,y+step*.19,step*.65,glass,.048,'glass');
      const bw=Math.min(ww*1.4,w.len/bays*.9);balcony(w,u,bw,y+step*.17,style%2);balconyDetails(w,u,bw,y+step*.17,style,id+j);
     } else {
      frameWindow(w,u,ww,wy,wh,{frame:'#eae6db',glass,divider:true,shutter:style===3&&floor%2===0});windowDetails(w,u,ww,wy,wh,id+j+floor);if(floor>0)facadeAccessories(w,u,ww,y,step,id+j+floor);
     }
    }else{
     // Photo-derived architectural bays replace bare painted wall/window rectangles.
     // Maintain the exact source footprint; nearby detailed frontages still use true 3D balconies.
     const kind=floor===0&&main&&id%5===0?'facade-shop':floor===0?'facade-window':['facade-window','facade-balcony','facade-iron'][(style+j+Math.floor(floor/2))%3];
     if(w.len/bays>1.25)panel(w,u,w.len/bays*.93,y+.06,step-.12,'#f8f5ee',.026,kind);
     else panel(w,u,ww,wy,wh,'#ece9e1',.025,['window-clear','window-curtain','window-shutter'][(id+j+floor)%3]);
    }
   }
  }
 }
 if(rich&&h>3.2&&id%4===1){const [x,z]=center(p);withSurface('stone',()=>box(x,h,z,.55,.38,.58,'#b6b3a9'))}
}
