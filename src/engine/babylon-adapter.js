import {spatialBatches,smoothNormals} from './mesh-batches.js';
/**
 * Babylon.js adapter: translates the existing game-independent mesh format into
 * Babylon meshes and cameras. Navigation, inventory and simulations are independent.
 */
import {Engine} from '@babylonjs/core/Engines/engine.js';
import {Scene} from '@babylonjs/core/scene.js';
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera.js';
import {Mesh} from '@babylonjs/core/Meshes/mesh.js';
import {VertexData} from '@babylonjs/core/Meshes/mesh.vertexData.js';
import {Vector3} from '@babylonjs/core/Maths/math.vector.js';
import {Color3,Color4} from '@babylonjs/core/Maths/math.color.js';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial.js';
import {PBRMaterial} from '@babylonjs/core/Materials/PBR/pbrMaterial.js';
import {RawTexture} from '@babylonjs/core/Materials/Textures/rawTexture.js';
import {Texture} from '@babylonjs/core/Materials/Textures/texture.js';
import {surfaces,surfacePixels,surfaceUV} from '../../dist/src/engine/materials/surfaces.js';
import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight.js';
import {DirectionalLight} from '@babylonjs/core/Lights/directionalLight.js';
import '@babylonjs/core/Meshes/meshBuilder.js';
import '@babylonjs/core/Materials/standardMaterial.js';
import '@babylonjs/core/Rendering/depthRendererSceneComponent.js';
import '@babylonjs/core/Culling/ray.js';

