import test from 'node:test';
import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine.js';
import {createGameScene} from '../src/engine/babylon-adapter.js';
import {setPhotoSurface} from '../dist/src/engine/materials/photo-surfaces.js';
import {surfacePixels} from '../dist/src/engine/materials/surfaces.js';
import {sanitizePreferences} from '../dist/src/gameplay/preferences.js';

test('GPU receives the already-loaded photograph through the shared provider',()=>{
 const vertices=[0,0,0,1,1,1,1,0,0,1,1,1,0,1,0,1,1,1];
 const before=surfacePixels('facade-window',8).rgba;
 setPhotoSurface('facade-window',1,new Uint8Array([40,90,160,255]));
 const calls=[];
 const engine=new NullEngine();
 try{
 const g=createGameScene(engine,vertices,['facade-window'],(name,size)=>{
   const pixels=surfacePixels(name,size);calls.push({name,size,pixels});return pixels;
 });
 assert.equal(calls.length,1);assert.equal(calls[0].name,'facade-window');
 assert.notDeepEqual(surfacePixels('facade-window',8).rgba,before);
 assert.deepEqual(calls[0].pixels.rgba,surfacePixels('facade-window',256).rgba);
 assert.ok(g.materials.get('facade-window').albedoTexture);
 assert.equal(g.scene.getMaterialByName('atmosphere-material').emissiveColor.r,0);
 }finally{engine.dispose()}
});
test('Renderer preference is independent from saved gameplay and validated',()=>{
 assert.equal(sanitizePreferences({graphicsEngine:'cpu'}).graphicsEngine,'cpu');
 assert.equal(sanitizePreferences({graphicsEngine:'invalid'}).graphicsEngine,'auto');
});
