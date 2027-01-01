import {box,ball,cyl,rug} from '../engine/geometry.js';
import {room,person,windowBack,fence} from './props.js';
export function build(){
room(-3,5,9,16,'#b7d9ee','#e7d6bc',1);windowBack(1,9.15,2.8);
rug(1,12.6,3,2,'#acd3c2');
person(3.5,10.5,'#c6bbe2','#855b46',1.05);
for(let x of [-1.5,3.4]){box(x,.08,14.1,1.5,.12,1,'#c5a7de');ball(x,.24,14.1,.6,.15,.4,'#e9d6ed');cyl(x+.7,0,13.3,.23,.13,'#8fbacc',.28)}
}
