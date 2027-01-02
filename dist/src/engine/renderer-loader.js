// Both renderers use the very same loaded photo atlas. Passing the provider
// explicitly also works when the Babylon adapter is compiled separately.
import {loadPhotoSurfaces} from './materials/photo-surfaces.js';
import {surfacePixels} from './materials/surfaces.js';
import {V,triangleSurfaces,triangleDetails} from './geometry.js';
import {softwareRenderer} from './software-renderer.js';
export async function createRenderer(canvas,{preferSoftware=false,initialFrame}={}){
  const photoTextures=await loadPhotoSurfaces();
  if(!preferSoftware){
    try{
      const {createBabylonRenderer}=await import('../../vendor/babylon-renderer.js');
      const renderer=createBabylonRenderer(canvas,V,triangleSurfaces,surfacePixels,{details:triangleDetails,initialFrame});
      if(renderer)return {...renderer,canvas,photoTextures};
    }catch(error){console.warn('Babylon.js could not start; using textured compatibility renderer.',error)}
    // WebGL may have already claimed the original canvas.
    const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;
  }
  return {...softwareRenderer(canvas),canvas,photoTextures};
}

