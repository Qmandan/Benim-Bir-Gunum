import {box,ball,cyl,withSurface} from '../../engine/geometry.js';
import {softBox} from './soft-furniture.js';
import {matBox,curtain,framedPicture,bookStack,ceilingLight,potPlant,bottle,dish} from './shared.js';
// Additive details are anchored to existing furniture/walls. Previous solid
// footprints and gameplay targets remain unchanged.
export function homeDetails(){
 // Bedroom: pleated curtains, cover stitching, headboard, bedside study area.
 curtain(-8,-12.65,2.6);
 // Bedside timber skirting and cloth headboard stitching.
 for(const x of [-10.96,-10.52,-10.08,-9.64])ball(x,.99,-12.02,.031,.031,.016,'#957c9e',8,4);
 for(const z of [-12.79])matBox('wood',-8,.052,z,7.65,.12,.065,'#cab6a5');
 for(const x of [-11.86,-4.14])matBox('wood',x,.052,-8.5,.065,.12,8.55,'#cab6a5');
 for(let i=0;i<3;i++)matBox('wood',-5.1,.14+i*.20,-5.94,1.15,.17,.045,'#d6b9cf');
 bookStack(-6.35,.78,-11.85,['#a0b5be','#dba88c','#d6c3a5']);
 cyl(-5.53,.78,-11.88,.10,.04,'#a4aaa8');cyl(-5.53,.82,-11.88,.025,.36,'#929d9a');cyl(-5.53,1.16,-11.88,.15,.17,'#d6c29b',.08);
 framedPicture(-10.0,1.60,-12.76,.72,.64);
 matBox('wood',-5.05,.058,-6.43,1.1,.075,.63,'#ddc8af');
 for(const x of [-10.75,-9.85])softBox(x,.98,-11.62,.72,.065,.58,'#fff8ed','textile');ceilingLight(-8,-8.5);
 // Bathroom: glazed wall tile, medicine cabinet, basin rim, faucet and fixtures.
 matBox('ceramic',0,.16,-12.83,7.7,1.12,.055,'#dde7e6');
 matBox('ceramic',-3.83,.18,-8.5,.06,1.0,8.55,'#d9e4e3');
 matBox('steel',-2.5,.99,-11.63,.052,.17,.055,'#bac8c9');
 matBox('steel',-2.5,1.14,-11.48,.052,.05,.32,'#b9c7c6');
 for(const x of [-2.94,-2.05])bottle(x,1.02,-11.28,'#cfe4db','#79a7a1',.75);
 matBox('ceramic',2.4,.69,-10.03,1.87,.10,.17,'#f1eee8');
 for(const x of [1.55,3.25])matBox('ceramic',x,.69,-11.2,.18,.10,2.40,'#f4f1e8');
 matBox('steel',2.65,.72,-12.22,.065,.29,.08,'#b6c3c3');matBox('steel',2.65,.98,-12.11,.065,.055,.27,'#b6c3c3');
 matBox('ceramic',2.75,.01,-6.14,.56,1.02,.43,'#f4f1e9');
 matBox('steel',2.82,1.04,-6.12,.15,.035,.08,'#b8c4c4');
 matBox('textile',2.90,1.2,-12.65,.55,.75,.06,'#dcb981');
 ceilingLight(0,-8.5);
 // Kitchen: shaker cupboard fronts, oven, hob, utensils and fridge handles.
 matBox('ceramic',10.0,1.06,-12.79,3.7,.85,.055,'#e5d3be');
 for(const z of [-12.20,-11.42,-10.64]){
  matBox('wood',9.82,.12,z,.055,.70,.69,'#acc0ad');
  matBox('steel',9.78,.59,z,.045,.045,.30,'#a5aaa6');
 }
 matBox('laminate',10.73,1.04,-11.05,.79,.035,.69,'#757d7b');
 for(const [x,z] of [[10.51,-11.24],[10.94,-11.24],[10.51,-10.86],[10.94,-10.86]])cyl(x,1.08,z,.145,.012,'#3e4647');
 matBox('steel',10.0,.82,-11.05,.065,.095,.67,'#b6bdba');
 matBox('laminate',9.99,.34,-11.05,.065,.44,.67,'#414d50');
 matBox('glass',9.95,.42,-11.05,.024,.28,.54,'#5f6b6b');
 for(const z of [-11.24,-11.05,-10.86])matBox('steel',9.91,.83,z,.06,.065,.07,'#d5d6d1');
 matBox('steel',6.56,1.38,-11.35,.085,.44,.075,'#aebbb6');matBox('steel',6.56,.75,-11.35,.085,.24,.075,'#aebbb6');
 curtain(8,-12.65,2.7,1.13,1.36);
 dish(8.75,.96,-7.45);bottle(8.5,.96,-7.1,'#b7d8dc','#7ba7a7');
 ceilingLight(8,-8.5);
 // Living room: padded cushions, television frame, book and a plant on cabinet.
 softBox(-10.5,.72,1.1,1.24,.17,1.00,'#b9c9bb');
 softBox(-10.5,.72,2.25,1.24,.17,1.00,'#b9c9bb');
 softBox(-10.5,.72,3.4,1.24,.17,1.00,'#b9c9bb');
 for(const z of [1.0,3.25])softBox(-10.95,1.0,z,.25,.39,.60,'#dfcbae');
 softBox(-10.65,.88,3.50,.58,.055,.72,'#b48c76','quilt');
 matBox('laminate',-5.27,.70,2.10,.025,.74,1.48,'#263b43');
 bookStack(-8.3,.55,1.52,['#d0a980','#92aaa1']);potPlant(-5.13,3.0,.60,.65);
 ceilingLight(-8,2.5);
 // Corridor runner and flush ceiling lights.
 for(const x of [-8,0,8])ceilingLight(x,-2.5,2.87,.75,.52);
}
