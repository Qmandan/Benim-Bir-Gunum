import {box,ball,cyl,rug,addSolid,withSurface,withOffset} from '../engine/geometry.js';
import {drawPerson} from './life/models/person.js';
function tree(x,z,s=1){cyl(x,0,z,.22*s,2.7*s,'#a97855',.13*s);ball(x,2.9*s,z,1.2*s,1.55*s,1.1*s,'#5bbf81');ball(x-.65*s,2.45*s,z,.8*s,1*s,.78*s,'#83cf7c');ball(x+.7*s,2.6*s,z,.8*s,1.05*s,.8*s,'#6ccc8c');addSolid(x-.3,x+.3,z-.3,z+.3)}
function wall(x,z,w,d,c){withSurface('paint',()=>box(x,0,z,w,3.15,d,c,true));withSurface('wood',()=>box(x,0,z,w+.02,.12,d+.02,'#dccbb4'))}
function room(x1,x2,z1,z2,c,f,door,floorType='wood'){let w=x2-x1,d=z2-z1,x=(x1+x2)/2,z=(z1+z2)/2;withSurface(floorType,()=>box(x,.001,z,w,.045,d,f));wall(x,z1,w,.22,c);wall(x1,z,.22,d,c);wall(x2,z,.22,d,c);let left=door-1.07-x1,right=x2-door-1.07;wall(x1+left/2,z2,left,.25,c);wall(x2-right/2,z2,right,.25,c);box(door,2.45,z2,2.14,.7,.25,c);box(door,2.40,z2,2.25,.12,.35,'#e4b48c');box(door-1.05,0,z2,.13,2.5,.34,'#d59d72');box(door+1.05,0,z2,.13,2.5,.34,'#d59d72');box(x,3.15,z,w+.36,.18,d+.36,'#f8e6c6');box(x,3.34,z,w+.9,.19,d+.8,'#94b8ae');box(x,3.54,z,w+.72,.12,d+.58,'#78a69c');box(x,2.88,z,.7,.08,.7,'#fff4c1')}
function windowBack(x,z,w){box(x,1.12,z,w,1.38,.075,'#fcf7e6');withSurface('glass',()=>box(x,1.22,z+.05,w-.18,1.18,.045,'#91c1d0'));box(x,1.23,z+.1,.06,1.16,.05,'#fdf9ee');box(x,1.8,z+.1,w-.15,.06,.05,'#fdf9ee');box(x,1.02,z+.12,w+.24,.13,.27,'#f6d7a8')}
function table(x,z,w,d,h,col='#dbab78'){withSurface('wood',()=>{box(x,h-.13,z,w,.16,d,col,true);for(let a of [-1,1])for(let b of [-1,1])box(x+a*(w/2-.12),0,z+b*(d/2-.12),.13,h-.12,.13,'#a87c56')})}
function chair(x,z,col='#f2ab7f'){withSurface('textile',()=>{box(x,.42,z,.57,.13,.61,col,true);box(x,.54,z+.28,.57,.62,.12,col)});withSurface('wood',()=>{for(let a of [-1,1])for(let b of [-1,1])box(x+a*.22,0,z+b*.23,.09,.42,.09,'#b49370')})}
function person(x,z,shirt,hair='#895b42',scale=1){withOffset(x,0,z,()=>drawPerson(Math.abs(Math.round(x+z))%6,0,false,{shirt,hair,scale:scale*1.13,front:1}));addSolid(x-.25*scale,x+.25*scale,z-.25*scale,z+.25*scale)}
function flower(x,z,c){cyl(x,0,z,.22,.27,'#c47754',.27);cyl(x,.27,z,.03,.5,'#55a66e');ball(x,.78,z,.17,.15,.17,c);ball(x,.8,z+.10,.07,.07,.07,'#ffe09b')}
function book(x,y,z,c,w=.25,d=.32){box(x,y,z,w,.055,d,c);box(x+.006,y+.01,z+.013,w-.035,.035,d-.03,'#f9e9da')}
function fence(x1,z1,x2,z2){let len=Math.hypot(x2-x1,z2-z1),n=Math.floor(len/.85);for(let i=0;i<=n;i++){let t=i/n,x=x1+(x2-x1)*t,z=z1+(z2-z1)*t;box(x,0,z,.14,.91,.14,'#f6ebcf');ball(x,.94,z,.09,.09,.09,'#f6ebcf')}let x=(x1+x2)/2,z=(z1+z2)/2;for(let y of [.26,.64])box(x,y,z,Math.abs(x2-x1)+.06,.10,Math.abs(z2-z1)+.06,'#f6ebcf')}

export {tree,wall,room,windowBack,table,chair,person,flower,book,fence};
