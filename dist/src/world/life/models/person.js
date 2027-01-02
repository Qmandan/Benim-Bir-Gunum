// Original articulated character geometry. All joints stay connected in every
// animation frame; clothes and skin are distinct material groups in both renderers.
import {ball,box,mesh,surfaceQuad,withSurface,withOffset} from '../../../engine/geometry.js';
import {riggedCharacterMesh} from '../../../engine/animation/skinned-character.js';
import {characterPose} from '../../../engine/animation/ajian-motion.js';
const skin=['#e1af89','#bd825c','#926044','#efc3a4','#d49c76','#f1c6a0'];
const hairs=['#4c3429','#302726','#77503b','#94724c','#45362c','#855839'];
const outfits=[
 {top:'#647e8d',pants:'#455666',shoe:'#42464a',style:'shirt'},
 {top:'#b46f70',pants:'#566d79',shoe:'#d4cbc0',style:'cardigan'},
 {top:'#c3a258',pants:'#605e51',shoe:'#494d50',style:'jacket'},
 {top:'#6c8465',pants:'#506477',shoe:'#d5d1c8',style:'shirt'},
 {top:'#9c83a6',pants:'#495a6d',shoe:'#5f5450',style:'cardigan'},
 {top:'#62758f',pants:'#686761',shoe:'#363d43',style:'jacket'}
];
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>mul(a,1/(Math.hypot(...a)||1));
// Tapered limbs have continuous rounded cross-sections instead of separated balls.
export function limb(a,b,r0,r1,color,material='plain',sides=8){
 const axis=norm(sub(b,a)),ref=Math.abs(axis[1])>.92?[1,0,0]:[0,1,0],u=norm(cross(axis,ref)),v=cross(axis,u);
 const at=(p,r,i)=>add(p,add(mul(u,Math.cos(i*Math.PI*2/sides)*r),mul(v,Math.sin(i*Math.PI*2/sides)*r)));
 withSurface(material,()=>{for(let i=0;i<sides;i++){let j=(i+1)%sides;surfaceQuad(at(a,r0,i),at(a,r0,j),at(b,r1,j),at(b,r1,i),color,.93+.07*Math.cos(i*Math.PI*2/sides))}});
}
function torso(rings,color,mat,front){
 const n=12,at=([y,rx,rz,z],i)=>[rx*Math.cos(i*Math.PI*2/n),y,front*(z+rz*Math.sin(i*Math.PI*2/n))];
 withSurface(mat,()=>{for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const k=(i+1)%n;surfaceQuad(at(rings[j-1],i),at(rings[j-1],k),at(rings[j],k),at(rings[j],i),color,.91+.09*Math.sin(i*Math.PI*2/n))}});
}
export function drawPerson(variant=0,frame=0,child=false,opts={}){
 const i=((variant%6)+6)%6,o=outfits[i],top=opts.shirt||o.top,hair=opts.hair||hairs[i],sk=skin[i],s=(child?.73:1)*(opts.scale||1),front=opts.front||-1;
 const stride=Math.sin(frame*Math.PI/2)*.15*s,pose=opts.motionPose;
 const P=(x,y,z)=>[x*s,y*s,z*s*front];
 const E=(x,y,z,rx,ry,rz,c,mat='plain',n=10,m=6)=>withSurface(mat,()=>ball(x*s,y*s,z*s*front,rx*s,ry*s,rz*s,c,n,m));
 const B=(x,y,z,w,h,d,c,mat='plain')=>withSurface(mat,()=>box(x*s,y*s,z*s*front,w*s,h*s,d*s,c));
 const T=(rings,c,mat)=>torso(rings.map(r=>r.map(v=>v*s)),c,mat,front);
 for(const side of [-1,1]){
  const phase=side*stride/s,index=side===-1?0:1,l=pose?.legs[index],a=pose?.arms[index];
  const h=l?.hip||[side*.084,.72,0],k=l?.knee||[side*.09,.40,phase*.48],n=l?.ankle||[side*.092,.105,phase];
  const hip=P(...h),knee=P(...k),ankle=P(...n);
  limb(hip,knee,.084*s,.060*s,o.pants,'denim');limb(knee,ankle,.063*s,.043*s,o.pants,'denim');
  E(...k,.064,.066,.062,o.pants,'denim',8,4);
  E(n[0],n[1]-.042,n[2]+.042,.064,.052,.124,o.shoe,'rubber',10,5);
  B(n[0],n[1]-.080,n[2]+.04,.12,.028,.20,'#d3cec5','rubber');
  const sh=a?.shoulder||[side*.178,1.11,0],el=a?.elbow||[side*.218,.91,-phase*.36],wr=a?.wrist||[side*.23,.75,-phase*.70],hand=a?.hand||[side*.23,.714,-phase*.72];
  const shoulder=P(...sh),elbow=P(...el),wrist=P(...wr);
  limb(shoulder,elbow,.068*s,.050*s,top,'textile');E(...sh,.069,.071,.070,top,'textile',8,4);
  const sleeveEnd=a?P(...el.map((v,i)=>v+(wr[i]-v)*.42)):P(side*.227,.84,-phase*.5);limb(elbow,sleeveEnd,.051*s,.043*s,o.style==='shirt'?sk:top,o.style==='shirt'?'skin':'textile');
  limb(sleeveEnd,wrist,.043*s,.030*s,sk,'skin');E(...hand,.041,.060,.036,sk,'skin',8,4);
 }
 T([[.65,.15,.095,0],[.73,.171,.108,0],[.82,.16,.103,0]],o.pants,'denim');
 T([[.77,.157,.101,0],[.85,.163,.114,0],[1.00,.178,.12,0],[1.115,.184,.102,0],[1.178,.082,.064,0]],top,'textile');
 if(o.style!=='shirt'){B(0,.82,.119,.013,.29,.008,'#a5a09b','steel');for(const side of [-1,1])B(side*.082,.84,.106,.077,.015,.009,top,'textile')}
 else B(0,1.10,.104,.16,.014,.012,'#b6b9b0','textile');
 E(0,1.18,0,.062,.10,.062,sk,'skin',10,5);
 E(0,1.36,.006,.133,.184,.121,sk,'skin',14,9);
 E(0,1.475,-.013,.137,.082,.126,hair,'hair',14,7);
 // Eyelids, eyes, nose and a small neutral smile; not a photograph of a real person.
 for(const side of [-1,1]){
  E(side*.129,1.36,0,.022,.036,.025,sk,'skin',7,4);
  E(side*.047,1.379,.117,.025,.013,.011,'#e5ddd0','plain',8,4);
  E(side*.047,1.378,.126,.010,.010,.004,'#3b4240','plain',8,4);
  E(side*.047,1.401,.119,.025,.011,.006,hair,'hair',8,4);
 }
 E(0,1.343,.126,.025,.038,.028,sk,'skin',8,5);
 E(0,1.299,.116,.035,.010,.012,'#a96959','skin',8,4);
 if(i%3===1){E(0,1.38,-.11,.112,.14,.047,hair,'hair',10,6);E(.03,1.25,-.11,.064,.12,.055,hair,'hair',8,5)}
 if(i%3===2){B(0,.85,-.135,.24,.29,.10,'#9b865e','textile');for(const side of [-1,1])B(side*.10,.88,.11,.034,.24,.018,'#9b865e','textile')}
}
export function humanMesh(variant,frame,child=false){const m=mesh(()=>drawPerson(variant,frame,child));m.smooth=true;return m}


// High-detail skinned GLB geometry for nearby actors. Older articulated model is
// retained as a cheaper LOD and fallback for non-skeleton callers.
export function legacyPosedHumanMesh(variant,pose,child=false){const m=mesh(()=>withOffset(0,pose.lift*(child?.73:1),0,()=>drawPerson(variant,0,child,{motionPose:pose})));m.smooth=true;return m}
export function posedHumanMesh(variant,pose,child=false){return pose.joints?riggedCharacterMesh(variant,pose.joints,child):legacyPosedHumanMesh(variant,pose,child)}
export function animatedHumanMesh(variant,name,time,child=false){return posedHumanMesh(variant,characterPose(name,time),child)}
export function legacyAnimatedHumanMesh(variant,name,time,child=false){return legacyPosedHumanMesh(variant,characterPose(name,time),child)}
export function riggedIdleMesh(variant,child=false){return animatedHumanMesh(variant,'wave',0,child)}
