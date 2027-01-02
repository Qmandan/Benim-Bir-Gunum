import test from 'node:test';
import assert from 'node:assert/strict';
import {makeRaster,clipNear} from '../dist/src/engine/depth-raster.js';
import {dayPlan,daySuggestion} from '../dist/src/gameplay/day-plan.js';
import {fresh,reward,sleep} from '../dist/src/gameplay/simulation.js';
import {adopt} from '../dist/src/gameplay/pet.js';
import {memoryDeck,memoryState,memoryTurn,memoryDone,hopTurn} from '../dist/src/gameplay/minigames.js';
import {sanitizePreferences,defaults} from '../dist/src/gameplay/preferences.js';
import {keys,joy,resetControls} from '../dist/src/input/controls.js';
test('Derinlik tamponu çizim sırasından bağımsız',()=>{
 const r=makeRaster(8,8),triangle=(z,color)=>r.triangle([0,0,z,0,0],[8,0,z,0,0],[0,8,z,0,0],color);
 for(const order of [[.2,.5],[.5,.2]]){r.clear([0,0,0]);for(const z of order)triangle(z,z===.5?[255,0,0]:[0,255,0]);assert.deepEqual([...r.rgba.slice(0,4)],[255,0,0,255]);assert.equal(r.depth[0],.5);}
});
test('Yakın kamera düzleminde kırpma UV değerini korur',()=>{
 const clipped=clipNear([[0,0,0,0,0],[2,0,2,1,0],[0,2,2,0,1]],1);assert.equal(clipped.length,4);assert.ok(clipped.every(v=>v[2]>=1));assert.ok(clipped.some(v=>v[2]===1&&v[3]===.5));
});
test('Gün planı saat, etkinlik ve yeni günü izler',()=>{
 const s=fresh();const p=dayPlan(s);assert.equal(p.length,8);assert.equal(daySuggestion(s).id,'make');reward(s,p[0].station.actions.find(a=>a.id==='make').name,2,[0,0,0,0]);assert.ok(dayPlan(s)[0].done);assert.equal(daySuggestion(s).id,'brush');sleep(s);assert.ok(!dayPlan(s)[0].done);
});
test('Hayvan sahiplenilince üç bakım önerisi eklenir',()=>{const s=fresh();adopt(s,'dog');assert.equal(dayPlan(s).length,11);reward(s,'Mama ver',5,[0,0,0,0]);assert.ok(dayPlan(s).find(x=>x.id==='petfood').done)});
test('Hafıza oyunu yanlış eşleşmede ceza vermez ve tamamlanabilir',()=>{
 const deck=memoryDeck(()=>.5);for(const icon of new Set(deck))assert.equal(deck.filter(x=>x===icon).length,2);
 let s=memoryState(['A','B','A','B']);s=memoryTurn(s,0);s=memoryTurn(s,1);assert.equal(s.matched.length,0);s=memoryTurn(s,2);s=memoryTurn(s,0);assert.equal(s.matched.length,2);s=memoryTurn(s,1);s=memoryTurn(s,3);assert.ok(memoryDone(s));assert.equal(memoryTurn(s,0),s)
});
test('Seksek yalnızca sıradaki taşı kabul eder',()=>{let step=0;assert.equal(hopTurn(step,3),0);for(let i=1;i<=8;i++)step=hopTurn(step,i);assert.equal(step,8);assert.equal(hopTurn(step,9),8)});
test('Ayarlar geçersiz değerleri güvenli varsayılana döndürür',()=>{assert.deepEqual(sanitizePreferences({quality:'unknown',lookSpeed:5}),defaults);assert.deepEqual(sanitizePreferences({quality:'low',easyWalk:false,lookSpeed:.7,voice:false}),{quality:'low',graphicsEngine:'auto',easyWalk:false,lookSpeed:.7,voice:false,effects:false})});
test('Duraklatmada hareket girişleri sıfırlanır',()=>{keys.w=true;joy[0]=1;resetControls();assert.deepEqual(keys,{});assert.deepEqual(joy,[0,0])});

