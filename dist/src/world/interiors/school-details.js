import {box,cyl,ball} from '../../engine/geometry.js';
import {matBox,bookStack,curtain,framedPicture,ceilingLight,potPlant} from './shared.js';
// Fictional classroom, no real classroom or security layout.
export function schoolDetails(){
 for(const x of [19,25])curtain(x,-11.64,2.4);
 for(const x of [18.8,25.1])for(const z of [-7.8,-5.2]){
  matBox('laminate',x,.785,z,1.64,.035,.67,'#d8b58b');
  box(x-.30,.829,z,.32,.018,.46,'#faf4e2');
  for(let j=0;j<5;j++)box(x-.30,.849,z-.13+j*.065,.26,.006,.014,'#acc0bb');
  box(x+.24,.832,z,.32,.05,.29,'#a3bdb0');
  for(let j=0;j<3;j++)box(x+.12+j*.11,.887,z+.02,.035,.035,.34,['#e6b46e','#af847e','#7faeb2'][j]);
  matBox('steel',x,.33,z,1.35,.06,.10,'#a0a5a1');
 }
 matBox('wood',22,.943,-9.7,2.45,.045,.78,'#c4a47d');
 bookStack(21.15,.99,-9.7,['#c6a98c','#8ca9a8','#c8b2bf']);
 box(22.5,.99,-9.6,.59,.02,.42,'#f9f1dc');
 for(let j=0;j<3;j++)box(22.5,1.015,-9.71+j*.094,.47,.006,.012,'#a9b4b2');
 matBox('wood',22,1.10,-11.62,3.66,.095,.19,'#ad977b');
 for(let j=0;j<4;j++)box(21.53+j*.22,1.20,-11.55,.17,.035,.04,'#f2efde');
 framedPicture(17.1,1.66,-11.66,1.0,.81,1);
 framedPicture(26.9,1.62,-11.65,.82,.75);
 for(let j=0;j<4;j++)box(26.8,.77,-11.4+j*.28,.18,.34,.045,['#eaa18e','#e4bd75','#8ac5db','#c9a8dc'][j]);
 potPlant(27.0,-11.0,1.51,.55);
 for(const x of [19,25])for(const z of [-9,-5])ceilingLight(x,z,2.87,1.25,.32);
}
