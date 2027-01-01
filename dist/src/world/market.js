import {box,ball,cyl} from '../engine/geometry.js';
import {room,windowBack,person,table,flower} from './props.js';
export function build(){
room(29,43,5,16,'#d4e4bc','#e5ddbf',36);
windowBack(32,5.15,2.6);windowBack(40,5.15,2.6);
box(36,2.65,16.22,4,.5,.16,'#69a477');
for(const [x,z,c] of [[31,8,'#e6ab79'],[41,8,'#97bf9e'],[31,12,'#e5bd8a'],[41,12,'#a0c6dc']]){
 box(x,0,z,1.25,1.55,2.8,'#e0c7a3',true);
 for(let h of [.3,.72,1.14]){box(x,h,z,1.36,.09,2.84,'#aa8862');
 for(let k=0;k<5;k++){let p=z-1.1+k*.53;if(c==='#e6ab79')ball(x+.15,h+.23,p,.23,.2,.23,k%2?'#e98c61':'#eac36c');else box(x+.15,h+.1,p,.45,.28,.34,k%2?c:'#f7eacc');}}
}
table(39.2,14,.95,2.2,.85,'#b68e69');box(39.2,.86,14,.62,.30,.52,'#566871');box(39.2,1.12,14,.54,.1,.36,'#94d0be');person(40.6,14,'#80b6a4','#765342',1.1);
box(35.2,.01,14.0,2,1.2,.55,'#d9b98b',true);for(let i=0;i<4;i++)box(34.5+i*.43,1.22,14,.35,.2,.43,'#b6d4a7');
flower(30,16.5,'#efacb8');flower(42,16.5,'#efce7b');
}
