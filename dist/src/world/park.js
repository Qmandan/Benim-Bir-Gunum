import {box,ball,cyl,rug} from '../engine/geometry.js';
import {tree,room,windowBack,table,chair,person,flower,book,fence} from './props.js';
export function build(){
box(15,.012,15,14,.04,12,'#d2d894');rug(11,12,4.4,3.5,'#f3c87b'); // sandbox
box(11,.05,12,4,.12,3,'#efce8c');for(let dx of [-1.9,1.9])box(11+dx,0,12,.19,.34,3.2,'#d59468');for(let dz of [-1.5,1.5])box(11,0,12+dz,4,.34,.19,'#d59468');cyl(11,.18,12,.21,.32,'#ee8b77',.3);cyl(10.4,.18,12.4,.16,.18,'#7ec5d5',.21);
for(let x of [17,20])for(let z of [10,12.3])box(x,0,z,.14,2.9,.14,'#e9a65b',true);box(18.5,2.85,11.15,3.35,.19,.21,'#df8e55');for(let x of [17.7,19.4]){for(let dx of [-.25,.25])box(x+dx,.7,11.15,.036,2.16,.036,'#7b8786');box(x,.6,11.15,.66,.13,.42,'#f5ba6b')}
for(let z of [17,19])box(19,0,z,.19,1.65,.19,'#ed9c73',true);box(19,1.62,18,1.2,.15,2.3,'#efbb65');for(let i=0;i<12;i++)box(19-i*.15,1.55-i*.13,19,.31,.14,1.0,'#f49279');for(let i=0;i<6;i++)box(19.7,i*.26,18.6,.26,.13,1.2,'#80c0c5');person(13.5,17,'#d6a7e7','#935b42',.88);person(10,18.7,'#9dccbe','#6d523d',.87);
fence(7,21,24,21);fence(24,8,24,21);fence(7,8,7,11);fence(7,15,7,21);
// Picnic bench and small flower garden.
box(21.7,.48,16,1.55,.15,.7,'#d1a279',true);for(let x of [21.15,22.25])box(x,0,16,.14,.48,.55,'#8e8f7e');box(21.7,.65,16.28,1.55,.42,.12,'#d1a279');
for(let j=0;j<4;j++)flower(8.0+j*.5,20,'#f4bdcc');
}
