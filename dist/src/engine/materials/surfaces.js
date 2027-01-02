import {photoSample} from './photo-surfaces.js';
import {windowPixel} from './window-surfaces.js';
// Original, repeatable procedural surface maps. No network or third-party images.
export const surfaces=Object.freeze({
 plain:{tile:1,roughness:.9}, mirror:{tile:1,roughness:.13,metallic:.12}, denim:{tile:.24,roughness:.92}, skin:{tile:.3,roughness:.64}, hair:{tile:.18,roughness:.79}, 'auto-paint':{tile:2,roughness:.31,metallic:.12}, 'auto-glass':{tile:1,roughness:.19}, rubber:{tile:.18,roughness:.96}, 'facade-window':{tile:1,roughness:.84}, 'facade-balcony':{tile:1,roughness:.84}, 'facade-iron':{tile:1,roughness:.84}, 'facade-shop':{tile:1,roughness:.72}, 'window-clear':{tile:1,roughness:.25}, 'window-curtain':{tile:1,roughness:.29}, 'window-shutter':{tile:1,roughness:.35}, ashlar:{tile:1.55,roughness:.88}, concrete:{tile:2.3,roughness:.87}, canopy:{tile:1.4,roughness:.36}, plaster:{tile:1.4,roughness:.91}, asphalt:{tile:1.0,roughness:.94},
 paving:{tile:1.2,roughness:.85}, stone:{tile:1.0,roughness:.82}, glass:{tile:1,roughness:.16},
 roof:{tile:1.4,roughness:.87}, grass:{tile:1.2,roughness:.97}, foliage:{tile:.7,roughness:.96},
 water:{tile:2,roughness:.26}, earth:{tile:1.6,roughness:.98},
 wood:{tile:1.15,roughness:.68}, ceramic:{tile:1.2,roughness:.32}, textile:{tile:.45,roughness:.97}, quilt:{tile:.65,roughness:.98},
 brick:{tile:.85,roughness:.89}, tile:{tile:.90,roughness:.76}, shutter:{tile:.55,roughness:.73}, awning:{tile:.66,roughness:.94}, paint:{tile:1.4,roughness:.86}, steel:{tile:.7,roughness:.26}, laminate:{tile:.65,roughness:.48}
});
export const surfaceNames=Object.keys(surfaces);
const clamp=x=>Math.max(0,Math.min(255,Math.round(x)));
const hash=(x,y,seed)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(seed|0,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295};
function smooth(x,y,n,seed){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,fx=u*u*(3-2*u),fy=v*v*(3-2*v),m=(q,r)=>hash(((q%n)+n)%n,((r%n)+n)%n,seed);return (m(a,b)*(1-fx)+m(a+1,b)*fx)*(1-fy)+(m(a,b+1)*(1-fx)+m(a+1,b+1)*fx)*fy}
export function surfacePixels(name,size=128){
 const rgba=new Uint8Array(size*size*4),height=new Float32Array(size*size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,detail=hash(x,y,12),cloud=smooth(u*7,v*7,7,25),large=smooth(u*3,v*3,3,7);let k=240,h=.5,r=1,g=1,b=1;
  if(name==='plaster'){const streak=smooth(u*18,v*4,18,21),grain=smooth(u*27,v*27,27,49);k=224+cloud*15+(detail-.5)*13+grain*12-28*Math.max(0,streak-.65);h=.51+(detail-.5)*.12+grain*.13}
  if(name==='ashlar'){const row=Math.floor(v*5),rx=u*3+(row%2)*.5,edge=Math.min(v*5%1,1-v*5%1,rx%1,1-rx%1),block=hash(Math.floor(rx)%3,row,78),grain=smooth(u*24,v*24,24,19);k=edge<.024?146+detail*16:edge<.055?190+block*22:199+block*39+grain*17+(detail-.5)*16;h=edge<.024?.23:.57+grain*.15;r=1.027;g=1.005;b=.955;}
  if(name==='concrete'){const seam=Math.min((u*2)%1,1-(u*2)%1);k=seam<.012?154:214+large*14+cloud*12+(detail-.5)*21;h=seam<.012?.24:.55+detail*.1;}
  if(name==='canopy'){const rib=Math.min((u*6)%1,1-(u*6)%1);k=rib<.035?167:220+cloud*25;r=.94;g=1.0;b=1.04;h=rib<.035?.70:.48;}

  if(name==='asphalt'){const aggregate=smooth(u*32,v*32,32,11),patch=smooth(u*4,v*4,4,81);k=172+cloud*15+aggregate*36+(detail-.5)*24+patch*19;if(detail>.982)k+=34;h=aggregate*.36+detail*.24+cloud*.18}
  if(name==='paving'||name==='stone'){
   const rows=name==='paving'?6:4,cols=name==='paving'?4:3,ry=v*rows,row=Math.floor(ry),rx=u*cols+(row%2)*.5,fy=ry%1,fx=rx%1,edge=Math.min(fy,1-fy,fx,1-fx);
   let block=hash(Math.floor(rx)%cols,row,3);if(edge<.035){k=132+detail*20;h=.23}else if(edge<.065){k=183+detail*20;h=.47}else{k=216+block*28+(detail-.5)*21+cloud*7;h=.68+detail*.08}
  }
  if(name==='brick'||name==='tile'){
   const rows=name==='brick'?8:5,cols=name==='brick'?3:4,ry=v*rows,row=Math.floor(ry),rx=u*cols+(name==='brick'?(row%2)*.5:0);
   const edge=Math.min(ry%1,1-ry%1,rx%1,1-rx%1),tone=hash(Math.floor(rx)%cols,row,18);
   k=edge<.038?154+detail*20:207+tone*43+cloud*10+(detail-.5)*20;h=edge<.038?.28:.62+detail*.10;
   if(name==='brick'){r=1.025;g=.96;b=.91;}
  }
  if(name==='shutter'){const slat=(v*18)%1;k=slat<.12?164:220+slat*21+detail*6;h=slat<.12?.24:.61;}
  if(name==='awning'){k=Math.floor(u*8)%2?243:192;k+=detail*7;h=.52+detail*.04;}
  if(name==='wood'){
   const rows=6,row=Math.floor(v*rows),yIn=(v*rows)%1,xIn=(u+(row%2)*.5)%1;
   const seam=yIn<.028||yIn>.972||xIn<.009||xIn>.991;
   const grain=Math.sin((v*63+smooth(u*4,v*4,4,9)*1.7)*Math.PI*2);
   k=seam?150:219+hash(0,row,5)*22+grain*7+(detail-.5)*9;h=seam?.28:.55+grain*.06;r=1.035;g=.99;b=.95;
  }
  if(name==='ceramic'){
   const a=(u*4)%1,bx=(v*4)%1,edge=Math.min(a,1-a,bx,1-bx);
   k=edge<.025?164:235+cloud*12+(detail-.5)*5;h=edge<.025?.28:.68;
  }
  if(name==='textile'){const weave=(Math.sin(u*42*Math.PI*2)*Math.sin(v*42*Math.PI*2));k=216+weave*14+detail*15;h=.5+weave*.15;}
  if(name==='quilt'){const a=Math.abs(Math.sin((u+v)*Math.PI*4)),b=Math.abs(Math.sin((u-v)*Math.PI*4));const seam=Math.min(a,b);k=218+Math.min(1,seam*7)*24+(detail-.5)*12-28*Math.exp(-seam*30);h=.48+.15*Math.min(1,seam*6)}
  if(name==='denim'){k=214+(Math.sin((u+v)*Math.PI*48)*Math.sin((u-v)*Math.PI*48))*13+detail*15;h=.5+detail*.10;}
  if(name==='skin'){k=239+cloud*6+(detail-.5)*6;h=.5+detail*.024;}
  if(name==='hair'){k=203+Math.sin(u*Math.PI*36+cloud*.5)*18+detail*14;h=.5+detail*.1;}
  if(name==='auto-paint'){k=235+cloud*11+13*Math.sin(v*Math.PI);h=.5;}
  if(name==='auto-glass'){k=135+v*96+cloud*17;r=.87;g=1.02;b=1.12;h=.5;}
  if(name==='rubber'){k=202+detail*16+cloud*9;h=.5+detail*.12;}
  if(name==='paint'){k=237+cloud*8+(detail-.5)*11;h=.5+detail*.07}
  if(name==='steel'){k=191+40*Math.sin(v*Math.PI)+detail*12;h=.5+(detail-.5)*.045;r=.98;g=1;b=1.04;}
  if(name==='laminate'){k=230+cloud*12+(detail-.5)*8;h=.5+cloud*.04}
  if(name==='roof'){let seam=Math.min((u*8)%1,1-(u*8)%1);k=seam<.045?152:207+cloud*25+(detail-.5)*21;h=seam<.045?.3:.6+detail*.1}
  if(name==='grass'||name==='foliage'){k=145+cloud*47+detail*30+large*16;h=cloud*.55+detail*.4;r=.92;g=1.05;b=.89;}
  if(name==='earth'){k=197+cloud*24+detail*25;h=.25+detail*.25+cloud*.2}
  if(name==='mirror'){k=170+v*43+cloud*15+Math.exp(-Math.abs(u-.67)*9)*24;r=.94;g=1.02;b=1.04;h=.5;}
  if(name==='glass'){const horizon=.34+.10*Math.sin(u*Math.PI*2),reflection=smooth(u*5,v*5,5,62),skyline=Math.floor(u*7)%3*.035;const top=v>horizon+skyline;k=top?181+v*49+reflection*18:112+v*46+cloud*15;const glint=Math.exp(-Math.abs(v-(.73-u*.22))*25);k+=glint*25;h=.5;r=.92;g=1.035;b=1.13;}
  if(name==='water'){k=213+17*Math.sin((v*4+cloud*.5)*Math.PI*2)+detail*12;h=.5+Math.sin((v*4+cloud*.5)*Math.PI*2)*.15;r=.9;g=1.02;b=1.05}
  let rgb=[k*r,k*g,k*b],photo=photoSample(name,u,1-v);
  if(photo){const l=photo[0]*.24+photo[1]*.62+photo[2]*.14;
   if(name.startsWith('facade-'))rgb=photo;
   else if(name==='paving'){rgb=photo.map(c=>Math.min(255,c*1.15+12));h=.33+l/510}
   else if(name==='glass')rgb=photo.map((v,i)=>Math.min(255,v*.73+rgb[i]*.27));
   else if(name==='wood'){const value=Math.min(255,95+l*.78);rgb=[value,value*.99,value*.975];h=.30+l/400;}
   else if(name==='textile'){const value=Math.min(255,85+l*.79);rgb=[value,value,value];h=.29+l/430;}
   else if(name==='ceramic'){const value=Math.min(255,36+l*.98);rgb=[value,value,value];h=.24+l/370;}
   else if(name==='foliage'){const value=Math.min(255,95+l*1.18);rgb=[value,value,value];h=.25+l/410;}
   else{const baseline=name==='asphalt'?132:name==='plaster'?195:175;const m=Math.max(.45,Math.min(1.25,(l-baseline)*.004+1));rgb=rgb.map(v=>v*m);h=Math.max(.1,Math.min(.9,h+(l-baseline)*.002))}
  }
  if(name.startsWith('facade-')&&!photo){
   const balcony=name==='facade-balcony'||name==='facade-iron',shop=name==='facade-shop';
   const left=shop?.095:.18,right=1-left,bottom=shop?.08:balcony?.12:.24,top=.87;
   const wall=name==='facade-iron'?[205,169,145]:[224,219,209];
   rgb=u>left&&u<right&&v>bottom&&v<top?windowPixel(name==='facade-window'?'window-shutter':'window-clear',(u-left)/(right-left),(v-bottom)/(top-bottom)):wall;
   if(balcony&&v>.11&&v<.45&&(v>.42||v<.15||Math.min((u*8)%1,1-(u*8)%1)<.075))rgb=name==='facade-iron'?[65,68,64]:[116,132,134];
   if(shop&&v>.83)rgb=[125,104,83];h=.5;
  }
  if(name.startsWith('window-')){rgb=windowPixel(name,u,v,photoSample('glass',u,1-v)||[117,159,183]);h=.5}
  let i=(y*size+x)*4;rgba[i]=clamp(rgb[0]);rgba[i+1]=clamp(rgb[1]);rgba[i+2]=clamp(rgb[2]);rgba[i+3]=255;height[y*size+x]=h;
 }
 const normal=new Uint8Array(rgba.length);
 const get=(x,y)=>height[((y+size)%size)*size+(x+size)%size];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){let dx=(get(x+1,y)-get(x-1,y))*.6,dy=(get(x,y+1)-get(x,y-1))*.6,len=Math.hypot(dx,dy,1),i=(y*size+x)*4;normal[i]=clamp(128-127*dx/len);normal[i+1]=clamp(128-127*dy/len);normal[i+2]=clamp(128+127/len);normal[i+3]=255}
 return {rgba,normal,size};
}
// Planar UVs guaranteed identical across the two triangles of a quad.
export function surfaceUV(points,name){
 const [a,b,c]=points,e=b.map((n,i)=>n-a[i]),f=c.map((n,i)=>n-a[i]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]].map(Math.abs),tile=surfaces[name]?.tile||1;
 let uv=points.map(p=>n[1]>=n[0]&&n[1]>=n[2]?[p[0]/tile,p[2]/tile]:n[0]>n[2]?[p[2]/tile,p[1]/tile]:[p[0]/tile,p[1]/tile]);
 if(name==='glass'||name==='mirror'||name.startsWith('window-')||name.startsWith('facade-')){
  const xs=uv.map(p=>p[0]),ys=uv.map(p=>p[1]),minX=Math.min(...xs),minY=Math.min(...ys),w=Math.max(...xs)-minX||1,h=Math.max(...ys)-minY||1;
  uv=uv.map(([x,y])=>[(x-minX)/w,(y-minY)/h]);
 }
 return uv;
}
export function splitSurfaces(raw,kinds){
 if(!kinds||!kinds.length)return [{name:'plain',raw}];
 if(kinds.length!==raw.length/18)throw Error('Surface metadata length mismatch');
 const groups=new Map();
 for(let i=0;i<kinds.length;i++){const name=kinds[i]||'plain';if(!groups.has(name))groups.set(name,[]);const g=groups.get(name);for(let j=i*18;j<i*18+18;j++)g.push(raw[j])}
 return [...groups].map(([name,raw])=>({name,raw}));
}
