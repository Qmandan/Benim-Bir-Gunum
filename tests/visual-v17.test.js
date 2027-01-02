import test from 'node:test';
import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine.js';
import {createGameScene} from '../src/engine/babylon-adapter.js';
import {roomAt,activeInteriorLights,daylightWeight,interiorLightAt,outdoorLightAt,makeInteriorShadowMask} from '../dist/src/engine/interior-lighting.js';
import {makeRaster,clipNear} from '../dist/src/engine/depth-raster.js';
import {mesh,solids} from '../dist/src/engine/geometry.js';
import {bathtub,ceramicBasin} from '../dist/src/world/interiors/fixtures.js';
test('Room fixtures and windows vary illumination with location and hour',()=>{
 assert.equal(roomAt(0,-8).id,'bathroom');assert.equal(roomAt(100,100),null);
 assert.equal(daylightWeight(0),0);assert.equal(daylightWeight(720),1);
 assert.equal(activeInteriorLights([0,1.32,-8],720).lamps.length,2);
 const near=[0,.04,-12.3],normal=[0,1,0];
 assert.notDeepEqual(interiorLightAt(near,normal,0),interiorLightAt(near,normal,720));
 assert.ok(interiorLightAt([0,2.6,-8.5],normal,0)[0]>interiorLightAt([3,.1,-5],normal,0)[0]);
 assert.ok(outdoorLightAt([1,0,0],[0,0,0],[2,0,0],[-1,-1,0])>outdoorLightAt([1,0,0],[0,0,0],[2,0,0],[1,-1,0]));
});
test('Contact shadow mask fades smoothly and reuses grid',()=>{
 const m=makeInteriorShadowMask([[0,1,0,1]],[0,1,0]);const a=(x,z)=>m.pixels[(Math.floor((z-m.oz)*m.unit)*m.grid+Math.floor((x-m.ox)*m.unit))*4+3];
 assert.ok(a(.5,.5)>a(1.3,.5));assert.ok(a(1.3,.5)>a(3,.5));assert.equal(a(3,.5),0);
 assert.equal(makeInteriorShadowMask([], [1,1,1],m),m);
});
test('Raster lighting interpolates and texture filtering blends texels',()=>{
 const r=makeRaster(12,12),v=(x,y,l,u=.25)=>[x,y,1,u,0,0,0,l,l,l];
 r.clear([0,0,0]);r.triangle(v(0,0,.5),v(12,0,1),v(0,12,.5),[200,200,200],null,null,true);
 assert.ok(r.rgba[8*4]>r.rgba[1*4]);
 const tex={size:2,rgba:new Uint8Array([0,0,0,255,255,255,255,255,0,0,0,255,255,255,255,255])};
 r.clear([0,0,0]);r.triangle(v(0,0,1),v(12,0,1),v(0,12,1),[200,200,200],tex,null,true,true);assert.ok(r.rgba[0]>80&&r.rgba[0]<160);
 const clipped=clipNear([[0,0,.01,0,0,0,0,.2,.3,.4],[1,0,1,0,0,0,0,1,1,1],[0,1,1,0,0,0,0,1,1,1]],.1);assert.ok(clipped.every(p=>p.length===10&&p[2]>=.099));
});
test('Babylon room lights activate only indoors',()=>{
 const e=new NullEngine();try{const g=createGameScene(e,[],[]),f={eye:[0,1.32,-8],forward:[0,0,-1],sky:[.6,.8,.9],light:1,minutes:720,entities:[]};
 g.update({...f,inside:true});assert.ok(g.scene.lights.filter(l=>l.name.startsWith('room-fixture')&&l.isEnabled()).length>=1);assert.equal(g.scene.fogMode,0);
 g.update({...f,inside:false});assert.ok(g.scene.lights.filter(l=>l.name.startsWith('room-fixture')).every(l=>!l.isEnabled()));
 }finally{e.dispose()}
});
test('Rounded fixtures preserve finite original model geometry and material separation',()=>{
 const n=solids.length;
 for(const m of [mesh(()=>bathtub(0,0,0,2.4,1.4)),mesh(()=>ceramicBasin(0,0,.8))]){assert.ok(m.faces.length>70);assert.ok(m.vertices.every(Number.isFinite));assert.ok(m.surfaceKinds.includes('ceramic'));assert.ok(m.surfaceKinds.includes('steel'))}
 assert.equal(solids.length,n);
});
