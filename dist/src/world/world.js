import {build as home} from './home.js';
import {build as school} from './school.js';
import {build as park} from './park.js';
import {build as neighborhood} from './neighborhood.js';
import {build as market} from './market.js';
import {build as petCenter} from './pet-center.js';
export function buildWorld(){neighborhood();home();school();park();market();petCenter();}

