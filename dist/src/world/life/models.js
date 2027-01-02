import {mesh,surfaceQuad} from '../../engine/geometry.js';
export {humanMesh} from './models/person.js';
export {carMesh} from './models/vehicle.js';
export function shadowMesh(w,d){return mesh(()=>{const n=14;for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;surfaceQuad([0,0,0],[Math.cos(a)*w/2,0,Math.sin(a)*d/2],[Math.cos(b)*w/2,0,Math.sin(b)*d/2],[0,0,0],'#626e6a',.74)}})}
