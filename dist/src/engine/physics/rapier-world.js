import {BALL_RADIUS,FLOOR_Y,STEP} from './ball-play.js';
// Optional 3D physics backend. The game owns map constraints and save positions.
// Static collision footprints are intentionally extruded, not guessed furniture meshes.
let modulePromise;
function loadRapier(){return modulePromise??=(async()=>{const R=(await import('@dimforge/rapier3d-compat')).default;await R.init();return R})()}
export async function createRapierWorld(solids,{radius=.20,skin=.015}={}){
 if(!Array.isArray(solids)||!Number.isFinite(radius)||radius<=0||!Number.isFinite(skin)||skin<0)throw Error('Invalid physics configuration');
 const R=await loadRapier(),world=new R.World({x:0,y:-9.81,z:0});
 try{
  let count=0;
  for(const rect of solids){
   if(!Array.isArray(rect)||rect.length!==4||!rect.every(Number.isFinite))continue;
   const [l,r,t,b]=rect;if(r-l<=0||b-t<=0)continue;
   world.createCollider(R.ColliderDesc.cuboid((r-l)/2,1.2,(b-t)/2).setTranslation((l+r)/2,1.2,(t+b)/2));count++;
  }
  // One initialization step populates the broad phase; objects are fixed.
  world.step();
  const shape=new R.Capsule(.40,radius),rotation={x:0,y:0,z:0,w:1};let closed=false;
  function sweep(x,z,dx,dz){
   if(closed)throw Error('Physics world disposed');
   if(![x,z,dx,dz].every(Number.isFinite))throw Error('Invalid movement');
   if(!dx&&!dz)return {dx:0,dz:0,hit:false};
   const hit=world.castShape({x,y:.75,z},rotation,{x:dx,y:0,z:dz},shape,skin,1,false);
   const fraction=hit?Math.max(0,Math.min(1,hit.time_of_impact-.0001)):1;
   return {dx:dx*fraction,dz:dz*fraction,hit:!!hit};
  }
  // A small dedicated dynamic world keeps the ball's 60 Hz timestep and
  // cleanup independent of the static player collision query world.
  function createBall(spawn,rects=[]){
   if(closed)throw Error('Physics world disposed');
   const w=new R.World({x:0,y:-9.81,z:0});w.timestep=STEP;
   try{
    w.createCollider(R.ColliderDesc.cuboid(15,.1,15).setTranslation(spawn.x,FLOOR_Y-.1,spawn.z).setFriction(.9));
    for(const [l,r,t,b] of rects)if(r>l&&b>t)w.createCollider(R.ColliderDesc.cuboid((r-l)/2,1.2,(b-t)/2).setTranslation((l+r)/2,1.2,(t+b)/2));
    const body=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(spawn.x,spawn.y,spawn.z).setCcdEnabled(true).setLinearDamping(.38).setAngularDamping(.5));
    w.createCollider(R.ColliderDesc.ball(BALL_RADIUS).setRestitution(.35).setFriction(.72).setDensity(.7),body);
    let disposed=false;
    const copy=v=>({x:v.x,y:v.y,z:v.z});
    return {mode:'rapier',position:()=>copy(body.translation()),velocity:()=>copy(body.linvel()),kick:v=>{if(!disposed)body.setLinvel(v,true)},step(){if(!disposed)w.step()},dispose(){if(!disposed){disposed=true;w.free()}}};
   }catch(error){w.free();throw error}
  }
  return {mode:'rapier',count,sweep,createBall,dispose(){if(!closed){closed=true;world.free()}}};
 }catch(error){world.free();throw error}
}
