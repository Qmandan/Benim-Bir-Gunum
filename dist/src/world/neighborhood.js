import {box,ball,cyl,rug} from '../engine/geometry.js';
import {tree,room,windowBack,table,chair,person,flower,book,fence} from './props.js';
export function build(){
box(5,-.16,2,100,.15,100,'#9bcf8b');box(12,-.025,2,64,.04,7,'#e8d3ac');box(12,.018,5.9,64,.022,2.9,'#b7bfc2');for(let x=-18;x<43;x+=3)box(x,.042,5.9,1.2,.012,.08,'#fff2d3');for(let x of [0,22,36])for(let j=0;j<5;j++)box(x-.8+j*.4,.044,5.9,.23,.016,2.75,'#fdf6db');box(36,-.012,19,3,.025,8,'#e8d3ac');box(26,.025,24,32,.022,2.6,'#c3a78a');box(11,.051,24,2.2,.009,.14,'#fff1d0');box(15,-.025,7,4,.04,15,'#e8d3ac');box(-8,-.025,5,6,.04,12,'#e8d3ac');
for(let x of [-17,-14,14,45])for(let z of [-15,3,12,23])tree(x,z,.88+((x+z+50)%4)*.1);for(let x of [-3,1,5])tree(x,20,1.1);for(let x of [9,15,21])tree(x,23,1);for(let x of [-13,13])flower(x,-3.5,'#f9a8bf');for(let x of [17,27])flower(x,-1.5,'#ffe979');
for(let x of [-2,4,30]){cyl(x,0,3,.09,2.7,'#6b9291');ball(x,2.72,3,.22,.23,.22,'#fff0b2')}
for(let i=0;i<9;i++){let x=-30+i*9,z=-25-(i%3)*5;ball(x,11+(i%2)*2,z,3.5,1.05,1.5,'#f7fcf6');ball(x+2,11+(i%2)*2,z,.0+2,1.4,1.4,'#fffdf4')}

}
