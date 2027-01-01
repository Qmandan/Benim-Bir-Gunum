import {box,ball,cyl,mesh} from '../engine/geometry.js';
function wheel(x,z){for(let i=0;i<24;i++){let a=i*Math.PI*2/24;ball(x+Math.cos(a)*.35,.38+Math.sin(a)*.35,z,.065,.065,.065,'#3e4b54',6,4)}ball(x,.38,z,.11,.11,.09,'#a8c9cd',8,4)}
export function bicycleMesh(){return mesh(()=>{wheel(-.52,0);wheel(.52,0);box(0,.36,0,1,.09,.12,'#f2a65b');box(-.05,.4,0,.11,.45,.1,'#f2a65b');box(.47,.4,0,.1,.65,.10,'#f2a65b');box(-.14,.84,0,.32,.1,.19,'#53646b');box(.48,1.04,0,.1,.09,.58,'#6e9fa9');box(.62,.73,0,.35,.32,.4,'#d2ad72')})}
