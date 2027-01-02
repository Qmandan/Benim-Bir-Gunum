import {bagItems,packBag,lunchOptions,prepareLunch,eatLunch,shoppingList} from './routines.js';
import {showMemory,showHopscotch} from '../ui/minigame-panels.js';
import {panel,button,note,row,drawing,$} from '../ui/panels.js';
import {products,total,quantity,add,remove,pay,eat} from './shopping.js';
import {adopt,care} from './pet.js';
import {quizzes,books} from './activities.js';
import {sleep} from './simulation.js';
// Independent activity flows. The main game supplies controlled state and world hooks.
export function playActivity(a,api){
const {state:s,finish,close,speak,animate}=api;
const open=(prompt=a.name)=>panel(a.icon,a.name,prompt,close);
const complete=(message=a.message||'Çok güzel!',delta=a.delta,minutes=a.minutes)=>finish(a,message,delta,minutes);
function sequence(steps,i=0){let p=open('Adım '+(i+1)+' / '+steps.length);note(p,steps[i]);speak(steps[i]);button(p,'✓ '+steps[i],()=>i+1<steps.length?sequence(steps,i+1):complete())}
switch(a.special){
case 'packbag':case 'packlunch':{
 const school=a.special==='packbag',items=school?bagItems:lunchOptions,selected=new Set((school?s.schoolBag:s.lunchbox)||[]);
 function draw(){const p=open(school?'Okula götüreceğin eşyaları çantana koy.':'Beslenme molasına götüreceğin yiyecekleri seç.');
 for(const item of items)button(p,(selected.has(item.id)?'✓ ':'')+item.label,()=>{selected.has(item.id)?selected.delete(item.id):selected.add(item.id);draw()});
 const b=button(p,'🎒 Hazır!',()=>{if(school?packBag(s,[...selected]):prepareLunch(s,[...selected]))complete(school?'Okul çantan hazır!':'Beslenme çantan hazır!')},'primary');b.disabled=school?selected.size!==items.length:!selected.size
 }draw();return}
case 'eatLunch':{const p=open(s.lunchbox?.length?'Evden getirdiğin beslenme çantan':'Beslenme çantan yanında değil. Öğretmeninle birlikte bir mola ver.');if(s.lunchbox?.length){for(const item of lunchOptions.filter(i=>s.lunchbox.includes(i.id)))note(p,item.label);button(p,'🍱 Beslenmemi yap',()=>{eatLunch(s);complete('Afiyet olsun!')})}else button(p,'🍎 Bir mola ver',()=>complete('Mola bitti, şimdi derse dönebilirsin.'));return}
case 'memory':showMemory(open,()=>complete('Harika! Bütün eşleri buldun.',[-1,0,12,0],8));return;
case 'hopscotch':showHopscotch(open,()=>complete('Sekseği tamamladın!',[-2,0,14,0],8));return;
case 'sleep':{let p=open('Uyuduğunda ertesi sabah başlar. Hayvanının bakımını unutma!');button(p,'🌙 İyi geceler',()=>{sleep(s);api.newDay()});return}
case 'dress':{let p=open('Bugün ne giymek istersin?');for(let c of a.choices)button(p,c,()=>{s.clothes=c;complete('Kıyafetini seçtin: '+c)});return}
case 'draw':drawing(open('Parmağınla renkli bir resim çiz.'),()=>complete('Harika bir resim yaptın!',[0,0,12,0],12));return;
case 'read':{let p=open('Okumak istediğin kitabı seç.');for(let b of books)button(p,'📖 '+b.title,()=>read(b,0));function read(b,i){let p=open(b.title+' · '+(i+1)+' / '+b.pages.length);note(p,b.pages[i]);speak(b.pages[i]);button(p,i===b.pages.length-1?'✓ Kitabı bitirdim':'Sonraki sayfa',()=>i===b.pages.length-1?complete('Kitabı bitirdin!',[0,0,8,0],12):read(b,i+1))}return}
case 'quiz':{let list=quizzes[a.quiz];function q(i){let data=list[i],p=open('Soru '+(i+1)+' / '+list.length);note(p,data.q);speak(data.q);for(let j=0;j<data.options.length;j++)button(p,data.options[j],()=>{if(j!==data.correct){speak('Tekrar deneyebilirsin!');$('choiceprompt').textContent='Bir daha düşün 😊';return}if(i+1===list.length)complete('Harika! Üç soruyu da tamamladın.',[-2,0,12,0],15);else q(i+1)})}q(0);return}
case 'shop':{function shop(){let p=open('Sepetin: '+quantity(s)+' ürün · '+total(s)+' jeton');for(const item of shoppingList(s).filter(v=>a.section===null||v.section===a.section))note(p,(item.paid?'✓ ':item.inBasket?'🛒 ':'○ ')+item.icon+' '+item.name+' (evin listesi)');for(let item of products.filter(v=>a.section===null||v.section===a.section)){let r=row(p);note(r,item.icon+' '+item.name+' · '+item.price+' 🪙');button(r,'−',()=>{remove(s,item.id);shop()},'smallbtn').disabled=!s.basket[item.id];note(r,String(s.basket[item.id]||0));button(r,'+',()=>{if(add(s,item.id))shop();else $('choiceprompt').textContent='Sepetin doldu.'},'smallbtn')}button(p,'✓ Alışverişe devam et',()=>complete('Sepetin hazır. Ödeme için kasaya uğra!'));}shop();return}
case 'checkout':{let p=open('Sepet toplamı: '+total(s)+' jeton · Cüzdan: '+s.wallet+' jeton');if(!quantity(s)){note(p,'Önce reyonlardan ürün seç.');button(p,'Tamam',close);return}for(let item of products.filter(v=>s.basket[v.id]))note(p,item.icon+' '+item.name+' × '+s.basket[item.id]);let b=button(p,'🪙 '+total(s)+' jeton öde',()=>{if(pay(s))complete('Teşekkürler! Aldıkların eve götürüldü.',[0,0,9,0],8)});b.disabled=total(s)>s.wallet;if(b.disabled)note(p,'Jetonun yeterli değil. Sepetinden bir ürün çıkarabilirsin.');return}
case 'pantry':{let p=open('Evdeki alışveriş torban');let items=products.filter(v=>s.pantry[v.id]>0);if(!items.length)note(p,'Markete gidip alışveriş yapabilirsin.');for(let item of items){button(p,item.icon+' '+item.name+' × '+s.pantry[item.id],()=>{if(item.id==='petfood'||item.id==='toy'){note(p,'Bunu yemek yerine hayvanınla veya oyuncaklarınla kullanabilirsin.');return}eat(s,item.id);complete('Afiyet olsun!',[5,22,5,0])})}return}
case 'adopt':{let p=open(s.pet?'Artık bir hayvan dostun var!':'Bir hayvanın yiyecek, su, oyun ve dinlenme ihtiyacı vardır. Bakımına ailenle birlikte yardımcı ol.');if(s.pet){note(p,s.pet.name+' seninle!');return}for(let [kind,label] of [['dog','🐶 Boncuk — köpek'],['cat','🐱 Pamuk — kedi']])button(p,label,()=>{if(adopt(s,kind)){api.spawnPet();complete(s.pet.name+' artık senin dostun!',[0,0,17,0])}});return}
case 'petinfo':{let p=open('Hayvanlar sevgiye ve düzenli bakıma ihtiyaç duyar.');note(p,'🍲 Mama · 💧 Temiz su · 🎾 Oyun · 🛏️ Dinlenme');button(p,'Anladım',()=>complete('Hayvan dostlarına iyi bakacağız!'));return}
case 'pet':{let p=open(s.pet?s.pet.name+' ile ilgilen':'Önce hayvan dostları merkezinden bir hayvan sahiplenebilirsin.');if(!s.pet)return;note(p,'🍲 '+Math.round(s.pet.food)+' · 💧 '+Math.round(s.pet.water)+' · 💗 '+Math.round(s.pet.happy));button(p,a.icon+' '+a.name,()=>{if(care(s,a.care))complete(s.pet.name+' çok mutlu!',[0,0,8,0],5)});return}
case 'greet':{const p=open('Arkadaşına dön ve merhaba de.');button(p,'👋 Merhaba!',()=>{if(!api.greet?.(a.friendId,()=>complete())){$('choiceprompt').textContent='Biraz daha yaklaş ve tekrar dene.'}});return}
case 'ball':{let p=open('Topu Deniz’e doğru yuvarla. Yakınına giderse sana geri pas verecek.');button(p,'⚽ Topa vur',()=>{api.close();animate('ball',returned=>complete(returned?'Deniz: Çok güzel pas!':'Deniz: Birlikte top oynamak çok eğlenceli!',[0,0,15,0],8))});return}
case 'swing':case 'slide':{let p=open(a.special==='swing'?'Hazırsan salıncağa otur.':'Hazırsan kaydıraktan kay.');button(p,'Başla',()=>{api.close();animate(a.special,()=>complete('Çok eğlenceli!'))});return}
default:if(a.steps){sequence(a.steps);return}if(a.choices){let p=open('Hangisini yapmak istersin?');for(let c of a.choices)button(p,c,()=>complete());return}
let p=open('Hazır mısın?');button(p,a.icon+' '+a.name,()=>complete());return;
}
}

