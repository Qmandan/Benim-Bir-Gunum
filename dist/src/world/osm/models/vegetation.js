// Reusable layered silhouettes: Aegean broadleaf, olive and cypress-like trees.
import {ball,box,surfaceQuad,withSurface} from '../../../engine/geometry.js';
function trunk(x,z,h,r,color){
 const n=7;for(let i=0;i<n;i++){let a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;
  surfaceQuad([x+Math.cos(a)*r,.045,z+Math.sin(a)*r],[x+Math.cos(b)*r,.045,z+Math.sin(b)*r],[x+.06+Math.cos(b)*r*.48,h,z+Math.sin(b)*r*.48],[x+.06+Math.cos(a)*r*.48,h,z+Math.sin(a)*r*.48],color,.81+.15*(i%3)/2)}
}
const greens=[['#55774a','#6f9258','#8aab69'],['#657d5d','#91a57b','#a0b38a'],['#516e50','#648a59','#769663']];
export function urbanTree(x,z,scale,variant){
 const kind=variant%3,c=greens[kind],y=1.24*scale;trunk(x,z,y+.45*scale,.11*scale,'#776851');
 withSurface('foliage',()=>{
  if(kind===2){ball(x,y+.47*scale,z,.40*scale,.93*scale,.41*scale,c[0],7,4);ball(x+.10*scale,y+.89*scale,z,.30*scale,.62*scale,.32*scale,c[1],6,3)}
  else {
   ball(x,y+.30*scale,z,.68*scale,.51*scale,.58*scale,c[0],7,3);
   for(let i=0;i<2;i++){const a=i*Math.PI+variant*.7;ball(x+Math.cos(a)*.37*scale,y+(.39+i*.09)*scale,z+Math.sin(a)*.31*scale,.43*scale,.37*scale,.42*scale,c[(i+1)%3],6,3)}
  }
 });
}
export function plantedBed(x,z,r=.42){
 withSurface('stone',()=>box(x,.035,z,r*2,.09,r*2,'#b8aa93'));
 withSurface('earth',()=>box(x,.127,z,r*1.8,.012,r*1.8,'#776955'));
}
