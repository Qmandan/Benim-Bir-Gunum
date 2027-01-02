// Independent interior illumination model, keyed to simulation rooms rather
// than geographic addresses. Shared by the CPU and Babylon backends.
const room=(id,bounds,lamps,windows=[],warm=.05)=>({id,bounds,lamps,windows,warm});
export const interiorRooms=[
 room('bedroom',[-12,-4,-13,-4],[[-8,2.78,-8.5]],[[-8,1.85,-12.6]],.07),
 room('bathroom',[-4,4,-13,-4],[[0,2.78,-8.5],[-2.5,2.45,-12]],[ [0,1.85,-12.6] ],.015),
 room('kitchen',[4,12,-13,-4],[[8,2.78,-8.5],[10.3,2.55,-11]],[ [8,1.85,-12.6] ],.05),
 room('hall',[-12,12,-4,-1],[[-8,2.80,-2.5],[0,2.8,-2.5],[8,2.8,-2.5]],[],.07),
 room('living',[-12,-4,-1,6],[[-8,2.78,2.5]],[],.08),
 room('school',[16,28,-12,-2],[[19.5,2.78,-7],[24.5,2.78,-7]],[[19,1.85,-11.6],[25,1.85,-11.6]],.025),
 room('market',[29,43,5,16],[[32,2.80,9],[39,2.8,9],[36,2.8,13]],[],.015),
 room('pets',[-3,5,9,16],[[1,2.78,12.5]],[[1,1.85,9.4]],.04),
 room('cafe',[68,79,-13,-4],[[70.4,2.23,-7.45],[77,2.23,-7.45],[74,2.78,-10]],[[70.1,1.85,-12.6],[76.9,1.85,-12.6]],.08)
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function roomAt(x,z,tolerance=.12){return interiorRooms.find(({bounds:[a,b,c,d]})=>x>=a-tolerance&&x<=b+tolerance&&z>=c-tolerance&&z<=d+tolerance)||null}
export function daylightWeight(minutes=720){return clamp(Math.sin((minutes-360)*Math.PI/720),0,1)}
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function irradiance(point,normal,source,range){
 const v=source.map((x,i)=>x-point[i]),d=Math.hypot(...v);
 return (.27+.73*Math.abs(dot(normal,v)/(d||1)))/(1+d*d/(range*range));
}
export function interiorLightAt(point,normal,minutes=720,zone=roomAt(point[0],point[2])){
 if(!zone)return [.93,.93,.93];
 const day=daylightWeight(minutes),warm=zone.warm;
 let lamp=0,window=0;
 for(const source of zone.lamps)lamp=Math.max(lamp,irradiance(point,normal,source,3.2));
 for(const source of zone.windows)window=Math.max(window,irradiance(point,normal,source,3.0));
 const fill=.65+lamp*(.31+.14*(1-day)),blue=window*.27*day;
 return [clamp(fill*(1+warm)+blue*.87,.64,1.16),clamp(fill+blue*.96,.64,1.16),clamp(fill*(1-warm*.72)+blue*1.12,.64,1.16)];
}
// Keep lights bounded to the current room and choose the nearest fixture
// positions; no camera-mounted "flashlight" is used.
export function activeInteriorLights(eye,minutes=720){
 const zone=roomAt(eye[0],eye[2]);
 if(!zone)return {zone:null,lamps:[],day:0};
 const d=p=>Math.hypot(p[0]-eye[0],p[2]-eye[2]),lamps=[...zone.lamps].sort((a,b)=>d(a)-d(b)).slice(0,2);
 return {zone,lamps,day:daylightWeight(minutes)};
}
export function outdoorLightAt(normal,point,eye,sunDirection){
 if(!sunDirection)return 1;
 const toViewer=eye.map((v,i)=>v-point[i]),facing=dot(normal,toViewer)>=0?1:-1;
 const amount=Math.max(0,-dot(normal,sunDirection)*facing/(Math.hypot(...sunDirection)||1));
 return .72+.43*amount;
}
// Static contact-shadow mask: approximate soft occlusion near collision
// footprints, independent of rendering quality and independent of drawing order.
export function makeInteriorShadowMask(solids,eye,cache){
 const cell=12,radius=18,grid=320,cx=Math.floor(eye[0]/cell)*cell,cz=Math.floor(eye[2]/cell)*cell,key=cx+':'+cz;
 if(cache?.key===key)return cache;
 const ox=cx-radius,oz=cz-radius,unit=grid/(radius*2),spread=.63,pixels=new Uint8Array(grid*grid*4);
 for(const [l,r,t,b] of solids){
  if(r<ox||l>ox+radius*2||b<oz||t>oz+radius*2)continue;
  const x0=Math.max(0,Math.floor((l-spread-ox)*unit)),x1=Math.min(grid-1,Math.ceil((r+spread-ox)*unit)),z0=Math.max(0,Math.floor((t-spread-oz)*unit)),z1=Math.min(grid-1,Math.ceil((b+spread-oz)*unit));
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
   const px=ox+(x+.5)/unit,pz=oz+(z+.5)/unit,dx=Math.max(l-px,0,px-r),dz=Math.max(t-pz,0,pz-b);
   const alpha=Math.round(255*Math.max(0,1-Math.hypot(dx,dz)/spread)**2),i=(z*grid+x)*4+3;
   if(alpha>pixels[i])pixels[i]=alpha;
  }
 }
 return {key,ox,oz,unit,grid,pixels,strength:.40};
}
