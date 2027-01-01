import test from 'node:test';import assert from 'node:assert/strict';
import {fresh,advance,reward,sleep,formatTime} from '../dist/src/gameplay/simulation.js';
import {add,remove,total,pay,eat} from '../dist/src/gameplay/shopping.js';
import {adopt,care} from '../dist/src/gameplay/pet.js';
test('Alışveriş, kasa ve evde tüketim',()=>{let s=fresh();add(s,'apple');add(s,'milk');add(s,'milk');remove(s,'milk');assert.equal(total(s),8);assert.ok(pay(s));assert.equal(s.wallet,52);assert.equal(s.pantry.apple,1);assert.ok(eat(s,'apple'));assert.equal(s.pantry.apple,0);assert.ok(!pay(s))});
test('Jeton yetersizliği ödeme yapmaz',()=>{let s=fresh();s.wallet=1;add(s,'milk');assert.ok(!pay(s));assert.equal(s.wallet,1);assert.equal(s.basket.milk,1)});
test('Hayvan sahiplenme, ihtiyaçlar ve bakım',()=>{let s=fresh();assert.ok(adopt(s,'cat'));assert.ok(!adopt(s,'dog'));advance(s,60);let before=s.pet.food;care(s,'feed');assert.ok(s.pet.food>before);care(s,'water');care(s,'play');assert.ok(s.pet.water<=100);assert.ok(s.pet.happy<=100)});
test('Günlük ilerleyiş, saat, günlük, yeni gün',()=>{let s=fresh();assert.equal(formatTime(s.minutes),'07:00');reward(s,'Okuma',15,[0,0,5,0]);assert.equal(formatTime(s.minutes),'07:15');assert.equal(s.visited.Okuma,1);assert.equal(s.log.length,1);sleep(s);assert.equal(s.day,2);assert.equal(formatTime(s.minutes),'07:00');assert.equal(s.wallet,80)});
