// Bounding sphere rejects offscreen static faces before constructing polygons.
export function faceBounds(points){
 const c=[0,0,0];for(const p of points)for(let j=0;j<3;j++)c[j]+=p[j]/points.length;
 return {c,r:Math.max(...points.map(p=>Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])))};
}
export function inView(bound,eye,right,up,forward,hSlope,vSlope,far=65){
 const dx=bound.c[0]-eye[0],dy=bound.c[1]-eye[1],dz=bound.c[2]-eye[2],r=bound.r;
 const dot=a=>dx*a[0]+dy*a[1]+dz*a[2],z=dot(forward);if(z+r<.08||z-r>far)return false;
 return Math.abs(dot(right))<=z*hSlope+r*Math.hypot(1,hSlope)&&Math.abs(dot(up))<=z*vSlope+r*Math.hypot(1,vSlope);
}
