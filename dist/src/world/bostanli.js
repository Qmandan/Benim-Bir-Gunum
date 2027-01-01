// Fictitious child-friendly layout inspired by public Bostanlı coastal features.
// All dimensions are game units, not surveyed geographic coordinates.
import {box,ball,cyl,addSolid} from '../engine/geometry.js';
import {tree,person,flower,table} from './props.js';

function bench(x,z,shade='#bc916b'){
  box(x,.43,z,1.65,.15,.62,shade,true);box(x,.58,z+.25,1.65,.39,.13,shade);
  for(let dx of [-.64,.64])box(x+dx,0,z,.13,.43,.5,'#637c80');
}
function lamp(x,z){cyl(x,0,z,.075,3.4,'#627d82');ball(x,3.42,z,.25,.19,.25,'#ffefbb')}
function apartment(x,z,w,d,floors,color){
  let h=floors*2.8;
  box(x,0,z,w,h,d,color,true);box(x,h,z,w+.28,.25,d+.3,'#d8d3c8');
  for(let f=0;f<floors;f++){
    let y=.8+f*2.8;
    for(let dx of [-w*.29,w*.02,w*.31]){
      box(x+dx,y,z+d/2+.025,w*.16,1.34,.10,'#f3eee3');
      box(x+dx,y+.1,z+d/2+.085,w*.13,1.12,.04,'#70a8b8');
      box(x+dx,y+.1,z+d/2+.13,.055,1.12,.04,'#dfe9e4');
      if(f>0){box(x+dx,y-.23,z+d/2+.42,w*.21,.16,.80,'#dfd6c9');box(x+dx,y-.05,z+d/2+.78,w*.21,.66,.07,'#759598');for(let k=-1;k<=1;k++)box(x+dx+k*w*.075,y-.05,z+d/2+.81,.045,.66,.04,'#e0eae4')}
    }
    for(let dz of [-d*.25,d*.21]){
      box(x+w/2+.03,y,z+dz,.10,1.35,d*.21,'#f3eee2');box(x+w/2+.1,y+.12,z+dz,.04,1.1,d*.17,'#81b5bf');
    }
  }
  box(x,0,z+d/2+.09,1.1,2.3,.16,'#466d75');box(x,2.35,z+d/2+.40,1.5,.13,.88,'#c6b8a3');
}
function ferry(x,z){
  // Original small passenger-ferry silhouette with windows and railings.
  box(x,.02,z,8.5,.56,2.65,'#4e849d');box(x,.56,z,8.05,.19,2.5,'#ecece1');
  box(x, .75,z,5.35,1.27,2.22,'#f2f1dc');box(x,2.02,z,5.2,.19,2.42,'#f6f2df');
  for(let dx=-2;dx<=2;dx+=.59){box(x+dx,1.12,z-1.13,.43,.64,.08,'#487789');box(x+dx,1.12,z+1.13,.43,.64,.08,'#487789')}
  box(x+.75,2.21,z,1.55,.82,1.60,'#eaece3');box(x+.75,2.47,z-.82,1.23,.37,.07,'#548491');
  cyl(x-1.05,2.21,z,.19,.75,'#eaab64');
  for(let dx=-3.8;dx<4;dx+=.75)for(let side of [-1,1])box(x+dx,.74,z+side*1.23,.055,.40,.05,'#d3e2df');
  for(let side of [-1,1])box(x,.99,z+side*1.23,7.9,.06,.05,'#d3e2df');
}
function palm(x,z){cyl(x,0,z,.155,3.4,'#a48962',.095);for(let i=0;i<8;i++){let a=i*Math.PI/4;ball(x+Math.cos(a)*.7,3.5-Math.abs(Math.sin(a))*.15,z+Math.sin(a)*.7,.62,.22,.62,'#4d9f80',8,4)}ball(x,3.62,z,.39,.32,.39,'#6baa74',8,4);addSolid(x-.24,x+.24,z-.24,z+.24)}
export function build(){
  // Wider land, seaside promenade and a blue segregated bicycle lane.
  box(12,-.18,18,70,.15,74,'#8dca88');
  box(12,-.035,27,66,.04,5.8,'#e8d8bb');
  box(12,.006,34,66,.045,13,'#e8ddc7');
  box(12,.055,26.6,66,.026,2.4,'#609fb5');
  for(let x=-17;x<45;x+=3.5)box(x,.083,26.6,1.5,.009,.075,'#e7efdc');
  box(12,.012,41.8,66,.055,3.2,'#b4c2bc');
  // Water and sparkling wave bands. Sea boundary is independent of graphics.
  box(12,-.43,62,110,.45,39,'#4dacc9');
  for(let j=0;j<7;j++)for(let i=0;i<12;i++){let xx=-41+i*8.2+(j%2)*2,zz=45+j*3.3;box(xx,.035,zz,3.9,.014,.04,j%2?'#8fcfe0':'#68bdd1')}
  // The Bostanlı Creek-inspired channel. A broad pedestrian bridge links both banks.
  box(29.5,.014,35,3.8,.061,20,'#55a8bf');
  box(29.5,.088,32.4,4.65,.12,3.8,'#dbc39b');
  for(let i=0;i<11;i++)box(27.3+i*.43,.21,32.4,.36,.018,3.8,'#e9cfa5');
  for(let z of [30.58,34.22]){
    box(29.5,.22,z,4.65,.09,.11,'#638f91');box(29.5,.94,z,4.65,.1,.1,'#638f91');
    for(let x=27.2;x<31.9;x+=.75)box(x,.22,z,.085,.81,.085,'#638f91');
  }
  // Creek banks prohibit falling into water; entrance to the bridge stays open.
  for(let x of [27.28,31.72])for(let range of [[25,30.4],[34.4,44]]){let mid=(range[0]+range[1])/2,len=range[1]-range[0];box(x,.02,mid,.13,.92,len,'#719a9c');for(let z=range[0];z<range[1];z+=1.6)box(x,.02,z,.17,1,.13,'#658a8e')}
  addSolid(27.36,31.64,25,30.40);addSolid(27.36,31.64,34.40,44);
  // Sea edge rail; no swimming or road hazards in the child simulation.
  for(let x=-18;x<45;x+=1.7)box(x,.07,43.25,.13,.9,.13,'#739b9f');
  box(12,.95,43.25,66,.12,.13,'#739b9f');box(12,.42,43.25,66,.085,.085,'#739b9f');
  addSolid(-19,46,43,44.4);
  // Broad wooden sunset seating platform and a shaded gathering place.
  box(-8,.064,38.8,10,.10,6.4,'#c7a47c');
  for(let i=0;i<25;i++)box(-12.8+i*.4,.175,38.8,.33,.024,6.4,'#e2c29a');
  for(let x of [-11.1,-7.5,-3.8]){
    box(x,.11,40.6,2.25,.22,1.7,'#a98a63',true);box(x,.33,41.0,2.25,.2,.8,'#c7a47c');
    box(x,.53,41.4,2.25,.16,.5,'#d9b68c');
  }
  for(let x of [-14.7,-1.5,8,16,23,35,43]){palm(x,36.4);lamp(x+1.15,39.0)}
  for(let x of [-15,1,10,20,35,43])bench(x,38.9);
  // Coastal kiosk, shaded picnic lawn and open sports corner.
  box(3.5,0,32.2,3.2,1.2,1.8,'#f4cda2',true);box(3.5,1.2,32.2,3.35,.15,1.95,'#b69571');
  for(let dx of [-1.45,1.45])box(3.5+dx,1.34,32.2,.13,1.17,.13,'#7a9b9b');
  for(let k=0;k<7;k++)box(2.05+k*.48,2.51,32.2,.47,.14,2.4,k%2?'#f8ecdc':'#ed9f8a');
  person(3.5,33.5,'#88b9ae','#674e3c',1.06);
  box(16,.026,32,10,.04,4.2,'#a2ca90');
  for(let x of [13.0,19]){table(x,31.6,1.55,.82,.68,'#d6b18b');bench(x,30.85);bench(x,32.35)}
  // Stylised ferry landing. Ferry stays beyond the shore railing.
  box(39,.066,40.8,9.2,.12,3.8,'#c0baa9');
  for(let x of [35.2,42.8])box(x,.17,40.7,.22,2.65,.22,'#728d91');
  box(39,2.82,40.7,8.4,.21,2.85,'#80aab7');
  box(39,2.25,39.2,5.2,.5,.13,'#e8eee3');
  ferry(40,49.7);ferry(-34,62);
  // Original waterfront apartment façades, arranged as non-enterable background buildings.
  for(let [x,z,w,d,f,c] of [[-16,-7,4.6,7.5,3,'#d8c2aa'],[-16,6,4.5,5.3,4,'#dcdbca'],[-16,16,4.6,6,3,'#d5b9a6'],[-8,-17.4,7,4.3,4,'#e0d7c6'],[3,-17.4,7,4.3,3,'#dac3af'],[34,-9,7,7,4,'#d3d7c8'],[71,-11,4.2,7,3,'#d4b9ac']])apartment(x,z,w,d,f,c);
  for(let x=-45;x<70;x+=9){ball(x,2.6,87+(x%3),8,4,4,'#8aa9a0',8,4);box(x,0,81,3.2,2.4+(Math.abs(x)%4)*.25,2.4,'#c6c7ba')}
}
