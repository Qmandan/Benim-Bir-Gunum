import {buildCafe} from './interiors/cafe.js';
import {buildCity} from './osm/city-world.js';
import {withOffset} from '../engine/geometry.js';
import {offsets} from './bostanli-geography.js';
import {build as publicPlaces,buildStreets} from './bostanli-landmarks.js';
import {build as home} from './home.js';
import {build as school} from './school.js';
import {build as park} from './park.js';
import {build as neighborhood} from './neighborhood.js';
import {build as market} from './market.js';
import {build as petCenter} from './pet-center.js';
import {build as bostanli} from './bostanli.js';
export function buildWorld(){neighborhood();bostanli();publicPlaces();buildStreets();home();for(const [name,fn] of [['school',school],['park',park],['market',market]]){const [x,z]=offsets[name];withOffset(x,0,z,fn)}petCenter();withOffset(6,0,0,buildCafe);buildCity();}

