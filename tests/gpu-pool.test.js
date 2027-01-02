import test from 'node:test';
import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine.js';
import {createGameScene} from '../src/engine/babylon-adapter.js';
import {mesh,box} from '../dist/src/engine/geometry.js';
test('GPU cache releases inactive pose geometry while retaining current entity',()=>{
 const engine=new NullEngine(),game=createGameScene(engine,[],[]);
 const frame={eye:[0,1.32,0],forward:[0,0,-1],sky:[.6,.8,.9],light:1,inside:true};
 try{
  let current;
  for(let i=0;i<108;i++){current=mesh(()=>box(0,0,0,.3,.4,.3,'#ffeedd'));game.update({...frame,entities:[{mesh:current,x:0,z:0}]})}
  assert.ok(game.dynamicPoolSize<=96);assert.equal(game.scene.meshes.filter(m=>m.name.startsWith('moving-object-')&&m.isEnabled()).length,1);
  game.update({...frame,entities:[]});assert.equal(game.scene.meshes.filter(m=>m.name.startsWith('moving-object-')&&m.isEnabled()).length,0);
 }finally{engine.dispose()}
});
