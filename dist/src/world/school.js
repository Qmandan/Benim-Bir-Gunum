import {box,ball,cyl,rug} from '../engine/geometry.js';
import {schoolDetails} from './interiors/school-details.js';
import {tree,room,windowBack,table,chair,person,flower,book,fence} from './props.js';
export function build(){
room(16,28,-12,-2,'#e9e0cc','#d1bda2',22,'ceramic');windowBack(19,-11.85,2.4);windowBack(25,-11.85,2.4);box(22,1.16,-11.84,3.7,1.32,.13,'#9e7d57');box(22,1.26,-11.73,3.47,1.08,.12,'#497d71');for(let i=0;i<3;i++){box(21.2+i*.78,1.9,-11.64,.45,.065,.025,'#f8f5d4');box(21.4+i*.78,1.55,-11.64,.07,.28,.025,'#e2e6b8')}table(22,-9.7,2.6,.85,.93);person(24.3,-10.25,'#91c8d8','#765542',1.12);for(let x of [18.8,25.1])for(let z of [-7.8,-5.2]){table(x,z,1.75,.75,.75,'#e8bc85');chair(x,z+.83,'#8acbbd');book(x-.2,.76,z,'#e87c82');book(x+.3,.76,z,'#67adb4')}person(26.65,-5.2,'#efbc62','#543c33',.83);rug(22,-4.3,2.3,3.0,'#9ac9d2');
// Classroom activity corners and second friend.
person(17.4,-10.1,'#e7b56c','#9a6e47',.83);
box(27.2,0,-10.8,.75,1.5,1.55,'#a2c6bb',true);for(let j=0;j<4;j++)box(26.8,.7,-11.4+j*.28,.18,.38,.20,['#eaa18e','#e4bd75','#8ac5db','#c9a8dc'][j]);
table(23.7,-3.65,1.4,.7,.68,'#b6cfa8');box(23.65,.7,-3.65,.48,.025,.38,'#fff9e8');for(let j=0;j<4;j++)box(23.9+j*.09,.73,-3.75,.055,.05,.26,['#d88890','#97c5c0','#e6b45f','#9b88bf'][j]);
schoolDetails();
}
