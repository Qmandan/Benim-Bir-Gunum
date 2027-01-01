import {box,mesh,ball,strip} from '../../engine/geometry.js';
import {crossings,segmentPoint} from './routes.js';
// Sample crossings, not verified locations of municipal traffic lights.
export function signalPhase(seconds,offset=0){const t=((seconds+offset)%24+24)%24;return t<11?'cars':t<14?'amber':t<22?'walk':'clear'}
export const pedestrianGreen=(seconds,offset)=>signalPhase(seconds,offset)==='walk';
export function buildCrossings(){
 for(const c of crossings){const s=c.segment;for(let side=-s.width/2+.16;side<s.width/2;side+=.4)strip(segmentPoint(s,s.cost/2-.62,side),segmentPoint(s,s.cost/2+.62,side),.23,.064,'#f4efdf');
  for(const dir of [-1,1])strip(segmentPoint(s,s.cost/2+dir*1.4,0),segmentPoint(s,s.cost/2+dir*1.4,dir*s.width/2),.10,.065,'#f4efdf');
 }
}
function signalModel(phase){return mesh(()=>{
 box(0,.045,0,.07,1.76,.07,'#59656a');box(0,.03,0,.22,.08,.22,'#a5a8a5');box(0,1.20,0,.25,.57,.19,'#30393a');
 for(const [y,color,active] of [[1.66,'#ff6154',phase==='walk'||phase==='clear'],[1.49,'#ffd64a',phase==='amber'],[1.32,'#61ed9e',phase==='cars']])for(const z of [-.109,.109])ball(0,y,z,.075,.075,.035,active?color:'#48534f',8,4);
 box(.22,.95,0,.20,.29,.18,'#30393a');for(const z of [-.095,.095]){box(.22,1.12,z,.105,.09,.026,phase==='walk'?'#45574b':'#ff6154');box(.22,1.00,z,.105,.09,.026,phase==='walk'?'#61ed9e':'#45574b')}
})}
let models;
export function signalEntities(seconds,x,z,radius=34){
 models??=Object.fromEntries(['cars','amber','walk','clear'].map(p=>[p,signalModel(p)]));
 return crossings.filter(c=>Math.hypot(x-c.center[0],z-c.center[1])<radius).flatMap(c=>{
  const s=c.segment,yaw=Math.atan2(s.pb[0]-s.pa[0],-(s.pb[1]-s.pa[1]));
  return [-1,1].map(side=>{const [x,z]=segmentPoint(s,s.cost/2+side*.16,side*(s.width/2+.39));return {mesh:models[signalPhase(seconds,c.offset)],x,z,yaw}})
 });
}
export function crossingHint(seconds,x,z){
 const c=crossings.find(c=>Math.hypot(x-c.center[0],z-c.center[1])<3.7);
 return c?pedestrianGreen(seconds,c.offset)?'🟢 Yaya ışığı yeşil. Önce sağa sola bak.':'🔴 Yaya ışığı kırmızı. Bekle.':null;
}
