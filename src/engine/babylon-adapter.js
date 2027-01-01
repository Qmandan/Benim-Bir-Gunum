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
import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight.js';
import {DirectionalLight} from '@babylonjs/core/Lights/directionalLight.js';
import '@babylonjs/core/Meshes/meshBuilder.js';
import '@babylonjs/core/Materials/standardMaterial.js';
import '@babylonjs/core/Rendering/depthRendererSceneComponent.js';
import '@babylonjs/core/Culling/ray.js';

export const VERTICAL_FOV=2*Math.atan(1/1.28);
export const cameraVector=(a)=>new Vector3(a[0],a[1],a[2]);
export function convertVertexData(raw,first=0,last=raw.length){
  const positions=[], colors=[], indices=[], normals=[];
  for(let i=first;i<last;i+=6){
    positions.push(raw[i],raw[i+1],raw[i+2]);
    colors.push(raw[i+3],raw[i+4],raw[i+5],1);
    indices.push(indices.length);
  }
  VertexData.ComputeNormals(positions,indices,normals,{useRightHandedSystem:true});
  const data=new VertexData();data.positions=positions;data.colors=colors;data.indices=indices;data.normals=normals;
  return data;
}
export function createGameScene(engine,vertices){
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
  const chunks=[];
  const stride=54000*6;
  function buildMesh(name,raw,from=0,to=raw.length){let mesh=new Mesh(name,scene);convertVertexData(raw,from,to).applyToMesh(mesh);mesh.material=mat;mesh.isPickable=false;mesh.useVertexColors=true;return mesh}
  for(let i=0;i<vertices.length;i+=stride){let mesh=buildMesh('neighborhood-'+i,vertices,i,Math.min(i+stride,vertices.length));mesh.freezeWorldMatrix();chunks.push(mesh)}
  const pool=new Map();
  function update({eye,forward,sky,light,entities=[]}){
    camera.position.copyFrom(cameraVector(eye));camera.setTarget(camera.position.add(cameraVector(forward)));camera.upVector.set(0,1,0);
    scene.clearColor.set(sky[0],sky[1],sky[2],1);scene.fogColor.set(sky[0],sky[1],sky[2]);
    hemi.intensity=.92*light;sun.intensity=.4*light;
    let counters=new Map();for(let list of pool.values())for(let obj of list)obj.setEnabled(false);
    for(let entry of entities){
      let i=counters.get(entry.mesh)||0;counters.set(entry.mesh,i+1);
      let list=pool.get(entry.mesh);if(!list){list=[];pool.set(entry.mesh,list)}
      let obj=list[i];if(!obj){obj=buildMesh('moving-object-'+pool.size+'-'+i,entry.mesh.vertices);list.push(obj)}
      obj.position.set(entry.x,entry.y||0,entry.z);
      obj.rotation.y=entry.yaw||0;obj.setEnabled(true);
    }
  }
  return {scene,camera,chunks,update};
}
export function createBabylonRenderer(canvas,vertices){
  if(!Engine.isSupported())return null;
  let engine;
  try{
    engine=new Engine(canvas,true,{preserveDrawingBuffer:false,stencil:false,doNotHandleContextLost:false,powerPreference:'high-performance'},false);
    let game=createGameScene(engine,vertices);
    engine.setHardwareScalingLevel(1);
    return {
      software:false,mode:'babylon',scene:game.scene,
      resize:(w,h)=>engine.setSize(w,h,true),
      draw:frame=>{game.update(frame);game.scene.render()},
      dispose:()=>engine.dispose()
    };
  }catch(error){engine?.dispose();throw error}
}
