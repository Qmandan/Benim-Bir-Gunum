import {drawStaticModel} from '../../../assets/static-models.js';
import {box,cyl,ball,prism,withOffset,withSurface,surfaceQuad} from '../../../../engine/geometry.js';
import {pointIn} from '../../city-network.js';
import {walls,panel,sign,frameWindow,entrance,center} from '../facade.js';
const squareSamples=(x,z,r)=>[[x,z],[x+r,z+r],[x-r,z+r],[x+r,z-r],[x-r,z-r]];
export function makeParkLayout(data,place,clear){
 const park=data.parks.find(p=>p.id===37208685),play=data.parks.find(p=>p.id===484830904);
 const placements=[];
 if(!park||!play)return placements;
 function put(kind,x,z,r,max,polygon=park.points,excludePlay=true){
  for(let d=0;d<=max;d+=.45)for(let j=0;j<16;j++){
   const a=j*Math.PI/8,px=x+d*Math.cos(a),pz=z+d*Math.sin(a);
   const samples=squareSamples(px,pz,r);
   if(samples.some(p=>!pointIn(p,polygon)||(excludePlay&&pointIn(p,play.points))))continue;
   if(!clear(px,pz,r)||placements.some(q=>Math.hypot(px-q.x,pz-q.z)<q.r+r+.35))continue;
   const q={kind,x:px,z:pz,r};placements.push(q);return q;
  }
 }
 const cafe=put('cafe',place.featureX,place.featureZ,2.1,12);
 const [px,pz]=center(play.points);
 put('play',px,pz,1.3,3,play.points,false);
 if(cafe){
  put('fountain',cafe.x+2.8,cafe.z-2.9,1.35,8);
  for(const [dx,dz] of [[-2.9,0],[2.9,0],[0,-3.2],[0,3.2],[-3,-3],[3,-3]])
   put('table',cafe.x+dx,cafe.z+dz,.95,4);
  for(const [dx,dz] of [[-4,3],[4,3]])put('bench',cafe.x+dx,cafe.z+dz,.65,4);
 }
 return placements;
}
function pavilion(){
 drawStaticModel('pavilion');
 const p=[[-1.65,-1.1],[1.65,-1.1],[1.65,1.1],[-1.65,1.1]],sides=walls(p);
 entrance(sides[0],.5,.62,.12,1.18);
 for(const w of sides)sign(w,'PARK KAFE',.5,1.27,.24,'#fff3e0','#346c46');
}
function fountain(){
 withSurface('stone',()=>cyl(0,.035,0,1.15,.15,'#b0aba0'));
 withSurface('water',()=>cyl(0,.19,0,.96,.018,'#79b7c7'));
 withSurface('stone',()=>{cyl(0,.21,0,.22,.48,'#c2b9a6',.15);cyl(0,.66,0,.62,.12,'#d0c7b6',.32);cyl(0,.78,0,.13,.35,'#bcb3a5',.10);cyl(0,1.11,0,.34,.09,'#cec4b1',.18)});
 withSurface('water',()=>{cyl(0,.8,0,.28,.022,'#8ac7d4');cyl(0,1.21,0,.05,.25,'#b3dce5');for(let i=0;i<8;i++){let a=i*Math.PI/4;cyl(.46*Math.cos(a),.23,.46*Math.sin(a),.018,.45,'#9cccd7')}})
}
function umbrella(){drawStaticModel('umbrella')}
function bench(){drawStaticModel('bench')}
function playground(){
 withSurface('paving',()=>box(0,.035,0,2.45,.06,2.40,'#c5a076'));
 for(const x of [-.47,.47])for(const z of [-.45,.45])box(x,.10,z,.085,1.35,.085,'#547d98');
 box(0,.86,0,1.05,.13,1.0,'#d5af65');
 for(let i=0;i<5;i++)box(0,.17+i*.14,-.60-i*.12,.62,.10,.18,'#7399ad');
 // Sloping slide, sides and canopy instead of disconnected horizontal shelves.
 surfaceQuad([-.3,.95,.48],[.3,.95,.48],[.3,.17,1.15],[-.3,.17,1.15],'#e1b655');
 surfaceQuad([-.31,.95,.48],[-.31,1.06,.48],[-.31,.29,1.15],[-.31,.17,1.15],'#c57b46');
 surfaceQuad([.31,.95,.48],[.31,1.06,.48],[.31,.29,1.15],[.31,.17,1.15],'#c57b46');
 surfaceQuad([-.68,1.41,-.67],[0,1.83,-.67],[0,1.83,.67],[-.68,1.41,.67],'#be6657');
 surfaceQuad([0,1.83,-.67],[.68,1.41,-.67],[.68,1.41,.67],[0,1.83,.67],'#d48067');
}
const models={cafe:pavilion,fountain,table:umbrella,bench,play:playground};
export function drawParkLayout(placements){for(const p of placements)withOffset(p.x,0,p.z,models[p.kind]);}
