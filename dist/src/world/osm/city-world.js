import {box,polygon,prism,strip,facadePane} from '../../engine/geometry.js';
import {data,citySegments,cityBounds,roadWidth} from './city-network.js';
export function clipPolygon(p,b=cityBounds){
 const [l,r,t,bot]=b;
 for(const [axis,val,sign] of [[0,l,1],[0,r,-1],[1,t,1],[1,bot,-1]]){let result=[];for(let i=0;i<p.length;i++){let a=p[i],c=p[(i+1)%p.length],aa=(a[axis]-val)*sign>=0,cc=(c[axis]-val)*sign>=0;if(aa)result.push(a);if(aa!==cc){let u=(val-a[axis])/(c[axis]-a[axis]);result.push([a[0]+u*(c[0]-a[0]),a[1]+u*(c[1]-a[1])])}}p=result;if(!p.length)break}
 return p;
}
const coast=data.coast.reduce((a,p)=>a.length?[...a,...p.slice(1)]:p,[]);
export const land=clipPolygon([...coast,[coast.at(-1)[0],-1000],[coast[0][0],-1000]]);
const palette=['#ded6c5','#c6cdd0','#d7c3ad','#d4d4ce','#d4b9a2','#e4dfd3','#bfc9bc'];
const [l,r,t,b]=cityBounds;
export function buildCity(){
 // Actual coastline geometry, with simplified flat terrain elevation.
 box((l+r)/2,-.45,(t+b)/2,r-l,.3,b-t,'#53a8c5');
 for(let x=l;x<r;x+=20)for(let z=t;z<b;z+=20){let p=clipPolygon(land,[x,Math.min(x+20,r),z,Math.min(z+20,b)]);if(p.length>=3)polygon(p,-.08,'#d6d9c7')}
 for(const p of data.parks){const poly=clipPolygon(p.points);if(poly.length>=3)polygon(poly,.005,p.kind==='pitch'?'#8fba8b':'#a7cd97')}
 for(const w of data.water){if(Array.isArray(w)){const p=clipPolygon(w);if(p.length>=3)polygon(p,.012,'#56a9bd')}else for(let i=1;i<w.line.length;i++)strip(w.line[i-1],w.line[i],w.width*data.scale,.015,'#58a8bd')}
 // Road, cycle and pedestrian paths from the source data; widths are estimates.
 for(const s of citySegments){
  let path=['footway','path','steps','pedestrian'].includes(s.road.kind);
  strip(s.pa,s.pb,s.width+.65,.029,path?'#d7d0bc':'#e7e0d0');
  strip(s.pa,s.pb,s.width,.045,path?'#ccc4ab':s.road.kind==='cycleway'?'#5d9ab1':'#929b9d');
  if(!path&&s.road.kind!=='cycleway'&&s.cost>4){let n=Math.ceil(s.cost/4);for(let i=0;i<n;i++){let a=i/n,b=Math.min(1,a+0.4/n);strip([s.pa[0]+(s.pb[0]-s.pa[0])*a,s.pa[1]+(s.pb[1]-s.pa[1])*a],[s.pa[0]+(s.pb[0]-s.pa[0])*b,s.pa[1]+(s.pb[1]-s.pa[1])*b],.07,.058,'#e5e2cc')}}
 }
 for(const way of data.tram)for(let i=1;i<way.length;i++){let a=way[i-1],b=way[i];if(a[0]>=l&&a[0]<=r&&a[1]>=t&&a[1]<=cityBounds[3]&&b[0]>=l&&b[0]<=r&&b[1]>=t&&b[1]<=cityBounds[3])strip(a,b,.22,.06,'#646e73')}
 // Building footprints are OSM polygons. Heights/materials are approximate.
 for(const f of data.buildings){let p=clipPolygon(f.points);if(p.length<3)continue;let h=f.height*data.scale;prism(p,h,palette[f.id%palette.length],f.id%4===0?'#b0a69b':'#c0c2bc');
  // Simple floor bands, with varied building height for urban scale.
  for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<2)continue;
   const n=Math.min(3,Math.max(1,Math.floor(len/2.8)));
   // Thin glazing ribbons at each storey; original approximate façades.
   for(let y=1.0;y<h-.4;y+=2.8)for(let j=0;j<n;j++)facadePane(a,b,(j+.5)/n,.75,y,.65,'#7799a5');
  }
 }
}
