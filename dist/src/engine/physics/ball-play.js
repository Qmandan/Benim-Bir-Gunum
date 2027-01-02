// Deterministic pass session. Both backends expose the same position and velocity
// interface. The game's renderer uses the physical center minus the mesh center.
export const BALL_RADIUS=.21,FLOOR_Y=.05,STEP=1/60,PASS_DURATION=3.2;
const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
const vec=(x,y,z)=>({x,y,z});
function blocked(x,z,rects){return rects.some(([l,r,t,b])=>x>l-BALL_RADIUS&&x<r+BALL_RADIUS&&z>t-BALL_RADIUS&&z<b+BALL_RADIUS)}
export function fallbackBall(spawn,rects=[]){
 let p={...spawn},v=vec(0,0,0),closed=false;
 return {mode:'fallback',position:()=>({...p}),velocity:()=>({...v}),kick:next=>{if(!closed&&finite(next))v={...next}},step(){
  if(closed)return;v.y-=9.81*STEP;
  let nx=p.x+v.x*STEP,nz=p.z+v.z*STEP;
  if(blocked(nx,p.z,rects))v.x*=-.35;else p.x=nx;
  if(blocked(p.x,nz,rects))v.z*=-.35;else p.z=nz;
  p.y+=v.y*STEP;if(p.y<FLOOR_Y+BALL_RADIUS){p.y=FLOOR_Y+BALL_RADIUS;v.y=v.y<-.35?-v.y*.35:0;v.x*=.98;v.z*=.98}
  v.x*=.995;v.z*=.995;
 },dispose(){closed=true}};
}
export function createPassSession({player,friend,rects=[],backend=null}){
 if(![player?.x,player?.z,friend?.x,friend?.z].every(Number.isFinite))throw Error('Invalid pass positions');
 const dx=friend.x-player.x,dz=friend.z-player.z,d=Math.hypot(dx,dz),ux=d>.1?dx/d:0,uz=d>.1?dz/d:-1;
 const spawn=vec(player.x+ux*.35,FLOOR_Y+BALL_RADIUS+.02,player.z+uz*.35);
 let body;try{body=backend?.(spawn,rects)}catch{}body??=fallbackBall(spawn,rects);
 const speed=Math.max(1.5,Math.min(4.4,d*1.9));
 body.kick(vec(ux*speed,.72,uz*speed));
 let elapsed=0,accumulator=0,returned=false,done=false;
 function advance(dt){
  if(done||!Number.isFinite(dt)||dt<=0)return;
  accumulator+=Math.min(.25,dt);
  while(accumulator+1e-9>=STEP&&elapsed+1e-8<PASS_DURATION){
   accumulator-=STEP;elapsed+=STEP;body.step();
   const p=body.position();
   if(!returned&&elapsed>=.75&&Math.hypot(p.x-friend.x,p.z-friend.z)<.58&&p.y<.75){
    const rx=player.x-p.x,rz=player.z-p.z,len=Math.hypot(rx,rz)||1;
    body.kick(vec(rx/len*Math.min(3.4,Math.max(1.3,len*2)),.40,rz/len*Math.min(3.4,Math.max(1.3,len*2))));returned=true;
   }
  }
  if(elapsed+1e-8>=PASS_DURATION)done=true;
 }
 return {advance,position:()=>body.position(),get mode(){return body.mode},get elapsed(){return elapsed},get returned(){return returned},get done(){return done},dispose:()=>body.dispose()};
}
