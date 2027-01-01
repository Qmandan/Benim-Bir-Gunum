import {box,ball,cyl,addSolid,withSurface} from '../engine/geometry.js';
import {room,windowBack,person,table,flower} from './props.js';
import {matBox,bottle,ceilingLight} from './interiors/shared.js';
const packs=['#b6c6ad','#d9b891','#c0c9dd','#d5a08e','#e7d3a8'];
function packageBox(x,y,z,color,side){
 matBox('laminate',x,y,z,.30,.37,.24,color);
 box(x+side*.157,y+.09,z,.012,.19,.20,'#f5e8cc');
 box(x+side*.164,y+.125,z,.010,.065,.12,color);
 box(x+side*.163,y+.23,z,.01,.018,.14,'#6c7772');
}
function shelf(x,z,type){
 const side=x<36?1:-1;
 // Preserve original shelf collision rectangle, while replacing solid block
 // with base, back panel, steel posts, and genuinely open shelves.
 addSolid(x-.625,x+.625,z-1.4,z+1.4);
 matBox('steel',x,.035,z,1.24,.17,2.80,'#a5aaa4');
 matBox('laminate',x-side*.56,.20,z,.10,1.34,2.78,'#d5d7cd');
 for(const zz of [z-1.36,z+1.36])matBox('steel',x,.18,zz,1.18,1.37,.085,'#a4aca5');
 for(const h of [.27,.70,1.13]){
  matBox('steel',x,h,z,1.26,.07,2.78,'#c4c7be');
  box(x+side*.635,h+.015,z,.035,.065,2.78,type==='fruit'?'#8d9c6c':type==='fridge'?'#87a8b3':'#bd9972');
  for(let k=0;k<5;k++){
   const zz=z-1.10+k*.52;
   box(x+side*.658,h+.035,zz,.014,.040,.17,'#fff7dd');
   if(type==='fruit'){
    const c=h<.5?'#acb56d':h<1?'#db9c51':'#c56d51';
    box(x,.09+h,zz,.72,.09,.44,'#a48a65');
    for(const dx of [-.18,.13])for(const dz of [-.10,.11])ball(x+dx,h+.21,zz+dz,.13,.129,.13,c,8,5);
   }else if(type==='fridge'){
    bottle(x+side*.14,h+.08,zz,'#eee9db','#839eb0',1.02);
    packageBox(x-side*.19,h+.07,zz,'#e4e9de',side);
   }else if(type==='bread'){
    if(h<.9)ball(x+side*.13,h+.18,zz,.29,.12,.18,'#c6a16a',9,5);
    else packageBox(x+side*.12,h+.07,zz,packs[k%5],side);
   }else packageBox(x+side*.12,h+.07,zz,packs[(k+1)%5],side);
  }
 }
 matBox('steel',x,1.50,z,1.22,.08,2.76,'#a8b0aa');
}
export function build(){
 room(29,43,5,16,'#e0e5d6','#d9d6c9',36,'ceramic');
 windowBack(32,5.15,2.6);windowBack(40,5.15,2.6);
 box(36,2.65,16.22,4,.5,.16,'#69a477');
 shelf(31,8,'fruit');shelf(41,8,'fridge');shelf(31,12,'bread');shelf(41,12,'pet');
 table(39.2,14,.95,2.2,.85,'#b6afa1');matBox('laminate',39.2,.89,14,.94,.06,2.1,'#596563');
 matBox('laminate',39.2,.96,14,.62,.30,.52,'#394e54');box(39.2,1.23,14,.54,.065,.37,'#85b4ac');
 box(39.2,1.29,14,.35,.008,.22,'#c4ded2');person(40.6,14,'#80b6a4','#765342',1.1);
 box(35.2,.01,14.0,2,1.2,.55,'#d9b98b',true);
 for(let i=0;i<4;i++){box(34.5+i*.43,1.22,14,.35,.20,.43,'#b6d4a7');box(34.5+i*.43,1.28,14.225,.20,.09,.018,'#eee4c7')}
 for(const [x,z] of [[32,8],[40,8],[32,12],[40,12]])ceilingLight(x,z,2.86,1.80,.42);
 flower(30,16.5,'#efacb8');flower(42,16.5,'#efce7b');
}
