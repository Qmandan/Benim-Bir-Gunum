// Optional daily routines connect home, school and market without deadlines.
import {products} from './shopping.js';
export const bagItems=Object.freeze([
 {id:'pencil',label:'✏️ Kalem'}, {id:'book',label:'📚 Kitap'}, {id:'notebook',label:'📒 Defter'}, {id:'water',label:'💧 Su matarası'}
]);
export function packBag(s,selected){const valid=bagItems.map(x=>x.id);if(!valid.every(id=>selected.includes(id)))return false;s.schoolBag=[...valid];return true}
export const bagReady=s=>bagItems.every(item=>s.schoolBag?.includes(item.id));
export const lunchOptions=Object.freeze([{id:'sandwich',label:'🥪 Sandviç'},{id:'apple',label:'🍎 Elma'},{id:'water',label:'💧 Su'}]);
export function prepareLunch(s,selected){const items=lunchOptions.map(x=>x.id).filter(id=>selected.includes(id));if(!items.length)return false;s.lunchbox=items;return true}
export function eatLunch(s){if(!s.lunchbox?.length)return false;s.lunchbox=[];return true}
export function shoppingList(s){
 const ids=['apple','milk','bread',...(s.pet?['petfood']:[])];
 return ids.map(id=>({...products.find(p=>p.id===id),paid:(s.purchasesToday?.[id]||0)>0,inBasket:(s.basket?.[id]||0)>0}));
}
export function schoolRoutine(s){
 const done=(...names)=>names.some(name=>!!s.visited?.[name]);
 return [
  {icon:'🎒',label:'Çantamı hazırla',station:'desk',done:bagReady(s)},
  {icon:'🍱',label:'Beslenme çantamı hazırla',station:'food',done:!!s.lunchbox?.length||done('Beslenme molası')},
  {icon:'👩‍🏫',label:'Öğretmenimle konuş',station:'teacher',done:done('Öğretmenimle konuş')},
  {icon:'🔢',label:'Matematik veya harfler',station:'teacher',done:done('Matematik dersi','Harfleri öğren','Sayıları say')},
  {icon:'🍎',label:'Beslenme molası',station:'schoolart',done:done('Beslenme molası')},
  {icon:'🧩',label:'Arkadaşımla oyna',station:'schoolfriend',done:done('Birlikte oyun oyna')},
  {icon:'🎨',label:'Resim yap',station:'schoolart',done:done('Boyama yap','Resim yap')}
 ];
}
