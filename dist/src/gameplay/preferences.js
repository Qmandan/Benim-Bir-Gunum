// Local preferences contain no identifying information.
export const defaults=Object.freeze({quality:'auto',graphicsEngine:'auto',easyWalk:true,lookSpeed:1,voice:true,effects:false});
export function sanitizePreferences(value={}){
 return {quality:['auto','low','high'].includes(value.quality)?value.quality:'auto',graphicsEngine:value.graphicsEngine==='cpu'?'cpu':'auto',easyWalk:value.easyWalk!==false,lookSpeed:[.7,1,1.3].includes(value.lookSpeed)?value.lookSpeed:1,voice:value.voice!==false,effects:value.effects===true};
}
export function readPreferences(){try{return sanitizePreferences(JSON.parse(localStorage.getItem('benim-gunum-settings'))||{})}catch{return {...defaults}}}
export function writePreferences(p){try{localStorage.setItem('benim-gunum-settings',JSON.stringify(sanitizePreferences(p)))}catch{}}

