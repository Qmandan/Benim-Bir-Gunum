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
 const p=[[-1.65,-1.1],[1.65,-1.1],[1.65,1.1],[-1.65,1.1]];
 prism(p,1.55,'#927b5c','#a07d57',true);
 const sides=walls(p);
 for(const w of sides){
  const n=Math.max(2,Math.round(w.len/.70));for(let j=0;j<n;j++){
   if(w===sides[0]&&j===Math.floor(n/2))entrance(w,(j+.5)/n,w.len/n*.85,.01,1.18);
   else frameWindow(w,(j+.5)/n,w.len/n*.88,.12,1.13,{frame:'#9e8062',glass:'#a1c2c3',divider:false});
  }
  sign(w,'PARK KAFE',.5,1.27,.24,'#fff3e0','#50765b');
 }
 withSurface('roof',()=>box(0,1.55,0,3.8,.15,2.7,'#728a69'));
 box(0,1.68,0,3.6,.08,2.5,'#5e775f');
}
function fountain(){
 withSurface('stone',()=>cyl(0,.035,0,1.15,.15,'#b0aba0'));
 withSurface('water',()=>cyl(0,.19,0,.96,.018,'#79b7c7'));
 withSurface('stone',()=>{cyl(0,.21,0,.22,.48,'#c2b9a6',.15);cyl(0,.66,0,.62,.12,'#d0c7b6',.32);cyl(0,.78,0,.13,.35,'#bcb3a5',.10);cyl(0,1.11,0,.34,.09,'#cec4b1',.18)});
 withSurface('water',()=>{cyl(0,.8,0,.28,.022,'#8ac7d4');cyl(0,1.21,0,.05,.25,'#b3dce5');for(let i=0;i<8;i++){let a=i*Math.PI/4;cyl(.46*Math.cos(a),.23,.46*Math.sin(a),.018,.45,'#9cccd7')}})
}
function umbrella(){
 cyl(0,.045,0,.28,.55,'#9b8267');cyl(0,.60,0,.52,.065,'#b69c7e');cyl(0,.67,0,.032,.87,'#888276');
 cyl(0,1.54,0,.88,.30,'#e7cf75',.045);
 for(let i=0;i<4;i++){const a=i*Math.PI/2,x=.66*Math.cos(a),z=.66*Math.sin(a);box(x,.04,z,.29,.30,.31,'#716c60');box(x+.08*Math.cos(a),.31,z+.08*Math.sin(a),.31,.33,.11,'#928675')}
}
function bench(){for(const x of [-.45,.45])box(x,.035,0,.09,.28,.30,'#6e7773');for(let i=0;i<3;i++)box(0,.315,-.13+i*.10,1.18,.045,.085,'#ab8b65');for(let i=0;i<3;i++)box(0,.44+i*.1,.15,1.18,.075,.05,'#a48763')}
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
