import data from './bostanli-data.js';
export {data};
export const cityBounds=data.bounds;
export const isCity=(x,z)=>x>=cityBounds[0]&&x<=cityBounds[1]&&z>=cityBounds[2]&&z<=cityBounds[3];
export const projectGeo=(lat,lon)=>[220+(lon-data.bbox[0])*87200*data.scale,(data.bbox[3]-lat)*111195*data.scale];
export const roadWidth=kind=>({primary:5,primary_link:4,secondary:4,tertiary:3.8,residential:3.1,living_street:2.6,service:2.2,unclassified:3,cycleway:1.7,footway:1.2,path:1.1,pedestrian:2.8,steps:1.1}[kind]||2);
const key=(x,z)=>Math.floor(x/20)+','+Math.floor(z/20);
export function indexItems(items,rect){
 const idx=new Map();
 for(const item of items){const [l,r,t,b]=rect(item);for(let gx=Math.floor(l/20);gx<=Math.floor(r/20);gx++)for(let gz=Math.floor(t/20);gz<=Math.floor(b/20);gz++){let id=gx+','+gz;if(!idx.has(id))idx.set(id,[]);idx.get(id).push(item)}}
 return (x,z)=>idx.get(key(x,z))||[];
}
export function closestOn(p,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return [a[0]+t*dx,a[1]+t*dz]}
export function pointIn(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
const nearbyBuildings=indexItems(data.buildings,b=>[Math.min(...b.points.map(p=>p[0])),Math.max(...b.points.map(p=>p[0])),Math.min(...b.points.map(p=>p[1])),Math.max(...b.points.map(p=>p[1]))]);
export const inBuilding=(x,z)=>nearbyBuildings(x,z).some(b=>pointIn([x,z],b.points));
const graph=new Map(),segments=[];
for(const road of data.roads)for(let i=1;i<road.nodes.length;i++){
 const a=road.nodes[i-1],b=road.nodes[i],pa=data.nodes[a],pb=data.nodes[b];
 if(!isCity(...pa)||!isCity(...pb)||a===b)continue;
 let cost=Math.hypot(pa[0]-pb[0],pa[1]-pb[1]);if(cost<.05)continue;
 const samples=Math.ceil(cost*2);let blocked=false;for(let j=0;j<=samples;j++){let t=j/samples;if(inBuilding(pa[0]+(pb[0]-pa[0])*t,pa[1]+(pb[1]-pa[1])*t)){blocked=true;break}}if(blocked)continue;
 const s={a,b,pa,pb,cost,road,width:roadWidth(road.kind)};
 segments.push(s);
 for(const [u,v] of [[a,b],[b,a]]){if(!graph.has(u))graph.set(u,[]);graph.get(u).push({to:v,cost,segment:s})}
}
const visited=new Set(),components=[];
for(const id of graph.keys())if(!visited.has(id)){let q=[id];visited.add(id);for(const a of q)for(const e of graph.get(a))if(!visited.has(e.to)){visited.add(e.to);q.push(e.to)}components.push(q)}
components.sort((a,b)=>b.length-a.length);
export const connectedNodes=new Set(components[0]||[]);
export const citySegments=segments.filter(s=>connectedNodes.has(s.a)&&connectedNodes.has(s.b));
const nearby=indexItems(citySegments,s=>[Math.min(s.pa[0],s.pb[0])-s.width,Math.max(s.pa[0],s.pb[0])+s.width,Math.min(s.pa[1],s.pb[1])-s.width,Math.max(s.pa[1],s.pb[1])+s.width]);
export function nearestSegment(x,z,all=false){
 let candidates=all?citySegments:nearby(x,z),best=null,dist=Infinity;
 for(const s of candidates){let q=closestOn([x,z],s.pa,s.pb),d=Math.hypot(q[0]-x,q[1]-z);if(d<dist){dist=d;best={s,q,d}}}
 return best;
}
// A child's walk is constrained to a connected street/path corridor; sea and
// buildings are not traversable. Road widths approximate walking space.
export function cityFree(x,z){if(!isCity(x,z)||inBuilding(x,z))return false;return nearby(x,z).some(s=>{const q=closestOn([x,z],s.pa,s.pb);return Math.hypot(x-q[0],z-q[1])<=Math.max(.9,s.width/2)})}
export function streetAt(x,z){const nearest=nearestSegment(x,z);if(nearest?.s.road.name)return nearest.s.road.name;let name='',dist=12;for(let s of nearby(x,z)){if(!s.road.name)continue;let q=closestOn([x,z],s.pa,s.pb),d=Math.hypot(q[0]-x,q[1]-z);if(d<dist){dist=d;name=s.road.name}}return name||'Bostanlı · yaya yolu'}
export function snap(x,z){const n=nearestSegment(x,z,true);return n?n.q:[x,z]}
export function routeCity(x,z,tx,tz){
 const start=nearestSegment(x,z,true),end=nearestSegment(tx,tz,true);if(!start||!end||!cityFree(x,z)||!cityFree(tx,tz))return [];
 if(start.s===end.s)return [start.q,end.q,[tx,tz]];
 let dist=new Map(),prev=new Map(),open=new Map();
 for(const id of [start.s.a,start.s.b]){let p=data.nodes[id],g=Math.hypot(p[0]-start.q[0],p[1]-start.q[1]);dist.set(id,g);prev.set(id,null);open.set(id,g)}
 let best=null,bestCost=Infinity;
 while(open.size){let id=null,value=Infinity;for(const [n,v] of open)if(v<value){id=n;value=v};if(value>=bestCost)break;open.delete(id);
  if(id===end.s.a||id===end.s.b){let p=data.nodes[id],v=value+Math.hypot(p[0]-end.q[0],p[1]-end.q[1]);if(v<bestCost){best=id;bestCost=v}}
  for(const e of graph.get(id)||[]){if(!connectedNodes.has(e.to))continue;let cost=value+e.cost;if(cost<(dist.get(e.to)??Infinity)){dist.set(e.to,cost);prev.set(e.to,id);open.set(e.to,cost)}}
 }
 if(best===null)return [];
 let nodes=[];for(let n=best;n!==null;n=prev.get(n)??null)nodes.push(data.nodes[n]);
 return [start.q,...nodes.reverse(),end.q,[tx,tz]].filter((p,i,a)=>i===0||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.01)
}
export function publicCenter(id){let p=data.public[id].points;return [p.reduce((s,v)=>s+v[0],0)/p.length,p.reduce((s,v)=>s+v[1],0)/p.length]}
export function nearestPublicNode(x,z){let best,dist=Infinity;for(const id of connectedNodes){const p=data.nodes[id],d=Math.hypot(p[0]-x,p[1]-z);if(d<dist){dist=d;best=p}}return best}
