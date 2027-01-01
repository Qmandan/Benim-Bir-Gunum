// Shared facade primitives. Coordinates are projected game metres.
import {prism,polygon,surfaceQuad,withSurface} from '../../../engine/geometry.js';
export const area=p=>p.reduce((v,a,i)=>{const b=p[(i+1)%p.length];return v+a[0]*b[1]-b[0]*a[1]},0)/2;
export const ccw=p=>area(p)<0?[...p].reverse():p;
export const center=p=>[p.reduce((n,v)=>n+v[0],0)/p.length,p.reduce((n,v)=>n+v[1],0)/p.length];
export function walls(points){
 const p=ccw(points);
 return p.map((a,i)=>{const b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);return {a,b,len,at:(u,y,d=.025)=>[a[0]+dx*u+dz/len*d,y,a[1]+dz*u-dx/len*d]}}).filter(w=>w.len>.12);
}
export function panel(w,u,width,y,h,color,depth=.025,material='plain'){
 let t=width/w.len/2;withSurface(material,()=>surfaceQuad(w.at(u-t,y,depth),w.at(u+t,y,depth),w.at(u+t,y+h,depth),w.at(u-t,y+h,depth),color));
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
 A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],G:['01111','10000','10000','10111','10001','10001','01111'],I:['11111','00100','00100','00100','00100','00100','11111'],K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10101','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],R:['11110','10001','10001','11110','10100','10010','10001'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],Y:['10001','10001','01010','00100','00100','00100','00100'],H:['10001','10001','10001','11111','10001','10001','10001'],N:['10001','11001','11001','10101','10011','10011','10001'],D:['11110','10001','10001','10001','10001','10001','11110']
};
export function sign(w,text,u,y,h,ink='#fff8e8',background='#355e69'){
 const unit=Math.min(h/9,w.len*.86/(text.length*6+1)),width=unit*(text.length*6+1);
 panel(w,u,width,y,unit*9,background,.08);
 const start=u-width/2/w.len+unit/w.len;
 [...text].forEach((c,i)=>FONT[c]?.forEach((row,j)=>{for(let k=0;k<5;k++){if(row[k]!=='1')continue;let n=k;while(n+1<5&&row[n+1]==='1')n++;panel(w,start+(i*6+(k+n+1)/2)*unit/w.len,(n-k+1)*unit*.94,y+(7-j)*unit,unit*.9,ink,.095);k=n}}));
}
