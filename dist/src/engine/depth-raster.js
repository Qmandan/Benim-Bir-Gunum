// Small perspective-correct, opaque software rasterizer.
// The reciprocal depth buffer removes painter-order artefacts on overlapping geometry.
export function clipNear(poly,near=.08){
 const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if(a[2]>=near)out.push(a);if((a[2]>=near)!==(b[2]>=near)){const t=(near-a[2])/(b[2]-a[2]);out.push(a.map((v,j)=>v+(b[j]-v)*t))}}return out;
}
export function makeRaster(width,height){
 const rgba=new Uint8ClampedArray(width*height*4),depth=new Float32Array(width*height);
 const clamp=(v)=>v<0?0:v>255?255:v;
 function clear(sky){
  depth.fill(0);
  for(let y=0;y<height;y++){const q=y/height,k=.79+.27*q,r=clamp(sky[0]*255*k+q*8),g=clamp(sky[1]*255*k+q*8),b=clamp(sky[2]*255*(.88+.12*q));for(let x=0,i=y*width*4;x<width;x++,i+=4){rgba[i]=r;rgba[i+1]=g;rgba[i+2]=b;rgba[i+3]=255}}
 }
 // Projected vertex: [screenX, screenY, 1/z, u/z, v/z].
 function triangle(a,b,c,color,texture=null,shadow=null,lit=false,filter=false){
  let minX=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-.5)),maxX=Math.min(width-1,Math.floor(Math.max(a[0],b[0],c[0])-.5));
  let minY=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-.5)),maxY=Math.min(height-1,Math.floor(Math.max(a[1],b[1],c[1])-.5));
  if(minX>maxX||minY>maxY)return;
  const dx1=b[0]-a[0],dy1=b[1]-a[1],dx2=c[0]-a[0],dy2=c[1]-a[1],den=dx1*dy2-dx2*dy1;if(Math.abs(den)<.00001)return;
  const uX=dy2/den,uY=-dx2/den,vX=-dy1/den,vY=dx1/den;
  const z1=b[2]-a[2],z2=c[2]-a[2],du1=b[3]-a[3],du2=c[3]-a[3],dv1=b[4]-a[4],dv2=c[4]-a[4];
  const size=texture?.size||1,tex=texture?.rgba;
  const lr1=lit?b[7]-a[7]:0,lr2=lit?c[7]-a[7]:0,lg1=lit?b[8]-a[8]:0,lg2=lit?c[8]-a[8]:0,lb1=lit?b[9]-a[9]:0,lb2=lit?c[9]-a[9]:0;
  const wx1=shadow?b[5]-a[5]:0,wx2=shadow?c[5]-a[5]:0,wz1=shadow?b[6]-a[6]:0,wz2=shadow?c[6]-a[6]:0;
  for(let y=minY;y<=maxY;y++){
   let u=(minX+.5-a[0])*uX+(y+.5-a[1])*uY,v=(minX+.5-a[0])*vX+(y+.5-a[1])*vY;
   for(let x=minX,i=y*width+minX;x<=maxX;x++,i++,u+=uX,v+=vX){
    if(u<-.00001||v<-.00001||u+v>1.00001)continue;
    const inv=a[2]+u*z1+v*z2;if(inv<=depth[i])continue;depth[i]=inv;
    let tr=1,tg=1,tb=1;if(tex){const tx=(a[3]+u*du1+v*du2)/inv,ty=(a[4]+u*dv1+v*dv2)/inv;
     const sx=(tx-Math.floor(tx))*size,sy=(ty-Math.floor(ty))*size,ix=Math.min(size-1,Math.floor(sx)),iy=Math.min(size-1,Math.floor(sy)),p=(iy*size+ix)*4;
     if(filter){
      const fx=sx-ix,fy=sy-iy,p10=(iy*size+(ix+1)%size)*4,p01=(((iy+1)%size)*size+ix)*4,p11=(((iy+1)%size)*size+(ix+1)%size)*4;
      const a0=(1-fx)*(1-fy),a1=fx*(1-fy),a2=(1-fx)*fy,a3=fx*fy;
      tr=.16+.84*(tex[p]*a0+tex[p10]*a1+tex[p01]*a2+tex[p11]*a3)/255;
      tg=.16+.84*(tex[p+1]*a0+tex[p10+1]*a1+tex[p01+1]*a2+tex[p11+1]*a3)/255;
      tb=.16+.84*(tex[p+2]*a0+tex[p10+2]*a1+tex[p01+2]*a2+tex[p11+2]*a3)/255;
     }else{tr=.16+.84*tex[p]/255;tg=.16+.84*tex[p+1]/255;tb=.16+.84*tex[p+2]/255;}
    }
    let shade=1;if(shadow){const xx=Math.floor(((a[5]+u*wx1+v*wx2)/inv-shadow.ox)*shadow.unit),zz=Math.floor(((a[6]+u*wz1+v*wz2)/inv-shadow.oz)*shadow.unit);if(xx>=0&&zz>=0&&xx<shadow.grid&&zz<shadow.grid)shade=1-shadow.pixels[(zz*shadow.grid+xx)*4+3]/255*(shadow.strength??.25);}
    const r=lit?(a[7]+u*lr1+v*lr2)/inv:1,g=lit?(a[8]+u*lg1+v*lg2)/inv:1,bl=lit?(a[9]+u*lb1+v*lb2)/inv:1;
    const p=i*4;rgba[p]=clamp(color[0]*tr*shade*r);rgba[p+1]=clamp(color[1]*tg*shade*g);rgba[p+2]=clamp(color[2]*tb*shade*bl);rgba[p+3]=255;
   }
  }
 }
 return {width,height,rgba,depth,clear,triangle};
}
