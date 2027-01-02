// Reproducible static vertex-residency counts, not device GPU timing or memory.
import {buildWorld} from '../../dist/src/world/world.js';
import {V,triangleSurfaces,triangleDetails} from '../../dist/src/engine/geometry.js';
import {createRegionCatalog,createWorldResidency} from '../../src/engine/world-residency.js';
import {cityById} from '../../dist/src/world/osm/city-places.js';
import {fresh} from '../../dist/src/gameplay/simulation.js';
buildWorld();
const catalog=createRegionCatalog(V,triangleSurfaces,triangleDetails),pool=createWorldResidency(catalog,{create:c=>c.id,release:()=>{}});
const start=fresh().position;
const view=(p,yaw=0,pitch=0)=>({eye:[p.x,1.32,p.z],forward:[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)],aspect:.56});
const rows=[];
for(const id of ['start','home','school','market','park','ferry','start']){
 const isStart=id==='start',p=isStart?start:cityById(id);
 pool.update(view(p,isStart?start.yaw:0,isStart?start.pitch:0),'auto');const s=pool.stats();
 rows.push({site:id,...s,residentPercent:Math.round(1000*s.residentVertices/s.totalVertices)/10});
}
console.table(rows);
