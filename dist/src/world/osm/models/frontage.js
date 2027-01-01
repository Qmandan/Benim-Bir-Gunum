// Public street bearings, not private entrance locations. Select visible wall
// sides from the real connected path graph to orient procedural detail.
import {nearestSegment} from '../city-network.js';
export function rankFrontages(walls){
 return walls.map(w=>{
  const p=w.at(.5,0,.06),n=nearestSegment(p[0],p[2])||nearestSegment(p[0],p[2],true);
  const out=w.at(.5,0,1),dx=out[0]-p[0],dz=out[2]-p[2];
  const toward=n?(n.q[0]-p[0])*dx+(n.q[1]-p[2])*dz:0;
  return {w,score:n?n.d+(toward<-.05?18:0)-Math.min(w.len,8)*.16:100-w.len};
 }).sort((a,b)=>a.score-b.score).map(v=>v.w);
}
