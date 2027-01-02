// Low-poly interior details; no collisions unless intentionally specified.
import {box,ball,cyl,withSurface,surfaceQuad} from '../../engine/geometry.js';
export const matBox=(surface,...args)=>withSurface(surface,()=>box(...args));
export function bookStack(x,y,z,colors,w=.27,d=.30){
 colors.forEach((c,i)=>{
  box(x+.018*(i%2),y+i*.061,z,w,.057,d,c);
  box(x+.014,y+i*.061+.009,z+.015,w-.028,.039,d-.025,'#f0e6cf');
 });
}
export function framedPicture(x,y,z,w,h,style=0){
 matBox('wood',x,y,z,w,h,.075,'#9c8064');
 box(x,y+.075,z+.047,w-.15,h-.15,.035,'#f3ebdc');
 // Original simple landscape / geometric print (not a photographic asset).
 box(x,y+.12,z+.073,w-.24,(h-.22)*.40,.012,style?'#88aa9b':'#92bdc6');
 ball(x-w*.21,y+h*.61,z+.079,.09,.09,.009,'#e7c77d',8,4);
 surfaceQuad([x-w*.34,y+.15,z+.086],[x-w*.10,y+h*.49,z+.086],[x+w*.08,y+h*.32,z+.086],[x+w*.13,y+.15,z+.086],'#81a387');
}
export function curtain(x,z,width,y=1.05,h=1.45){
 const edge=width/2-.20;
 matBox('steel',x,y+h+.08,z,width+.38,.045,.07,'#a5a9a5');
 for(const side of [-1,1])withSurface('textile',()=>{
  const width=.49,at=(i,t)=>{const u=i/16,pleat=Math.cos(u*Math.PI*8)*.038;return [x+side*(edge+(u-.5)*width),y+t*h,z+.07+pleat*(.70+.30*t)]};
  for(let i=0;i<16;i++)surfaceQuad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),'#e6ddd0',.86+.14*Math.sin((i+.5)*Math.PI/4));
 });
}
export function ceilingLight(x,z,y=2.86,w=1,d=.55){
 box(x,y+.04,z,w+.08,.09,d+.08,'#c7c1b4');
 box(x,y,z,w,.045,d,'#fff7d7');
}
export function potPlant(x,z,y=0,s=.8){
 cyl(x,y,z,.19*s,.32*s,'#b68e72',.24*s);
 cyl(x,y+.32*s,z,.045*s,.45*s,'#557f53');
 for(let i=0;i<5;i++){const a=i*Math.PI*.4;withSurface('foliage',()=>ball(x+.13*s*Math.cos(a),y+.68*s,z+.13*s*Math.sin(a),.13*s,.23*s,.12*s,'#729b65',6,4))}
}
export function bottle(x,y,z,c='#ebdcc3',cap='#6e9e92',s=1){
 cyl(x,y,z,.085*s,.24*s,c,.075*s);
 cyl(x,y+.22*s,z,.045*s,.055*s,c);
 cyl(x,y+.27*s,z,.052*s,.04*s,cap);
}
export function dish(x,y,z,color='#f3eee4',s=1){cyl(x,y,z,.20*s,.025,color,.22*s);cyl(x,y+.025,z,.15*s,.008,'#e9e6de')}
