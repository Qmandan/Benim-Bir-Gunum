import {box,ball,cyl,withSurface} from '../../engine/geometry.js';
import {room,windowBack,table,chair,person} from '../props.js';
import {matBox,curtain,framedPicture,ceilingLight,potPlant,bottle,dish} from './shared.js';
// Standalone fictional Park Kafe interior. Coordinates isolated from true GIS.
export function buildCafe(){
 room(68,79,-13,-4,'#e2dfd0','#d3bd9d',74,'wood');
 windowBack(70.1,-12.85,2.8);windowBack(76.9,-12.85,2.8);
 curtain(70.1,-12.65,2.8);curtain(76.9,-12.65,2.8);
 // Service counter, coffee machine, display and water bottles.
 matBox('wood',74,0,-11.5,3.8,1.0,.9,'#a89272',true);
 matBox('laminate',74,1.0,-11.5,3.98,.075,.99,'#e5dfcf');
 matBox('steel',72.75,1.075,-11.52,.68,.54,.48,'#a8b2ae');
 box(72.75,1.28,-11.255,.52,.17,.055,'#405356');
 for(const x of [72.57,72.92])cyl(x,1.09,-11.19,.12,.16,'#f1e8d6');
 // Display case is open on the rendered side; original food models.
 matBox('steel',74.45,1.08,-11.5,1.38,.08,.65,'#a9b2ac');
 for(const x of [74.02,74.42,74.84]){
  dish(x,1.17,-11.48,'#f5eee1',.8);
  ball(x,1.24,-11.48,.16,.084,.105,'#c89d6d',9,5);
 }
 matBox('glass',74.45,1.18,-11.14,1.38,.34,.035,'#9bc2c5');
 matBox('steel',74.45,1.53,-11.5,1.38,.035,.69,'#b0b8b1');
 for(const x of [75.2,75.5,75.8])bottle(x,1.08,-11.5,'#b8d9dc','#81aaa8',.9);
 person(73.8,-12.22,'#8ca99c','#765942',1.10);
 // Table and seating placed apart from central aisle.
 for(const x of [70.4,77.0])for(const z of [-7.45,-9.6]){
  table(x,z,1.45,1.02,.83,'#c8b28d');chair(x,z+.90,'#a9b7a3');
  dish(x-.28,.87,z,'#f5eee2',.8);cyl(x+.26,.86,z,.10,.19,'#add1cf');
  potPlant(x,z+.26,.88,.42);
 }
 framedPicture(74.0,1.85,-12.74,1.5,.85);
 potPlant(68.6,-12.2,0,.85);potPlant(78.35,-12.25,0,.85);
 for(const x of [70.4,77])for(const z of [-7.45,-9.6]){
  cyl(x,2.4,z,.035,.47,'#8c8f84');cyl(x,2.25,z,.34,.17,'#b39b6b',.14);cyl(x,2.245,z,.28,.018,'#fff1cc');
 }
 ceilingLight(74,-7.6,2.86,1.3,.48);
}
