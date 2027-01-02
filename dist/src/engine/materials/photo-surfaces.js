// Original image-generated material atlases. Assets load from the game itself,
// including GitHub Pages subpaths. Procedural maps remain the offline fallback.
const terrain={asphalt:[0,0],plaster:[1,0],paving:[0,1],glass:[1,1]};
const facade={'facade-window':[0,0],'facade-balcony':[1,0],'facade-iron':[0,1],'facade-shop':[1,1]};
const interior={wood:[0,0],textile:[1,0],ceramic:[0,1],foliage:[1,1]};
const cells={...terrain,...facade,...interior},maps=new Map();
export function setPhotoSurface(name,size,rgba){if(cells[name]&&size>0&&rgba.length===size*size*4)maps.set(name,{size,rgba})}
export function photoSample(name,u,v){const m=maps.get(name);if(!m)return null;const x=Math.max(0,Math.min(m.size-1,Math.floor(u*m.size))),y=Math.max(0,Math.min(m.size-1,Math.floor(v*m.size))),i=(y*m.size+x)*4;return [m.rgba[i],m.rgba[i+1],m.rgba[i+2]]}
async function load(url,layout){
 try{
  const image=new Image();image.src=url;await image.decode();
  const canvas=document.createElement('canvas'),size=256;canvas.width=canvas.height=size;const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const w=image.naturalWidth/2,h=image.naturalHeight/2;
  for(const [name,[col,row]] of Object.entries(layout)){ctx.drawImage(image,col*w+3,row*h+3,w-6,h-6,0,0,size,size);setPhotoSurface(name,size,ctx.getImageData(0,0,size,size).data)}
  return true;
 }catch(error){console.warn('Photo atlas unavailable; procedural materials retained.',error);return false}
}
export async function loadPhotoSurfaces(){
 if(typeof document==='undefined'||typeof Image==='undefined')return false;
 const result=await Promise.all([load(new URL('assets/materials/neighborhood-atlas.jpg',document.baseURI),terrain),load(new URL('assets/materials/facade-atlas.jpg',document.baseURI),facade),load(new URL('assets/materials/interior-nature-atlas.jpg',document.baseURI),interior)]);
 return result.every(Boolean)
}
