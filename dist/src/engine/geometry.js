export const V=[], solids=[], faces=[];let offset=[0,0,0]; export function withOffset(x,y,z,fn){let old=offset;offset=[old[0]+x,old[1]+y,old[2]+z];try{return fn()}finally{offset=old}}
const C=s=>[parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255];
function tri(a,b,c,col,shade=1,record=true){const k=C(col).map(v=>Math.min(1,v*shade));for(let p of [a,b,c])V.push(p[0]+offset[0],p[1]+offset[1],p[2]+offset[2],...k);if(record)faces.push({p:[a,b,c].map(p=>p.map((n,i)=>n+offset[i])),k})}
function quad(a,b,c,d,col,shade=1){tri(a,b,c,col,shade,false);tri(a,c,d,col,shade,false);faces.push({p:[a,b,c,d].map(p=>p.map((n,i)=>n+offset[i])),k:C(col).map(v=>Math.min(1,v*shade))})}
function box(x,y,z,w,h,d,col,solid=false){let a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h, p=[[a,y,l],[b,y,l],[b,y,r],[a,y,r],[a,t,l],[b,t,l],[b,t,r],[a,t,r]];[[0,3,2,1,.72],[4,5,6,7,1.08],[0,1,5,4,.83],[3,7,6,2,.96],[0,4,7,3,.77],[1,2,6,5,.91]].forEach(([i,j,k,m,s])=>quad(p[i],p[j],p[k],p[m],col,s));if(solid)addSolid(a,b,l,r)}
function ball(x,y,z,rx,ry,rz,col,n=10,m=6){function point(a,b){return [x+rx*Math.cos(b)*Math.cos(a),y+ry*Math.sin(b),z+rz*Math.cos(b)*Math.sin(a)]}for(let i=0;i<n;i++)for(let j=0;j<m;j++){let a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,c=-Math.PI/2+j*Math.PI/m,d=-Math.PI/2+(j+1)*Math.PI/m;let s=.75+.25*Math.sin((c+d)/2)+.13*Math.cos(a+.4);quad(point(a,c),point(b,c),point(b,d),point(a,d),col,s)}}
function cyl(x,y,z,r,h,col,top=r){let n=18;for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;let p=[x+r*Math.cos(a),y,z+r*Math.sin(a)],q=[x+r*Math.cos(b),y,z+r*Math.sin(b)],s=[x+top*Math.cos(a),y+h,z+top*Math.sin(a)],t=[x+top*Math.cos(b),y+h,z+top*Math.sin(b)];quad(p,q,t,s,col,.8+.2*Math.sin(a));tri([x,y+h,z],s,t,col,1.08)}}
function rug(x,z,w,d,c){box(x,.015,z,w,.025,d,c);box(x,.043,z,w-.2,.014,d-.2,'#f8dca0');box(x,.06,z,w-.4,.01,d-.4,c)}

export {box,ball,cyl,rug};

export function addSolid(a,b,l,r){solids.push([a+offset[0],b+offset[0],l+offset[2],r+offset[2]])}
export function mesh(fn){const v=V.length,f=faces.length,s=solids.length;fn();const result={vertices:new Float32Array(V.slice(v)),faces:faces.slice(f)};V.length=v;faces.length=f;solids.length=s;return result}
