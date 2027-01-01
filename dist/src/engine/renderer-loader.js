// The legacy renderer is intentionally preserved for WebGL-disabled devices.
import {V,triangleSurfaces} from './geometry.js';
import {createRenderer as createLegacyRenderer} from './renderer.js';
export async function createRenderer(canvas){
  try{
    const {createBabylonRenderer}=await import('../../vendor/babylon-renderer.js');
    const renderer=createBabylonRenderer(canvas,V,triangleSurfaces);
    if(renderer)return renderer;
  }catch(error){console.warn('Babylon.js could not start; using compatibility renderer.',error)}
  const fallback=createLegacyRenderer(canvas);
  return {...fallback,mode:fallback.mode||(fallback.software?'canvas':'legacy-webgl')};
}
