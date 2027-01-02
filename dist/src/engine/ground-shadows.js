// Approximate ground shadows projected from source building footprints.
// Used only outdoors by the software renderer; real GPU shadows are separate.
export function shadowOffset(height,sunDirection){const [x,y,z]=sunDirection||[0,-1,0],div=Math.max(.22,-y);return [x/div*height,z/div*height]}
export function projectedShadow(points,height,sunDirection){const [dx,dz]=shadowOffset(height,sunDirection),q=points.map(([x,z])=>[x+dx,z+dz]);return [points,q,...points.map((p,i)=>[p,points[(i+1)%points.length],q[(i+1)%q.length],q[i]])]}
export function makeGroundShadowMask(buildings,scale,eye,sunDirection,minutes,cache){
 const cell=12,radius=54,grid=512,cx=Math.floor(eye[0]/cell)*cell,cz=Math.floor(eye[2]/cell)*cell,key=[cx,cz,Math.floor(minutes/20)].join(':');
 if(cache?.key===key)return cache;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=grid;
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),ox=cx-radius,oz=cz-radius,unit=grid/(radius*2);
 ctx.fillStyle='white';ctx.filter='blur(1.2px)';
 for(const b of buildings){
  const h=b.height*scale,[dx,dz]=shadowOffset(h,sunDirection),p=b.points;
  if(!p.length||Math.min(...p.map(v=>v[0]))>cx+radius+Math.abs(dx)||Math.max(...p.map(v=>v[0]))<cx-radius-Math.abs(dx)||Math.min(...p.map(v=>v[1]))>cz+radius+Math.abs(dz)||Math.max(...p.map(v=>v[1]))<cz-radius-Math.abs(dz))continue;
  for(const poly of projectedShadow(p,h,sunDirection)){ctx.beginPath();poly.forEach(([x,z],i)=>{const a=(x-ox)*unit,d=(z-oz)*unit;i?ctx.lineTo(a,d):ctx.moveTo(a,d)});ctx.closePath();ctx.fill()}
 }
 return {key,ox,oz,unit,grid,strength:.38,pixels:ctx.getImageData(0,0,grid,grid).data};
}
