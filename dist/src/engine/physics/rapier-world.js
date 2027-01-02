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
  return {mode:'rapier',count,sweep,dispose(){if(!closed){closed=true;world.free()}}};
 }catch(error){world.free();throw error}
}
