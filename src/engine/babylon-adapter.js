import {activeInteriorLights} from '../../dist/src/engine/interior-lighting.js';
import {PointLight} from '@babylonjs/core/Lights/pointLight.js';
import {makeAtmosphere,atmosphereKey} from '../../dist/src/engine/atmosphere.js';
import {ShadowGenerator} from '@babylonjs/core/Lights/Shadows/shadowGenerator.js';
import {createRegionCatalog,createWorldResidency} from './world-residency.js';
import {smoothNormals} from './mesh-batches.js';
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
import {surfaces,surfacePixels,surfaceUV,splitSurfaces} from '../../dist/src/engine/materials/surfaces.js';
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
export function createGameScene(engine,vertices,surfaceKinds=[],textureProvider=surfacePixels,{details=[],initialFrame}={}){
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
  hemi.intensity=.76;hemi.diffuse=new Color3(1,.98,.94);hemi.groundColor=new Color3(.72,.80,.82);
  const sun=new DirectionalLight('sun',new Vector3(-.48,-.88,.35),scene);
  sun.intensity=.60;sun.diffuse=new Color3(1,.87,.70);
  const roomLights=Array.from({length:2},(_,i)=>{const p=new PointLight('room-fixture-'+i,Vector3.Zero(),scene);p.diffuse=new Color3(1,.93,.82);p.range=8;p.intensity=.0;p.setEnabled(false);return p});

  // Sky surrounding the camera: unlit, non-pickable, beyond the neighborhood.
  const dome=new Mesh('atmosphere',scene),domeData=new VertexData(),positions=[],uvs=[],indices=[];
  const cols=32,rows=16;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const u=i/cols,v=j/rows,e=(.5-v)*Math.PI,a=u*Math.PI*2,c=Math.cos(e);positions.push(115*Math.sin(a)*c,115*Math.sin(e),-115*Math.cos(a)*c);uvs.push(u,v)}
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let a=j*(cols+1)+i,b=a+cols+1;indices.push(a,b,a+1,a+1,b,b+1)}
  domeData.positions=positions;domeData.uvs=uvs;domeData.indices=indices;domeData.applyToMesh(dome);
  const skyMat=new StandardMaterial('atmosphere-material',scene);skyMat.disableLighting=true;skyMat.backFaceCulling=false;skyMat.disableDepthWrite=true;skyMat.fogEnabled=false;skyMat.emissiveColor=Color3.Black();
  const initialSky=makeAtmosphere(),skyTexture=RawTexture.CreateRGBATexture(initialSky.rgba,initialSky.width,initialSky.height,scene,false,false,Texture.BILINEAR_SAMPLINGMODE);
  skyTexture.wrapU=Texture.WRAP_ADDRESSMODE;skyTexture.wrapV=Texture.CLAMP_ADDRESSMODE;skyMat.emissiveTexture=skyTexture;skyMat.diffuseColor=Color3.Black();dome.material=skyMat;dome.isPickable=false;dome.infiniteDistance=true;dome.renderingGroupId=0;dome.alwaysSelectAsActiveMesh=true;dome.setEnabled(false);
  let skyKey='',quality='auto',shadows=null;
  function setQuality(value){
    quality=value;
    if(value!=='low'&&!shadows){sun.shadowFrustumSize=42;sun.shadowMinZ=.5;sun.shadowMaxZ=90;shadows=new ShadowGenerator(value==='high'?1024:512,sun);shadows.bias=.0015;shadows.normalBias=.06;shadows.usePoissonSampling=true;shadows.darkness=.28}
    if(value==='low'&&shadows){shadows.dispose();shadows=null}
    for(const mesh of residency.meshes)mesh.receiveShadows=!!shadows;
  }
  const mat=new StandardMaterial('world-vertex-material',scene);
  mat.backFaceCulling=false;mat.twoSidedLighting=true;mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.015,.015,.015);
  mat.emissiveColor=new Color3(.11,.11,.11);
  // Keep batches below WebGL1 16-bit mesh limits; models use the same adapter.
  const materials=new Map([['plain',mat]]);
  function materialFor(name){
    if(materials.has(name))return materials.get(name);
    const {rgba,normal,size}=textureProvider(name,256),config=surfaces[name];
    const m=new PBRMaterial('surface-'+name,scene);
    m.albedoTexture=RawTexture.CreateRGBATexture(rgba,size,size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
    m.albedoTexture.wrapU=Texture.WRAP_ADDRESSMODE;m.albedoTexture.wrapV=Texture.WRAP_ADDRESSMODE;
    m.albedoTexture.anisotropicFilteringLevel=4;
    if(name!=='glass'&&name!=='auto-glass'&&name!=='skin'&&!name.startsWith('window-')&&!name.startsWith('facade-')){
      m.bumpTexture=RawTexture.CreateRGBATexture(normal,size,size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
      m.bumpTexture.gammaSpace=false;m.bumpTexture.level=.48;
    }
    m.albedoColor=Color3.White();m.metallic=config.metallic||0;m.roughness=config.roughness;
    m.backFaceCulling=false;m.twoSidedLighting=true;
    m.emissiveColor=new Color3(.035,.035,.035);
    m.environmentIntensity=.45;m.directIntensity=1.35;
    materials.set(name,m);return m;
  }
  function buildMesh(name,raw,from=0,to=raw.length,surface='plain',smooth=false){let mesh=new Mesh(name,scene);convertVertexData(raw,from,to,surface,smooth).applyToMesh(mesh);mesh.material=materialFor(surface);mesh.isPickable=false;mesh.useVertexColors=true;mesh.receiveShadows=!!shadows;return mesh}
  const catalog=createRegionCatalog(vertices,surfaceKinds,details);
  const residency=createWorldResidency(catalog,{create:chunk=>{const mesh=buildMesh('neighborhood-'+chunk.id,chunk.raw,0,chunk.raw.length,chunk.surface);mesh.freezeWorldMatrix();return mesh},release:mesh=>mesh.dispose(false,false)});
  const aspect=()=>engine.getAspectRatio(camera)||1;
  residency.update({eye:[0,1.32,0],forward:[0,0,-1],...initialFrame,aspect:aspect()},quality);
  const pool=new Map();let poolSerial=0;const MAX_DYNAMIC_KEYS=96;
  function update(frame){
    const {eye,forward,sky,light,sunDirection,sunColor,entities=[],inside=false,minutes=720}=frame;
    camera.position.copyFrom(cameraVector(eye));camera.setTarget(camera.position.add(cameraVector(forward)));camera.upVector.set(0,1,0);
    residency.update({...frame,aspect:aspect()},quality);
    dome.setEnabled(!inside);if(!inside){const key=atmosphereKey(frame);if(key!==skyKey){skyTexture.update(makeAtmosphere(frame).rgba);skyKey=key}}
    scene.clearColor.set(sky[0],sky[1],sky[2],1);scene.fogColor.set(sky[0],sky[1],sky[2]);
    const interior=inside?activeInteriorLights(eye,minutes):null;
    if(inside){
      hemi.intensity=.54;hemi.diffuse.set(1,.97,.91);hemi.groundColor.set(.69,.65,.59);
      sun.intensity=.24;sun.direction.set(.08,-1,.09);sun.diffuse.set(1,.96,.88);
      scene.fogMode=Scene.FOGMODE_NONE;
      roomLights.forEach((lamp,i)=>{const p=interior.lamps[i];lamp.setEnabled(!!p);if(p){lamp.position.set(...p);lamp.intensity=.68+.22*(1-interior.day);lamp.diffuse.set(1,.96-(interior.zone?.warm||0),.88-(interior.zone?.warm||0));}});
    }else{
      scene.fogMode=Scene.FOGMODE_LINEAR;hemi.intensity=.76*light;hemi.diffuse.set(1,.98,.94);hemi.groundColor.set(.72,.80,.82);
      sun.intensity=.60*light;if(sunDirection)sun.direction.copyFrom(cameraVector(sunDirection).normalize());if(sunColor)sun.diffuse.set(...sunColor);
      roomLights.forEach(lamp=>lamp.setEnabled(false));
    }
    const active=[];let counters=new Map();for(let list of pool.values())for(let obj of list)obj.root.setEnabled(false);
    for(let entry of entities){
      let i=counters.get(entry.mesh)||0;counters.set(entry.mesh,i+1);
      let list=pool.get(entry.mesh);if(!list){list=[];list.id=++poolSerial}else pool.delete(entry.mesh);pool.set(entry.mesh,list)
      let obj=list[i];if(!obj){
        const name='moving-object-'+list.id+'-'+i,groups=splitSurfaces(entry.mesh.vertices,entry.mesh.surfaceKinds);
        if(groups.length===1){const g=groups[0],root=buildMesh(name,g.raw,0,g.raw.length,g.name,entry.mesh.smooth);obj={root,parts:[root]}}
        else {const root=new Mesh(name,scene);root.isPickable=false;
          const parts=groups.map((g,j)=>{const part=buildMesh(name+'-part-'+j,g.raw,0,g.raw.length,g.name,entry.mesh.smooth);part.parent=root;return part});obj={root,parts}}
        list.push(obj)
      }
      obj.root.position.set(entry.x,entry.y||0,entry.z);
      obj.root.rotation.y=entry.yaw||0;obj.root.setEnabled(true);
      for(const part of obj.parts){part.receiveShadows=!!shadows;active.push(part)}
    }
    // The animation adapter may retire cached poses. Release inactive geometry
    // without disposing shared materials or any active render/shadow objects.
    for(const [key,list] of pool){if(pool.size<=MAX_DYNAMIC_KEYS)break;if(counters.has(key))continue;for(const obj of list)obj.root.dispose(false,false);pool.delete(key)}
    if(shadows){
      const radius=inside?14:27;
      sun.shadowFrustumSize=inside?20:42;sun.shadowMinZ=.5;sun.shadowMaxZ=inside?28:90;
      sun.position.copyFrom(camera.position.subtract(sun.direction.scale(inside?9:38)));
      const map=shadows.getShadowMap();
      if(map)map.renderList=[...residency.meshes.filter(m=>{const b=m.getBoundingInfo().boundingSphere;return Vector3.Distance(b.centerWorld,camera.position)<b.radiusWorld+radius}),...active];
    }
  }
  return {scene,camera,get chunks(){return residency.meshes},materials,update,setQuality,getStreamingStats:residency.stats,get dynamicPoolSize(){return pool.size}};
}
export function createBabylonRenderer(canvas,vertices,surfaceKinds=[],textureProvider=surfacePixels,options={}){
  if(!Engine.isSupported())return null;
  let engine;
  try{
    engine=new Engine(canvas,true,{preserveDrawingBuffer:false,stencil:false,doNotHandleContextLost:false,powerPreference:'high-performance'},false);
    let game=createGameScene(engine,vertices,surfaceKinds,textureProvider,options);
    engine.setHardwareScalingLevel(1);
    return {
      software:false,mode:'babylon',scene:game.scene,getStreamingStats:game.getStreamingStats,
      resize:(w,h)=>engine.setSize(w,h,true),setQuality:value=>game.setQuality(value),
      draw:frame=>{game.update(frame);game.scene.render()},
      dispose:()=>engine.dispose()
    };
  }catch(error){engine?.dispose();throw error}
}