export const VERTICAL_FOV=2*Math.atan(1/1.28);
export const cameraVector=(a)=>new Vector3(a[0],a[1],a[2]);
export function convertVertexData(raw,first=0,last=raw.length,surface='plain',smooth=false){
  const positions=[], colors=[], indices=[], normals=[],uvs=[];
  for(let i=first;i<last;i+=6){
    positions.push(raw[i],raw[i+1],raw[i+2]);
    colors.push(raw[i+3],raw[i+4],raw[i+5],1);
    indices.push(indices.length);
  }
  for(let i=0;i<positions.length;i+=9){const p=[positions.slice(i,i+3),positions.slice(i+3,i+6),positions.slice(i+6,i+9)];for(const uv of surfaceUV(p,surface))uvs.push(...uv)}
  VertexData.ComputeNormals(positions,indices,normals,{useRightHandedSystem:true});if(smooth)smoothNormals(positions,normals);
  const data=new VertexData();data.positions=positions;data.colors=colors;data.indices=indices;data.normals=normals;data.uvs=uvs;
  return data;
}
export function createGameScene(engine,vertices,surfaceKinds=[]){
  const scene=new Scene(engine);
  scene.useRightHandedSystem=true;
  scene.clearColor=new Color4(.66,.86,.94,1);
  scene.fogMode=Scene.FOGMODE_LINEAR;scene.fogStart=29;scene.fogEnd=105;
  scene.fogColor=new Color3(.66,.86,.94);
  const camera=new FreeCamera('child-camera',new Vector3(0,1.32,0),scene);
  camera.minZ=.08;camera.maxZ=130;camera.fov=VERTICAL_FOV;
  camera.fovMode=0;
  scene.activeCamera=camera;
  const hemi=new HemisphericLight('sky',new Vector3(0,1,0),scene);
  hemi.intensity=.92;hemi.diffuse=new Color3(1,.98,.94);hemi.groundColor=new Color3(.72,.80,.82);
  const sun=new DirectionalLight('sun',new Vector3(-.48,-.88,.35),scene);
  sun.intensity=.4;sun.diffuse=new Color3(1,.87,.70);
  const mat=new StandardMaterial('world-vertex-material',scene);
  mat.backFaceCulling=false;mat.twoSidedLighting=true;mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.015,.015,.015);
  mat.emissiveColor=new Color3(.11,.11,.11);
  // Keep batches below WebGL1 16-bit mesh limits; models use the same adapter.
  const materials=new Map([['plain',mat]]);
  function materialFor(name){
    if(materials.has(name))return materials.get(name);
    const {rgba,normal,size}=surfacePixels(name),config=surfaces[name];
    const m=new PBRMaterial('surface-'+name,scene);
    m.albedoTexture=RawTexture.CreateRGBATexture(rgba,size,size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
    m.albedoTexture.wrapU=Texture.WRAP_ADDRESSMODE;m.albedoTexture.wrapV=Texture.WRAP_ADDRESSMODE;
    m.albedoTexture.anisotropicFilteringLevel=4;
    if(name!=='glass'){
      m.bumpTexture=RawTexture.CreateRGBATexture(normal,size,size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
      m.bumpTexture.gammaSpace=false;m.bumpTexture.level=.48;
    }
    m.albedoColor=Color3.White();m.metallic=0;m.roughness=config.roughness;
    m.backFaceCulling=false;m.twoSidedLighting=true;
    m.emissiveColor=new Color3(.045,.045,.045);
    m.environmentIntensity=.45;m.directIntensity=1.35;
    materials.set(name,m);return m;
  }
  const chunks=[];
  const stride=54000*6;
  function buildMesh(name,raw,from=0,to=raw.length,surface='plain',smooth=false){let mesh=new Mesh(name,scene);convertVertexData(raw,from,to,surface,smooth).applyToMesh(mesh);mesh.material=materialFor(surface);mesh.isPickable=false;mesh.useVertexColors=true;return mesh}
  for(const group of spatialBatches(vertices,surfaceKinds))for(let i=0;i<group.raw.length;i+=stride){let mesh=buildMesh('neighborhood-'+group.name+'-'+group.tile+'-'+i,group.raw,i,Math.min(i+stride,group.raw.length),group.name);mesh.freezeWorldMatrix();chunks.push(mesh)}
  const pool=new Map();
  function update({eye,forward,sky,light,sunDirection,sunColor,entities=[]}){
    camera.position.copyFrom(cameraVector(eye));camera.setTarget(camera.position.add(cameraVector(forward)));camera.upVector.set(0,1,0);
    scene.clearColor.set(sky[0],sky[1],sky[2],1);scene.fogColor.set(sky[0],sky[1],sky[2]);
    hemi.intensity=.92*light;sun.intensity=.4*light;if(sunDirection)sun.direction.copyFrom(cameraVector(sunDirection).normalize());if(sunColor)sun.diffuse.set(...sunColor);
    let counters=new Map();for(let list of pool.values())for(let obj of list)obj.setEnabled(false);
    for(let entry of entities){
      let i=counters.get(entry.mesh)||0;counters.set(entry.mesh,i+1);
      let list=pool.get(entry.mesh);if(!list){list=[];pool.set(entry.mesh,list)}
      let obj=list[i];if(!obj){obj=buildMesh('moving-object-'+pool.size+'-'+i,entry.mesh.vertices,0,entry.mesh.vertices.length,'plain',entry.mesh.smooth);list.push(obj)}
      obj.position.set(entry.x,entry.y||0,entry.z);
      obj.rotation.y=entry.yaw||0;obj.setEnabled(true);
    }
  }
  return {scene,camera,chunks,materials,update};
}
export function createBabylonRenderer(canvas,vertices,surfaceKinds=[]){
  if(!Engine.isSupported())return null;
  let engine;
  try{
    engine=new Engine(canvas,true,{preserveDrawingBuffer:false,stencil:false,doNotHandleContextLost:false,powerPreference:'high-performance'},false);
    let game=createGameScene(engine,vertices,surfaceKinds);
    engine.setHardwareScalingLevel(1);
    return {
      software:false,mode:'babylon',scene:game.scene,
      resize:(w,h)=>engine.setSize(w,h,true),
      draw:frame=>{game.update(frame);game.scene.render()},
      dispose:()=>engine.dispose()
    };
  }catch(error){engine?.dispose();throw error}
}
