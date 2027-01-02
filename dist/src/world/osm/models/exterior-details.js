// Original, representative Aegean street architecture. No exact storefront or
// private address is inferred from OSM geometry.
import {panel,facadeBlock,sign,frameWindow} from './facade.js';
export function facadeStyle(id){
 const variants=[
  {wall:'#d1c5b2',trim:'#f1e9d9',base:'#aaa295',accent:'#a9957b',kind:'stone'},
  {wall:'#b9c5c6',trim:'#e3e6e0',base:'#939c9c',accent:'#7296a0',kind:'tile'},
  {wall:'#e2cdb3',trim:'#e9dfcd',base:'#ab9e8e',accent:'#b87e61',kind:'brick'},
  {wall:'#d4d2c4',trim:'#f0ece2',base:'#a7a79e',accent:'#9a9f8e',kind:'stone'},
  {wall:'#c3ad9a',trim:'#e8ded1',base:'#948478',accent:'#876557',kind:'brick'},
  {wall:'#d7ddce',trim:'#f3eee1',base:'#9fa8a0',accent:'#80927c',kind:'tile'}
 ];return variants[id%variants.length];
}
export function storefront(w,u,width,step,id){
 const h=Math.min(1.25,step*.80),base=.07,accent=['#566c65','#996e57','#5e7487','#8b8264'][id%4];
 panel(w,u,width,base,h,'#c8c3ae',.032,'stone');
 panel(w,u,width*.88,base+.07,h*.83,'#3e565b',.049,'glass');
 // Display shelves, products and warm interior tone in the glass frontage.
 for(let n=0;n<2;n++)panel(w,u,width*.77,base+.23+n*.32,.045,'#b39a77',.061);
 for(let n=0;n<4;n++){const v=u+(n-1.5)*width*.18/w.len;panel(w,v,width*.10,base+.28,.20+(n%2)*.07,['#c5a75f','#c77959','#bfd4b7','#e4dbbc'][n],.063)}
 panel(w,u,width*.045,base+.07,h*.83,'#d6d4c8',.07);
 facadeBlock(w,u,width*1.04,base+h+.02,.07,.01,.28,accent);
 // Scalloped fascia rendered as a color strip rather than heavy geometry.
 panel(w,u,width*1.04,base+h-.02,.12,accent,.29,'awning');
}
export function balconyDetails(w,u,width,y,style,id){
 if((id+Math.floor(y*9))%3!==0)return;
 const side=id%2===0?-.31:.31, v=u+side*width/w.len;
 facadeBlock(w,v,.16,y+.03,.14,.23,.40,'#a77553','stone');
 for(let i=0;i<3;i++)panel(w,v+(i-1)*.055/w.len,.07,y+.14,.12+(i%2)*.06,['#5c834e','#7e9a5d','#416e47'][i],.402,'foliage');
 panel(w,v,.07,y+.26,.06,id%2?'#dca6a2':'#e4ca81',.405);
}
export function windowDetails(w,u,width,y,h,id){
 // Roller-blind band or curtains, avoiding an unrealistic all-identical facade.
 if(id%3===0)panel(w,u,width*.77,y+h*.65,h*.19,'#d4cbb6',.073,'shutter');
 else if(id%3===1){for(const side of [-1,1])panel(w,u+side*width*.29/w.len,width*.12,y+.08,h*.73,'#ded8c8',.055,'textile')}
}
export function exteriorTrim(w,h,style,id,rich){
 panel(w,.5,w.len*.98,.035,.29,style.base,.026,style.kind==='brick'?'brick':'stone');
 if(!rich)return;
 if(style.kind==='tile'||style.kind==='brick')panel(w,.09,w.len*.11,.33,Math.max(.25,h-.46),style.accent,.022,style.kind);
 facadeBlock(w,.5,w.len*.97,h-.10,.10,.008,.115,style.trim,'stone');
 if(id%5===0&&w.len>4){
  // Small gutter/downpipe and meter housing.
  panel(w,.94,.066,.28,h-.34,'#747c77',.057,'steel');
  facadeBlock(w,.90,.20,.46,.24,.015,.09,'#b2b0a5','steel');
 }
}

// Locally typical small fittings, spaced procedurally rather than mapped to residences.
export function facadeAccessories(w,u,width,y,step,id){
 if(id%5===0&&w.len>3.2){
  const a=u+width*.42/w.len;
  facadeBlock(w,a,.31,y+step*.15,.19,.016,.13,'#e1ded2','paint');
  panel(w,a,.24,y+step*.15+.032,.13,'#778483',.138,'shutter');
 }
 if(id%7===0&&w.len>3.2){
  const a=u-width*.21/w.len;
  panel(w,a,.028,y+step*.76,.18,'#7d8079',.076,'steel');
 }
}
