// Original rounded upholstery geometry; collision remains the original rectangular footprint.
import {surfaceQuad,withSurface,addSolid} from '../../engine/geometry.js';
export function softBox(x,y,z,w,h,d,color,material='textile',solid=false){
 const r=Math.min(w*.16,d*.16,h*.45),rings=[],layers=[[0,.76],[.10,.94],[.30,1],[.72,1],[.90,.94],[1,.78]];
 for(const [v,scale] of layers){const ring=[],hw=w*.5*scale,hd=d*.5*scale,rr=Math.min(r,hw*.8,hd*.8);
  for(let corner=0;corner<4;corner++){const a=corner*Math.PI/2,cx=x+Math.sign(Math.cos(a+Math.PI/4))*(hw-rr),cz=z+Math.sign(Math.sin(a+Math.PI/4))*(hd-rr);
   for(let i=0;i<4;i++){const t=a+i*Math.PI/6;ring.push([cx+Math.cos(t)*rr,y+v*h,cz+Math.sin(t)*rr])}
  }rings.push(ring)}
 withSurface(material,()=>{for(let j=1;j<rings.length;j++)for(let i=0;i<16;i++){const n=(i+1)%16;surfaceQuad(rings[j-1][i],rings[j-1][n],rings[j][n],rings[j][i],color,.84+.15*(j/5))}
 for(let i=0;i<16;i++)surfaceQuad(rings.at(-1)[i],rings.at(-1)[(i+1)%16],[x,y+h,z],[x,y+h,z],color,1.05)});
 if(solid)addSolid(x-w/2,x+w/2,z-d/2,z+d/2)
}
