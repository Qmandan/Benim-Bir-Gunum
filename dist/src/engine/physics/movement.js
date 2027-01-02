// Independent movement policy shared by software and GPU renderers.
// Existing OSM road and solid constraints are the authority. Fixed-size sweeps
// prevent tunneling in local interiors, and substeps also protect GIS boundaries.
export function resolveMovement({x,z,dx,dz,free,isCity,physics=null,canEnter=()=>true}){
 if(![x,z,dx,dz].every(Number.isFinite))return {x,z,blocked:false};
 const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));let blocked=false;
 // Limit pathological inputs from a corrupted controller, not ordinary speeds.
 if(count>256)return {x,z,blocked:true};
 const sx=dx/count,sz=dz/count;
 function axis(ax,az){
  let mx=ax,mz=az;
  if(physics&&!isCity(x,z)){const s=physics.sweep(x,z,ax,az);mx=s.dx;mz=s.dz;if(s.hit)blocked=true}
  const nx=x+mx,nz=z+mz;
  if(!free(nx,nz)||!canEnter(nx,nz)){blocked=true;return}
  x=nx;z=nz;
 }
 for(let i=0;i<count;i++){
  // Preserve the original diagonal movement on valid city paths.
  if(isCity(x,z)&&free(x+sx,z+sz)&&canEnter(x+sx,z+sz)){x+=sx;z+=sz}
  else{axis(sx,0);axis(0,sz)}
 }
 return {x,z,blocked};
}
