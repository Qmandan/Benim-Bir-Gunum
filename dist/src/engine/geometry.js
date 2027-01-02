export const V=[], solids=[], faces=[], triangleSurfaces=[], triangleDetails=[];
let detail=false;export function withDetail(fn){const old=detail;detail=true;try{return fn()}finally{detail=old}}
let facing=false;export function withFrontFacing(fn){const old=facing;facing=true;try{return fn()}finally{facing=old}}
let surface='plain';export function withSurface(name,fn){const old=surface;surface=name;try{return fn()}finally{surface=old}}
let offset=[0,0,0]; export function withOffset(x,y,z,fn){let old=offset;offset=[old[0]+x,old[1]+y,old[2]+z];try{return fn()}finally{offset=old}}
const C=s=>[parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255];
function tri(a,b,c,col,shade=1,record=true){triangleDetails[triangleSurfaces.length]=detail;triangleSurfaces.push(surface);const k=C(col).map(v=>Math.min(1,v*shade));for(let p of [a,b,c])V.push(p[0]+offset[0],p[1]+offset[1],p[2]+offset[2],...k);if(record)faces.push({p:[a,b,c].map(p=>p.map((n,i)=>n+offset[i])),k,surface,frontOnly:facing,detail})}
function quad(a,b,c,d,col,shade=1){tri(a,b,c,col,shade,false);tri(a,c,d,col,shade,false);faces.push({p:[a,b,c,d].map(p=>p.map((n,i)=>n+offset[i])),k:C(col).map(v=>Math.min(1,v*shade)),surface,frontOnly:facing,detail})}
function box(x,y,z,w,h,d,col,solid=false){let a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h, p=[[a,y,l],[b,y,l],[b,y,r],[a,y,r],[a,t,l],[b,t,l],[b,t,r],[a,t,r]];[[0,3,2,1,.72],[4,5,6,7,1.08],[0,1,5,4,.83],[3,7,6,2,.96],[0,4,7,3,.77],[1,2,6,5,.91]].forEach(([i,j,k,m,s])=>quad(p[i],p[j],p[k],p[m],col,s));if(solid)addSolid(a,b,l,r)}
function ball(x,y,z,rx,ry,rz,col,n=10,m=6){function point(a,b){return [x+rx*Math.cos(b)*Math.cos(a),y+ry*Math.sin(b),z+rz*Math.cos(b)*Math.sin(a)]}for(let i=0;i<n;i++)for(let j=0;j<m;j++){let a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,c=-Math.PI/2+j*Math.PI/m,d=-Math.PI/2+(j+1)*Math.PI/m;let s=.75+.25*Math.sin((c+d)/2)+.13*Math.cos(a+.4);quad(point(a,c),point(b,c),point(b,d),point(a,d),col,s)}}
function cyl(x,y,z,r,h,col,top=r){let n=18;for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;let p=[x+r*Math.cos(a),y,z+r*Math.sin(a)],q=[x+r*Math.cos(b),y,z+r*Math.sin(b)],s=[x+top*Math.cos(a),y+h,z+top*Math.sin(a)],t=[x+top*Math.cos(b),y+h,z+top*Math.sin(b)];quad(p,q,t,s,col,.8+.2*Math.sin(a));tri([x,y+h,z],s,t,col,1.08)}}
function rug(x,z,w,d,c){withSurface('textile',()=>{box(x,.015,z,w,.025,d,c);box(x,.043,z,w-.2,.014,d-.2,'#f8dca0');box(x,.06,z,w-.4,.01,d-.4,c)})}

export {box,ball,cyl,rug};

export function addSolid(a,b,l,r){solids.push([a+offset[0],b+offset[0],l+offset[2],r+offset[2]])}
export function mesh(fn){const v=V.length,f=faces.length,s=solids.length,t=triangleSurfaces.length;fn();const result={vertices:new Float32Array(V.slice(v)),faces:faces.slice(f),surfaceKinds:triangleSurfaces.slice(t),detailKinds:triangleDetails.slice(t,triangleSurfaces.length)};V.length=v;faces.length=f;solids.length=s;triangleSurfaces.length=t;triangleDetails.length=t;return result}

// Ear-clipping of simple, potentially concave GIS outlines.
export function triangulate(points){
 let p=points.filter((v,i)=>i===0||Math.hypot(v[0]-points[i-1][0],v[1]-points[i-1][1])>1e-5);
 if(p.length>2&&Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<1e-5)p.pop();
 let cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 let area=p.reduce((s,a,i)=>{let b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0);
 if(area<0)p.reverse();let ids=p.map((_,i)=>i),out=[];
 let inside=(q,a,b,c)=>cross(a,b,q)>=-1e-8&&cross(b,c,q)>=-1e-8&&cross(c,a,q)>=-1e-8;
 for(let attempts=0;ids.length>3&&attempts<p.length*p.length;attempts++){
  let found=false;for(let i=0;i<ids.length;i++){let a=ids[(i+ids.length-1)%ids.length],b=ids[i],c=ids[(i+1)%ids.length];
   if(Math.abs(cross(p[a],p[b],p[c]))<1e-7){ids.splice(i,1);found=true;break}
   if(cross(p[a],p[b],p[c])<=0||ids.some(q=>q!==a&&q!==b&&q!==c&&inside(p[q],p[a],p[b],p[c])))continue;
   out.push([p[a],p[b],p[c]]);ids.splice(i,1);found=true;break;
  }if(!found)break;
 }
 if(ids.length===3)out.push(ids.map(i=>p[i]));return out;
}
export function polygon(points,y,color){for(const t of triangulate(points))tri(...t.map(([x,z])=>[x,y,z]),color)}
export function prism(points,height,color,roof='#c9c7bc',detailed=false){
 if(detailed)withSurface('roof',()=>polygon(points,height,roof));else polygon(points,height,roof);
 for(let i=0;i<points.length;i++){let [x,z]=points[i],[u,v]=points[(i+1)%points.length];if(Math.hypot(x-u,z-v)<.01)continue;
  const wall=()=>quad([x,0,z],[u,0,v],[u,height,v],[x,height,z],color,.82+.18*(i%3)/2);if(detailed)withSurface('plaster',wall);else wall();
 }
}
export function strip(a,b,width,y,color){
 let dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);if(d<.001)return;
 let x=-dz/d*width/2,z=dx/d*width/2;
 quad([a[0]+x,y,a[1]+z],[b[0]+x,y,b[1]+z],[b[0]-x,y,b[1]-z],[a[0]-x,y,a[1]-z],color);
}
export function facadePane(a,b,u,width,y,h,col){
 const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);if(d<.001)return;
 const x=a[0]+dx*u,z=a[1]+dz*u,ox=dz/d*.015,oz=-dx/d*.015,wx=dx/d*width/2,wz=dz/d*width/2;
 quad([x-wx+ox,y,z-wz+oz],[x+wx+ox,y,z+wz+oz],[x+wx+ox,y+h,z+wz+oz],[x-wx+ox,y+h,z-wz+oz],col);
}

// Public reusable surface primitive for modular city models.
export const surfaceQuad=quad;

export const surfaceTriangle=tri;
