// Rounded ceramic bathroom fixtures, original geometry. Collision footprints
// match the previous rectangular fixtures; no navigation changes.
import {surfaceQuad,withSurface,addSolid,cyl,box,polygon} from '../../engine/geometry.js';
function oval(x,z,y,rx,rz,n=24){return Array.from({length:n},(_,i)=>{const a=i*Math.PI*2/n;return [x+rx*Math.cos(a),y,z+rz*Math.sin(a)]})}
function roundedRect(x,z,y,w,d,r){
 const points=[];
 for(let q=0;q<4;q++){
  const a=q*Math.PI/2,cx=x+Math.sign(Math.cos(a+Math.PI/4))*(w/2-r),cz=z+Math.sign(Math.sin(a+Math.PI/4))*(d/2-r);
  for(let i=0;i<=5;i++){const t=a+i*Math.PI/10;points.push([cx+r*Math.cos(t),y,cz+r*Math.sin(t)])}
 }
 return points;
}
function join(a,b,col,shade=1){for(let i=0;i<a.length;i++){const j=(i+1)%a.length;surfaceQuad(a[i],a[j],b[j],b[i],col,shade)}}
export function ceramicBasin(x,z,y){
 withSurface('ceramic',()=>{
  const lower=oval(x,z,y,.42,.25),rim=oval(x,z,y+.11,.48,.31),inner=oval(x,z,y+.105,.406,.239),bowl=oval(x,z,y+.026,.18,.12);
  join(lower,rim,'#eeeae0',.96);join(rim,inner,'#fdfbf4',1.02);join(inner,bowl,'#deded9',.94);polygon(bowl.map(p=>[p[0],p[2]]),y+.026,'#d9dcd8');
 });
 withSurface('steel',()=>cyl(x,y+.03,z,.048,.012,'#788b8c'));
}
export function bathtub(x,z,y,w,d){
 addSolid(x-w/2,x+w/2,z-d/2,z+d/2);
 withSurface('ceramic',()=>{
  const base=roundedRect(x,z,y,w*.92,d*.93,.18),rim=roundedRect(x,z,y+.61,w,d,.22),inner=roundedRect(x,z,y+.60,w-.25,d-.26,.19),floor=roundedRect(x,z,y+.16,w-.59,d-.63,.16);
  join(base,rim,'#f1eee7');join(rim,inner,'#fffcf5',1.03);join(inner,floor,'#d9e3e2',.93);
  polygon(floor.map(p=>[p[0],p[2]]),y+.16,'#e3e6e2');
 });
 withSurface('steel',()=>cyl(x,y+.164,z-d*.24,.055,.012,'#879798'));
}
