// Shared facade primitives. Coordinates are projected game metres.
import {prism,polygon,surfaceQuad,withSurface,withFrontFacing} from '../../../engine/geometry.js';
export const area=p=>p.reduce((v,a,i)=>{const b=p[(i+1)%p.length];return v+a[0]*b[1]-b[0]*a[1]},0)/2;
export const ccw=p=>area(p)<0?[...p].reverse():p;
export const center=p=>[p.reduce((n,v)=>n+v[0],0)/p.length,p.reduce((n,v)=>n+v[1],0)/p.length];
export function walls(points){
 const p=ccw(points);
 return p.map((a,i)=>{const b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);return {a,b,len,at:(u,y,d=.025)=>[a[0]+dx*u+dz/len*d,y,a[1]+dz*u-dx/len*d]}}).filter(w=>w.len>.12);
}
export function panel(w,u,width,y,h,color,depth=.025,material='plain'){
 let t=width/w.len/2;withSurface(material,()=>withFrontFacing(()=>surfaceQuad(w.at(u-t,y,depth),w.at(u+t,y,depth),w.at(u+t,y+h,depth),w.at(u-t,y+h,depth),color)));
}
export function ledge(w,u,width,y,depth,col){
 const t=width/w.len/2,a=w.at(u-t,y,.018),b=w.at(u+t,y,.018),c=w.at(u+t,y,depth),d=w.at(u-t,y,depth);
 surfaceQuad(a,b,c,d,col);
 surfaceQuad(d,c,w.at(u+t,y-.09,depth),w.at(u-t,y-.09,depth),'#877e73');
}
export function glazed(w,u,width,y,h,frame='#f1eee3',glass='#526a78'){
 panel(w,u,width,y,h,frame,.026);
 panel(w,u,width*.83,y+h*.09,h*.82,glass,.045,'glass');
 panel(w,u,width*.055,y+h*.09,h*.82,frame,.064);
}
export function roofline(p,h,color='#dedbd1'){
 for(const w of walls(p))if(w.len>.5)panel(w,.5,w.len,h-.13,.15,color,.035);
}
// Original block letter geometry, not fonts or trademarks from third-party assets.
const FONT={
 A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],G:['01111','10000','10000','10111','10001','10001','01111'],I:['11111','00100','00100','00100','00100','00100','11111'],K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10101','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],R:['11110','10001','10001','11110','10100','10010','10001'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],Y:['10001','10001','01010','00100','00100','00100','00100'],H:['10001','10001','10001','11111','10001','10001','10001'],N:['10001','11001','11001','10101','10011','10011','10001'],D:['11110','10001','10001','10001','10001','10001','11110'],
 '0':['01110','10001','10011','10101','11001','10001','01110'],'1':['00100','01100','00100','00100','00100','00100','01110'],'2':['01110','10001','00001','00010','00100','01000','11111'],'3':['11110','00001','00001','01110','00001','00001','11110'],'4':['00010','00110','01010','10010','11111','00010','00010'],'5':['11111','10000','10000','11110','00001','00001','11110'],'6':['01110','10000','10000','11110','10001','10001','01110'],'7':['11111','00001','00010','00100','01000','01000','01000'],'8':['01110','10001','10001','01110','10001','10001','01110'],'9':['01110','10001','10001','01111','00001','00001','01110'],
 V:['10001','10001','10001','10001','10001','01010','00100'],Z:['11111','00001','00010','00100','01000','10000','11111'],J:['00111','00010','00010','00010','00010','10010','01100'],'/':['00001','00001','00010','00100','01000','10000','10000'],'.':['00000','00000','00000','00000','00000','00110','00110'],'-':['00000','00000','00000','01110','00000','00000','00000']
};
export function sign(w,text,u,y,h,ink='#fff8e8',background='#355e69'){
 const unit=Math.min(h/9,w.len*.86/(text.length*6+1)),width=unit*(text.length*6+1);
 panel(w,u,width,y,unit*9,background,.08);
 const start=u-width/2/w.len+unit/w.len;
 [...text].forEach((c,i)=>FONT[c]?.forEach((row,j)=>{for(let k=0;k<5;k++){if(row[k]!=='1')continue;let n=k;while(n+1<5&&row[n+1]==='1')n++;panel(w,start+(i*6+(k+n+1)/2)*unit/w.len,(n-k+1)*unit*.94,y+(7-j)*unit,unit*.9,ink,.095);k=n}}));
}

// Oriented solid details: local facade coordinate, independent of building bearing.
export function facadeBlock(w,u,width,y,h,inner,outer,color,material='plain'){
 const t=width/w.len/2;
 const a=w.at(u-t,y,inner),b=w.at(u+t,y,inner),c=w.at(u+t,y,outer),d=w.at(u-t,y,outer);
 const A=w.at(u-t,y+h,inner),B=w.at(u+t,y+h,inner),C=w.at(u+t,y+h,outer),D=w.at(u-t,y+h,outer);
 withSurface(material,()=>{surfaceQuad(a,b,c,d,color,.75);surfaceQuad(A,D,C,B,color,1.05);surfaceQuad(d,c,C,D,color,.94);surfaceQuad(a,d,D,A,color,.83);surfaceQuad(c,b,B,C,color,.84);});
}
export function frameWindow(w,u,width,y,h,{frame='#e5e1d7',glass='#567a89',divider=true,shutter=false}={}){
 panel(w,u,width,y,h,'#82786e',.022);
 panel(w,u,width*.94,y+.035,h-.07,frame,.037);
 panel(w,u,width*.79,y+.075,h-.15,glass,.052,'glass');
 if(divider)panel(w,u,width*.045,y+.075,h-.15,frame,.067);
 if(shutter)panel(w,u,width*.79,y+h*.70,h*.21,'#b8b4a6',.075,'roof');
 facadeBlock(w,u,width*1.07,y-.035,.055,.018,.095,'#d5d0c4','stone');
}
export function balcony(w,u,width,y,style=0){
 const d=.45;
 facadeBlock(w,u,width,y-.085,.105,.012,d,'#d5c9b9','stone');
 if(style===0){
  panel(w,u,width,y+.015,.35,'#879ea5',d-.015,'glass');
  facadeBlock(w,u,width,y+.38,.05,d-.05,d+.015,'#59656a');
  for(let k of [-.46,.0,.46])panel(w,u+k*width/w.len,.035,y+.02,.38,'#5f6b70',d+.004);
 }else{
  panel(w,u,width,y+.02,.17,'#d7cec1',d-.01,'plaster');
  panel(w,u,width,y+.38,.043,'#5c6668',d+.004);
  for(let k=0;k<5;k++)panel(w,u+((k+.5)/5-.5)*width/w.len,.032,y+.15,.25,'#5c6668',d+.009);
 }
 // Solid side rail panels provide depth at oblique angles.
 for(const side of [-1,1]){const t=u+side*width/2/w.len;surfaceQuad(w.at(t,y+.02,.03),w.at(t,y+.02,d),w.at(t,y+.37,d),w.at(t,y+.37,.03),'#b5b6ad',.92)}
}
export function entrance(w,u,width,y=0,h=1.34){
 panel(w,u,width,y+.025,h,'#bdb4a6',.035,'stone');
 panel(w,u,width*.81,y+.06,h-.1,'#475f68',.058,'glass');
 panel(w,u,.035,y+.06,h-.1,'#cec8b9',.075);
 panel(w,u+width*.10/w.len,.055,y+.5,.28,'#d6c2a1',.084);
 facadeBlock(w,u,width*1.22,y+h+.02,.085,.01,.34,'#cbbcb0','stone');
}
