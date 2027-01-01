import {box,cyl,ball} from '../engine/geometry.js';
import {table,chair,tree,person} from './props.js';
import {streets} from './bostanli-geography.js';
function road(a,b,w){
 // Fine connected rectangular road segments approximate the named streets.
 let d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.5);
 for(let i=0;i<=n;i++){let t=i/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;box(x,.071,z,w,.014,w,'#c2c4be');if(i%5===0)box(x,.086,z,.16,.008,.45,'#f4f0d5')}
}
export function buildStreets(){for(const s of streets)for(let i=1;i<s.points.length;i++)road(s.points[i-1],s.points[i],2.1)}
export function build(){
 // Extend the land east of the original prototype.
 box(67,-.14,11,46,.13,62,'#8dca88');
 box(67,.001,36,46,.04,14,'#e7d9c1');
 box(67,-.43,62,46,.44,39,'#4dacc9');
 for(let x=46;x<90;x+=1.7)box(x,.07,43.25,.13,.9,.13,'#739b9f');
 box(68,.95,43.25,45,.12,.13,'#739b9f');
 // Original reconstruction of public theatre exterior, not surveyed building geometry.
 box(54,0,25.5,10,4.5,7,'#d1bba6',true);
 box(54,4.5,25.5,10.6,.32,7.5,'#a2b7b9');
 for(let x=50;x<=58;x+=2){box(x,.35,29.05,1.25,2.2,.1,'#557b83');box(x,2.58,29.1,1.2,.18,.13,'#ede3d0');}
 box(54,3.1,29.15,8.4,.7,.2,'#e7e4d9');
 for(let x=50;x<59;x+=1.4)box(x,0,30.1,.12,2.6,.13,'#d7d1c8');
 box(54,2.6,30.1,10,.18,1.6,'#c2ceca');
 // Open square adjacent to the theater/park.
 box(45,.093,25,12,.035,7,'#e4dbcf');
 for(let x=39;x<51;x+=1.5)box(x,.13,25,.035,.008,7,'#bdb8ad');
 cyl(43,.14,25,.95,.26,'#b9bab0');cyl(43,.4,25,.84,.05,'#69b8ca');cyl(43,.45,25,.13,.5,'#b9b4a6');
 // Park Kafe courtyard, on the edge of the playground.
 box(34.1,0,18.5,4.8,2.3,4,'#e0cfb4',true);
 box(34.1,2.3,18.5,5.1,.18,4.4,'#688d78');
 box(34.1,.5,20.52,2.4,1.1,.09,'#7cb5bd');
 for(let [x,z] of [[32,23],[35.5,23]]){table(x,z,1.05,.75,1.05,'#d0bc9b');chair(x-.7,z,'#6e9883');chair(x+.7,z,'#6e9883');box(x,1.9,z,2.1,.12,2.1,'#789c77');}
 person(34,21.8,'#8fb39d','#644e3c',1.05);
 for(let [x,z] of [[30,18],[35,26],[64,20],[73,16],[69,27]])tree(x,z,1.1);
 // Bakery exterior; original design with display windows and awning.
 box(80.5,0,15,6,3,5,'#e4c6a0',true);box(80.5,3,15,6.4,.22,5.2,'#b79d87');
 for(let x of [78.7,82.3]){box(x,.65,17.54,1.65,1.3,.12,'#77aab3');box(x,.7,17.65,1.4,.17,.13,'#c59568');}
 box(80.5,0,17.57,1.1,2.25,.14,'#907e69');for(let i=0;i<9;i++)box(77.75+i*.68,2.48,17.95,.64,.13,1.1,i%2?'#f4ead7':'#c88864');
 // Public landmark identities via projected accessible map labels.
}
