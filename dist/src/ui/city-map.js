import {data,cityBounds,citySegments,roadWidth} from '../world/osm/city-network.js';
import {land} from '../world/osm/city-world.js';
const [l,r,t,b]=cityBounds;
export const mapXY=(x,z)=>[(x-l)/(r-l)*100,(z-t)/(b-t)*100];
export function drawCityMap(canvas){
 canvas.width=800;canvas.height=Math.round(800*(b-t)/(r-l));let ctx=canvas.getContext('2d'),sx=canvas.width/(r-l),sz=canvas.height/(b-t);
 const point=([x,z])=>[(x-l)*sx,(z-t)*sz];
 const path=(p,fill,stroke,w=1,close=true)=>{if(!p.length)return;ctx.beginPath();ctx.moveTo(...point(p[0]));for(let i=1;i<p.length;i++)ctx.lineTo(...point(p[i]));if(close)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}};
 ctx.fillStyle='#72b9d2';ctx.fillRect(0,0,canvas.width,canvas.height);path(land,'#e6e5d6');
 for(const p of data.parks)path(p.points,'#b5d49c');
 for(const w of data.water)Array.isArray(w)?path(w,'#72b9d2'):path(w.line,null,'#72b9d2',w.width*data.scale*sx,false);
 for(const f of data.buildings)path(f.points,'#b8b4ac');
 ctx.lineCap='round';ctx.lineJoin='round';
 for(let s of citySegments)path([s.pa,s.pb],null,s.road.kind==='cycleway'?'#5894ab':'#fffdf6',(s.width+.6)*sx,false);
}
