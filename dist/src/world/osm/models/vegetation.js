// Reusable layered silhouettes: Aegean broadleaf, olive and cypress-like trees.
import {ball,box,surfaceQuad,withSurface} from '../../../engine/geometry.js';
function trunk(x,z,h,r,color){
 const n=7;for(let i=0;i<n;i++){let a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;
  surfaceQuad([x+Math.cos(a)*r,.045,z+Math.sin(a)*r],[x+Math.cos(b)*r,.045,z+Math.sin(b)*r],[x+.06+Math.cos(b)*r*.48,h,z+Math.sin(b)*r*.48],[x+.06+Math.cos(a)*r*.48,h,z+Math.sin(a)*r*.48],color,.81+.15*(i%3)/2)}
}
const greens=[['#55774a','#6f9258','#8aab69'],['#657d5d','#91a57b','#a0b38a'],['#516e50','#648a59','#769663']];
export function urbanTree(x,z,scale,variant){
 const kind=variant%3,c=greens[kind],y=1.24*scale;
 withSurface('wood',()=>trunk(x,z,y+.45*scale,.11*scale,'#776851'));
 withSurface('foliage',()=>{
  if(kind===2){
   ball(x-.04*scale,y+.44*scale,z,.38*scale,.73*scale,.40*scale,c[0],7,4);
   ball(x+.10*scale,y+.88*scale,z+.07*scale,.30*scale,.55*scale,.30*scale,c[1],6,3);
   ball(x-.11*scale,y+.24*scale,z-.13*scale,.28*scale,.40*scale,.30*scale,c[2],5,3);
  }else{
   // Overlapping asymmetric leaf clusters, preserving the old tree footprint and budget.
   ball(x,y+.39*scale,z,.59*scale,.45*scale,.52*scale,c[0],7,3);
   for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3+variant*.71,r=(i===1?.30:.40)*scale;
    ball(x+Math.cos(a)*r,y+(.24+i*.14)*scale,z+Math.sin(a)*r,.39*scale,(.29+i*.038)*scale,.34*scale,c[(i+1)%3],5,3);
   }
  }
 });
}
export function plantedBed(x,z,r=.42){
 withSurface('stone',()=>box(x,.035,z,r*2,.09,r*2,'#b8aa93'));
 withSurface('earth',()=>box(x,.127,z,r*1.8,.012,r*1.8,'#776955'));
}
