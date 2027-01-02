import {softBox} from './interiors/soft-furniture.js';
import {box,ball,cyl,rug,withOffset,withSurface} from '../engine/geometry.js';
import {homeDetails} from './interiors/home-details.js';
import {tree,room,windowBack,table,chair,person,flower,book,fence} from './props.js';
export function build(){
room(-12,-4,-13,-4,'#ede1ef','#d5b295',-8);room(-4,4,-13,-4,'#d2e6e8','#e1e6e2',0,'ceramic');room(4,12,-13,-4,'#f0dfbf','#d8c6ae',8,'ceramic');
windowBack(-8,-12.86,2.6);windowBack(0,-12.86,2.35);windowBack(8,-12.86,2.7);
rug(-8,-8.6,3.6,2.9,'#d7a6dc');softBox(-10.3,.1,-10.4,2.1,.44,3.4,'#e6d8c6','textile',true);softBox(-10.3,.52,-10.4,2.02,.23,3.3,'#fdf7ec');softBox(-10.3,.69,-9.92,2.04,.25,2.18,'#bb9cce','quilt');softBox(-10.74,.74,-11.62,.81,.26,.67,'#f9f5eb');softBox(-9.86,.74,-11.62,.81,.26,.67,'#f9f5eb');softBox(-10.3,.12,-12.18,2.26,1.11,.25,'#b39aba','textile');table(-6,-11.85,1.5,.65,.76,'#bfe4db');flower(-5.6,-11.84,'#f39dc0');box(-5.1,0,-6.4,1.36,2.1,.85,'#bba2d5',true);for(let i=0;i<2;i++)box(-5.45+i*.67,.1,-5.95,.62,1.92,.06,'#e3c4ee');ball(-5.16,1.1,-5.9,.07,.07,.07,'#b29976');ball(-5.03,1.1,-5.9,.07,.07,.07,'#b29976');box(-11.1,0,-5.1,1.1,.67,.65,'#f6d798',true);ball(-11.1,.87,-5.1,.26,.22,.23,'#e1a56e');ball(-11.32,1.05,-5.1,.12,.12,.1,'#e1a56e');ball(-10.88,1.05,-5.1,.12,.12,.1,'#e1a56e');
rug(0,-7.8,2.7,2.5,'#92dfe2');box(-2.5,0,-11.4,1.25,.9,.83,'#f9f6e9',true);box(-2.5,.88,-11.4,1.34,.12,.94,'#fffefd');ball(-2.5,1,-11.3,.47,.11,.31,'#c4d9df');cyl(-2.5,.98,-11.75,.07,.24,'#91bac8');box(-2.5,1.47,-12.84,1.25,.96,.1,'#e8f5f5');box(-2.5,1.55,-12.78,1.08,.8,.04,'#91c9d7');box(-3.03,.99,-11.36,.24,.07,.09,'#60bf99');cyl(-2.0,1.01,-11.36,.08,.16,'#f3a6c7');box(2.4,.1,-11.2,1.95,.52,2.6,'#faf9ed',true);box(2.4,.63,-11.2,1.72,.06,2.32,'#a5d9e6');box(2.4,.69,-12.2,1.7,.12,.22,'#fff7ed');box(2.9,1.2,-12.78,.65,.83,.09,'#fbcc86');box(2.75,0,-5.9,.68,.77,.68,'#eee4f7',true);ball(2.75,.8,-5.9,.37,.18,.37,'#f9f7ee');
box(10.75,0,-11.15,1.75,.9,3.05,'#a6c9b7',true);box(10.75,.9,-11.15,1.88,.13,3.2,'#f7e7bb');box(10.7,1,-12,.9,.03,.78,'#c5dce2');cyl(10.7,1.03,-12,.045,.2,'#779fa4');box(6.0,0,-11.85,1.5,2.24,.86,'#f6f3e8',true);box(6,1.18,-11.37,1.45,.07,.06,'#c6d6d5');box(6.6,.67,-11.34,.1,.45,.08,'#92b4b1');table(8.35,-7.45,2.7,1.45,.92);chair(8.35,-6.33,'#f3b07c');chair(8.35,-8.65,'#f3b07c');cyl(7.7,.94,-7.45,.28,.045,'#f5f1df');ball(7.7,1.07,-7.45,.19,.11,.15,'#e2a855');cyl(8.5,.92,-7.47,.13,.32,'#98cde7');ball(9.1,1.04,-7.43,.13,.13,.13,'#ee7669');person(10.5,-7.4,'#eea6ad','#966744',1.13);
// A continuous indoor hall joins bedroom, bathroom, kitchen and living room.
withSurface('wood',()=>box(0,.001,-2.5,24,.045,3,'#d9b999'));
box(-12,0,-2.5,.22,3.15,3,'#f6cfba',true);
box(12,0,-2.5,.22,3.15,3,'#ffe0aa',true);
box(-10.6,0,-1,2.8,3.15,.24,'#f6cfba',true);box(-4,0,-1,5.2,3.15,.24,'#f6cfba',true);box(-8,2.35,-1,2.4,.8,.25,'#f6cfba');
box(6.7,0,-1,10.6,3.15,.24,'#f6cfba',true);
box(0,2.35,-1,2.8,.8,.25,'#f6cfba');
box(0,3.15,-2.5,24.36,.18,3.36,'#f8e6c6');
box(0,3.34,-2.5,24.9,.19,3.8,'#94b8ae');
rug(0,-2.5,8,1.5,'#9ecfbd');
// Living room lies immediately south of bedroom, with corridor access through north side.
withSurface('wood',()=>box(-8,.001,2.5,8,.045,7,'#d7b28f'));
box(-12,0,2.5,.22,3.15,7,'#f6cfba',true);
box(-4,0,2.5,.22,3.15,7,'#f6cfba',true);
box(-8,0,6,8,3.15,.22,'#f6cfba',true);
box(-8,3.15,2.5,8.36,.18,7.36,'#f8e6c6');
box(-8,3.34,2.5,8.9,.19,7.8,'#94b8ae');
// Open a passage in the hall's south wall is constructed in the hall below.
withOffset(0,0,-4.5,()=>{
rug(-8,8.5,4.1,3,'#a0d5c1');softBox(-10.45,.08,6.0,1.5,.62,3.3,'#9eb8a8','textile',true);softBox(-11.05,.58,6,.35,.55,3.3,'#88a597');for(let z of [4.6,7.4])softBox(-10.4,.65,z,1.5,.29,.34,'#8eac9e');table(-8.3,6,1.4,1.4,.5);book(-8.2,.51,6,'#e99a78');box(-5.15,.1,6.6,1.25,.55,2.3,'#e6b481',true);box(-5.15,.65,6.6,.15,.82,1.6,'#454e65');flower(-5.2,5,'#feafba');person(-6.2,9.1,'#95b8e4','#654d3d',1.13);
});
// Toy corner and household objects
box(-10.6,.10,-7.0,1.20,.38,.76,'#eeb678',true);box(-10.6,.50,-7,.82,.08,.43,'#70b5bb');box(-10.85,.58,-7,.2,.23,.2,'#e88f78');
box(3.1,.02,-2.4,1.1,.15,.7,'#d8ba91');ball(3.0,.18,-2.4,.26,.08,.24,'#95bfd0');ball(3.5,.18,-2.4,.26,.08,.24,'#e2b379');
box(-9.8,.05,4.7,1.6,.15,.95,'#c9a4e0');ball(-9.8,.22,4.7,.65,.15,.38,'#e4caed');
box(-11.72,0,3.2,.38,1.62,1.7,'#d3a277',true);for(let z of [2.7,3.1,3.5])box(-11.5,.7,z,.18,.38,.20,'#82bdb4');
homeDetails();
}
