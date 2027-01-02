import {neighborhoodViews,viewAngles} from './world/osm/viewpoints.js';
import {shoppingList,schoolRoutine} from './gameplay/routines.js';
import {dayPlan,daySuggestion} from './gameplay/day-plan.js';
import {readPreferences,writePreferences} from './gameplay/preferences.js';
import {createNeighborhoodLife} from './world/life/motion.js';
import {weatherForDay} from './engine/atmosphere.js';
import {daylight} from './world/life/daylight.js';
import {isCity,streetAt,cityFree} from './world/osm/city-network.js';
import {cityPlaces,cityById,legacyById,legacyArea,interiorSpawn,homeAreas,setHomeArea,exteriorViewIds,exteriorLook} from './world/osm/city-places.js';
import {mapXY,drawCityMap} from './ui/city-map.js';
import {buildWorld} from './world/world.js';
import {createRenderer} from './engine/renderer-loader.js';
import {free,pathTo} from './engine/navigation.js';
import {solids} from './engine/geometry.js';
import {createPassSession,PASS_DURATION} from './engine/physics/ball-play.js';
import {resolveMovement} from './engine/physics/movement.js';
import {createEffects} from './engine/audio/effects.js';
import {keys,joy,bindControls,resetControls} from './input/controls.js';
import {speak as say,toast} from './ui/feedback.js';
import {$,panel,button,note,row} from './ui/panels.js';
import {stations,landmarks} from './gameplay/activities.js';
import {fresh,loadGame,saveGame,advance,reward,formatTime,location,indoors} from './gameplay/simulation.js';
import {products,total,quantity} from './gameplay/shopping.js';
import {playActivity} from './gameplay/experiences.js';
import {bicycleMesh} from './world/bicycle.js';
import {petMesh,ballMesh} from './world/animals.js';
let canvas=$('world');
let preferences=readPreferences();
buildWorld();
const life=createNeighborhoodLife();
const effects=createEffects({enabled:preferences.effects});
let physics=null,physicsStatus='hazırlanıyor',physicsStarted=false;
function preparePhysics(){
 if(physicsStarted)return;physicsStarted=true;
 // Lazy chunk; no WASM download on the splash screen. Existing movement
 // remains playable while loading, including unsupported browsers.
 import('./engine/physics/rapier-world.js').then(m=>m.createRapierWorld(solids.filter(r=>!isCity((r[0]+r[1])/2,(r[2]+r[3])/2)))).then(p=>{physics=p;physicsStatus='Rapier hazır (yerel alanlar)'}).catch(()=>{physicsStatus='uyumlu çarpışma'});
}
const bikeModel=bicycleMesh(),catModel=petMesh('cat'),dogModel=petMesh('dog'),football=ballMesh();
let state=loadGame(),{x,z,yaw,pitch}=state.position;setHomeArea(state.homeArea);
if(!free(x,z)){({x,z,yaw,pitch}=fresh().position)}
const renderer=await createRenderer(canvas,{preferSoftware:preferences.graphicsEngine==='cpu',initialFrame:{eye:[x,1.32,z],forward:[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)]}});
canvas=renderer.canvas;
document.documentElement.dataset.renderer=renderer.mode;
renderer.setQuality?.(preferences.quality);
let paused=true,voice=preferences.voice,auto=[],destination=null,riding=false,animation=null,last=performance.now(),saveTimer=0,tick=0,petPos=null,petRoute=[],petRouteTimer=0;
const speak=t=>say(t,voice);
let parkBall={x:39.4,z:18.5,y:.05};
const taskToggle=$('tasktoggle');
taskToggle.onclick=()=>{const expanded=$('task').classList.toggle('expanded');taskToggle.setAttribute('aria-expanded',String(expanded));taskToggle.setAttribute('aria-label',expanded?'Görev ayrıntılarını kapat':'Görev ayrıntılarını aç');taskToggle.textContent=expanded?'⌃':'⌄'};

const near=(a,b,r=1.55)=>Math.hypot(x-a,z-b)<=r;
function save(){state.position={x,z,yaw,pitch};saveGame(state)}
function close(){ $('choice').hidden=true;paused=false;save() }
function open(icon,title,prompt){paused=true;resetControls();stopAuto();return panel(icon,title,prompt,close)}
function stopAuto(){auto=[];destination=null;$('guide').textContent='📍 Yakındaki yerler'}
function transfer(px,pz){if(riding)dismount();x=px;z=pz;pitch=0;if(isCity(px,pz)&&!isCity(state.bike.x,state.bike.z))state.bike={x:px,z:pz};if(state.pet)spawnPet();stopAuto();save();updateHUD()}
function faceExterior(p){const view=p.visitOnly?viewAngles(p,x,z):exteriorLook(p,x,z);if(view){yaw=view.yaw;pitch=view.pitch;save()}}
function exitToCity(){if(isCity(x,z))return;let p=cityById(legacyArea(x,z));transfer(p.x,p.z);faceExterior(p);toast('Bostanlı sokaklarındasın!')}
function enterInterior(id,goal=null){let p=legacyById(id);if(!p)return;transfer(...(interiorSpawn[id]||[p.x,p.z]));yaw=0;pitch=0;close();toast(p.label+' · iç mekân');if(goal)go(goal,true)}
function visitView(target){state.discovered??={};state.discovered[target.id]=true;faceExterior(target);toast('📷 '+target.label+' keşfedildi!');save();updateHUD()}
function go(target,legacyOnly=false){
 close();stopAuto();
 if(!legacyOnly&&!target.city&&landmarks.some(l=>l.id===target.id))target=cityById(target.id);
 if(!target.city&&isCity(target.x,target.z))target={...target,city:true};
 if(target.city&&!isCity(x,z))exitToCity();
 if(!target.city&&isCity(x,z)){
  let interior=legacyArea(target.x,target.z);target={...cityById(interior),interiorGoal:target};
 }
 if(near(target.x,target.z,.55)){if(target.visitOnly)visitView(target);else if(target.interiorGoal)enterInterior(target.portal,target.interiorGoal);else if(target.city&&target.actions?.length)useStation(target);else toast('Buradasın!');return}
 if(riding)dismount();auto=pathTo(x,z,target.x,target.z);
 if(!auto.length){toast('Bu yolu bulamadım. Biraz ilerle ve tekrar dene.');return}
 destination=target;$('guide').textContent='⏸ Dur';speak(target.label+' yönüne gidiyoruz.');
}
function getNearest(){const list=(isCity(x,z)?cityPlaces:stations).map(s=>({...s,d:Math.hypot(s.x-x,s.z-z)}));if(state.pet&&petPos)list.push({id:'pet-live',x:petPos.x,z:petPos.z,label:state.pet.name,icon:state.pet.kind==='dog'?'🐶':'🐱',d:Math.hypot(petPos.x-x,petPos.z-z),actions:[{id:'petwalk',icon:'🐾',name:'Birlikte gez',special:'pet',care:'walk'},{id:'petplay',icon:'🎾',name:'Birlikte oyun oyna',special:'pet',care:'play'},{id:'petwater-live',icon:'💧',name:'Su ver',special:'pet',care:'water'}]});list.push(...life.friends(x,z));return list.sort((a,b)=>a.d-b.d)}
function useStation(s){if(!s||!near(s.x,s.z,1.75)){toast('Biraz daha yaklaş.');return}if(riding)dismount();if(s.city)faceExterior(s);let p=open(s.icon,s.label,'Ne yapmak istersin?');if(s.city&&exteriorViewIds.has(s.id))button(p,'👀 Dışarıdan bak',()=>{faceExterior(s);close()});for(let a of s.actions)button(p,a.icon+' '+a.name,()=>a.special==='enter'?enterInterior(a.portal):playActivity(a,api))}
function interact(){if(paused||animation)return;let s=getNearest()[0];if(s&&s.d<=1.75)useStation(s);else if(near(state.bike.x,state.bike.z,1.75)&&!riding)bike();else toast('Yakındaki bir eşyanın yanına git.')}
function finish(a,message,delta,minutes){effects.play('success');reward(state,a.name,minutes||7,delta||[0,0,4,0]);close();toast('✨ '+message);speak(message);updateHUD()}
function spawnPet(){petPos={x:x+.5,z:z+.5,yaw:0};if(!free(petPos.x,petPos.z))petPos={x,z,yaw:0}}
if(state.pet)spawnPet();
function newDay(){parkBall={x:39.4,z:18.5,y:.05};x=-8;z=-8.9;yaw=-.75;pitch=-.08;riding=false;$('rideview').hidden=true;stopAuto();if(state.pet)spawnPet();close();toast('🌞 Günaydın! Yeni bir gün başladı.');updateHUD()}
function animate(kind,done){animation={kind,start:performance.now(),duration:3200,done,x,z,yaw};
 if(kind==='ball'){
  const friend={x:40.5,z:18},rects=solids.filter(([l,r,t,b])=>r>34&&l<52&&b>8&&t<24);
  animation.pass=createPassSession({player:{x,z},friend,rects,backend:physics?.createBall});
  animation.duration=PASS_DURATION*1000;yaw=Math.atan2(friend.x-x,-(friend.z-z));pitch=-.25;
 }
 if(kind==='swing'){yaw=0;pitch=0}if(kind==='slide'){yaw=-Math.PI/2;pitch=-.23}
}
function greet(friendId,done){const target=life.greet(friendId,x,z);if(!target)return false;close();resetControls();yaw=Math.atan2(target.x-x,-(target.z-z));pitch=-.06;animation={kind:'greet',start:performance.now(),duration:target.duration*1000,elapsed:0,friendId,done,x,z,yaw};return true}
const api={state,finish,close,speak,animate,greet,newDay,spawnPet};
function showNeighborhoodViews(){const p=open('👀','Mahallemi keşfediyorum','Bir yer seç. Mahallenin sokaklarında yürü, oraya vardığında dışarıdan etrafına bak.');const views=neighborhoodViews();note(p,views.filter(v=>state.discovered?.[v.id]).length+' / '+views.length+' yer keşfedildi');for(const v of views)button(p,(state.discovered?.[v.id]?'✓ ':v.icon+' ')+v.label,()=>go({...v,visitOnly:true}));button(p,'🗺️ Haritaya dön',showMap);}
function showMap(){
 let p=open('🗺️','Bostanlı · Gerçek mahalle haritası','Bir yere dokun ve sokaklardan yürüyerek git.');
 let map=document.createElement('div');map.className='panelmap actual-map';p.append(map);
 let c=document.createElement('canvas');c.setAttribute('aria-label','Bostanlı sokak ve bina haritası');map.append(c);drawCityMap(c);
 for(let l of cityPlaces){let b=button(map,l.icon,()=>go(l),'mappin citypin');b.setAttribute('aria-label',l.label);b.title=l.label;let [a,d]=mapXY(l.x,l.z);b.style.left=a+'%';b.style.top=d+'%'}
 let here=isCity(x,z)?[x,z]:[cityById(legacyArea(x,z)).x,cityById(legacyArea(x,z)).z];
 let dot=document.createElement('div');dot.className='mapyou';let [a,d]=mapXY(...here);dot.style.left=a+'%';dot.style.top=d+'%';map.append(dot);
 let attribution=document.createElement('a');attribution.href='https://www.openstreetmap.org/copyright';attribution.target='_blank';attribution.rel='noopener';attribution.className='map-attribution';attribution.textContent='© OpenStreetMap katkıcıları · ODbL';p.append(attribution);
 button(p,'👀 Mahallemi keşfediyorum',showNeighborhoodViews);for(let l of cityPlaces)button(p,l.icon+' '+l.label,()=>go(l));
}
function guide(){if(destination){stopAuto();return}let p=open('📍','Nereye gidelim?','Yakındaki eşyaları veya mahallede bir yeri seç.');let region=location(x,z),nearby=getNearest().filter(s=>isCity(x,z)||s.region===region||s.d<5).slice(0,8);for(let s of nearby)button(p,s.icon+' '+s.label,()=>s.d<1.75?useStation(s):go(s));button(p,'🗺️ Tüm mahalle',showMap)}
function dismount(){if(!riding)return;riding=false;state.bike={x,z};$('rideview').hidden=true;toast('Bisikletten indin.');save()}
function bike(){if(paused)return;if(riding){dismount();updateHUD();return}if(indoors(x,z)){toast('Bisiklet dışarıda, önce mahalleye çıkalım.');go({x:state.bike.x,z:state.bike.z,label:'Bisikletim',icon:'🚲'});return}if(!near(state.bike.x,state.bike.z,2)){go({x:state.bike.x,z:state.bike.z,label:'Bisikletim',icon:'🚲'});return}let p=open('🚲','Bisiklete bin','Kaskını tak, açık alanda sür. Binalara girmeden önce bisikletten in.');button(p,'🪖 Kaskımı taktım, sürüyorum',()=>{riding=true;close();$('rideview').hidden=false;toast('🚲 Bisiklet sürüyorsun!');updateHUD()})}
function showShoppingList(){const p=open('🛒','Evimizin alışveriş listesi','Evde lazım olanları bul, sepete koy ve kasada öde. İstersen başka şeyler de seç.');const list=shoppingList(state);note(p,list.filter(i=>i.paid).length+' / '+list.length+' ürün alındı');const sections={fruit:'fruit',fridge:'fridgeshop',bread:'bread',pet:'petshop'};for(const item of list)button(p,(item.paid?'✓ ':item.inBasket?'🛒 ':'○ ')+item.icon+' '+item.name,()=>go(stations.find(s=>s.id===sections[item.section])));button(p,'🧾 Kasaya git',()=>go(stations.find(s=>s.id==='cashier')));}
function showSchoolRoutine(){const p=open('🏫','Okul günüm','İstediğin etkinliği seç. Sıra ve süre zorunlu değil.');const list=schoolRoutine(state);note(p,list.filter(i=>i.done).length+' / '+list.length+' etkinlik tamamlandı');for(const item of list)button(p,(item.done?'✓ ':item.icon+' ')+item.label,()=>go(stations.find(s=>s.id===item.station)));}
function wallet(){let p=open('🪙','Cüzdanım',state.wallet+' oyun jetonu · Gerçek para kullanılmaz.');note(p,'🛒 Sepet: '+quantity(state)+' ürün · '+total(state)+' jeton');for(let item of products.filter(i=>state.basket[i.id]||state.pantry[i.id]))note(p,item.icon+' '+item.name+' · Sepette '+(state.basket[item.id]||0)+' · Evde '+(state.pantry[item.id]||0));button(p,'📝 Alışveriş listem',showShoppingList);button(p,'🛒 Markete git',()=>go(landmarks[2]));}
function petPanel(){let p=open('🐾',state.pet?state.pet.name:'Hayvan dostları',state.pet?'Hayvanının ihtiyaçlarını kontrol et.':'Ailenle birlikte bir hayvan sahiplenebilirsin.');if(!state.pet){button(p,'🐾 Merkezi ziyaret et',()=>go(landmarks[4]));return}note(p,'🍲 Mama '+Math.round(state.pet.food)+' · 💧 Su '+Math.round(state.pet.water)+' · 💗 Mutluluk '+Math.round(state.pet.happy));for(let [name,icon,care] of [['Mama ver','🍲','feed'],['Su ver','💧','water'],['Oyun oyna','🎾','play'],['Dinlenme zamanı','🛏️','rest']])button(p,icon+' '+name,()=>playActivity({id:'pet-'+care,icon,name,special:'pet',care},api));}
function journal(){let p=open('📒','Günlüğüm','Gün '+state.day+' · '+Object.keys(state.visited).length+' farklı etkinlik');if(!state.log.length)note(p,'Bugün henüz bir şey yapmadın. Keşfetmeye başla!');for(let l of state.log.slice(0,18))note(p,l.time+'  ·  '+l.name);button(p,'🌙 Eve ve yatağıma git',()=>go(stations[0]));}
function chooseHome(){let p=open('🏠','Oyun evim','Kurgusal bir mahalle noktası seç. Adres veya gerçek konum istenmez.');for(let a of homeAreas)button(p,(state.homeArea===a.id?'✓ ':'🏠 ')+a.label,()=>{state.homeArea=setHomeArea(a.id);close();toast('Oyun evin seçildi.');save()});}
function showDayPlan(){
 let p=open('📅','Bugün neler yapalım?','İstediğini seç; gününü kendi istediğin gibi geçirebilirsin.');
 const plan=dayPlan(state);note(p,plan.filter(a=>a.done).length+' / '+plan.length+' öneri tamamlandı');
 const suggested=daySuggestion(state);
 for(const item of plan)button(p,(item.done?'✓ ':item.id===suggested?.id?'⭐ ':item.icon+' ')+item.label,()=>go(item.station));
 button(p,'🏫 Okul günüm',showSchoolRoutine);button(p,'🛒 Alışveriş listem',showShoppingList);
}
function settings(){
 const p=open('⚙️','Oyun ayarları','Telefonuna ve oynama biçimine uygun ayarları seç.');
 note(p,'v0.24.0-dev · '+(renderer.software?'Uyumlu çizici (CPU)':'Babylon.js (GPU)')+' · Fotoğrafik dokular: '+(renderer.photoTextures?'hazır':'yüklenemedi'));
 note(p,'Fizik: '+physicsStatus);
 const streaming=renderer.getStreamingStats?.();if(streaming)note(p,'GPU bölgeleri: '+streaming.residentChunks+' / '+streaming.totalChunks+' · Geometri: %'+Math.round(100*streaming.residentVertices/Math.max(1,streaming.totalVertices)));
 button(p,preferences.effects?'✓ Ses efektleri':'Ses efektleri kapalı',()=>{preferences.effects=!preferences.effects;effects.enable(preferences.effects);if(preferences.effects)effects.play('click');writePreferences(preferences);settings()});
 note(p,'Grafik çizicisi');for(const [k,label] of [['auto','Otomatik (GPU)'],['cpu','Uyumlu (CPU)']])button(p,(preferences.graphicsEngine===k?'✓ ':'')+label,()=>{if(preferences.graphicsEngine!==k){preferences.graphicsEngine=k;writePreferences(preferences);save();window.location.reload()}});
 note(p,'Görsel kalite');for(const [k,label] of [['auto','Otomatik'],['low','Akıcı'],['high','Yüksek']])button(p,(preferences.quality===k?'✓ ':'')+label,()=>{preferences.quality=k;renderer.setQuality?.(k);writePreferences(preferences);settings()});
 button(p,preferences.easyWalk?'✓ Kolay yürüyüş':'Normal yürüyüş',()=>{preferences.easyWalk=!preferences.easyWalk;writePreferences(preferences);settings()});
 note(p,'Etrafa bakma hızı');for(const [k,label] of [[.7,'Yavaş'],[1,'Normal'],[1.3,'Hızlı']])button(p,(preferences.lookSpeed===k?'✓ ':'')+label,()=>{preferences.lookSpeed=k;writePreferences(preferences);settings()});
 button(p,'Geri dön',menu);
}
function menu(){let p=open('☀️','Bir mola','Günün otomatik olarak cihazında kaydedilir.');button(p,'▶ Devam et',close);if(!isCity(x,z))button(p,'🚪 Mahalleye çık',()=>{close();exitToCity()});button(p,'🏠 Oyun evimi seç',chooseHome);button(p,'📒 Günlüğüm',journal);button(p,'📅 Günümün planı',showDayPlan);button(p,'⚙️ Oyun ayarları',settings);button(p,'🌙 Yatağıma git',()=>go(stations[0]));}
function start(){preparePhysics();if(preferences.effects)effects.enable(true);paused=false;$('dialog').hidden=true;speak('Günaydın! Bostanlı’da güzel bir gün başlıyor. Sahili, evini, okulunu ve mahalleni keşfet.')} 
$('exitcity').onclick=()=>{if(!paused&&!animation){exitToCity();close()}};$('start').onclick=start;$('action').onclick=interact;$('guide').onclick=()=>{if(!animation)guide()};$('bikebtn').onclick=()=>{if(!animation)bike()};$('mapbtn').onclick=()=>{if(!animation)showMap()};$('wallet').onclick=()=>{if(!animation)wallet()};$('petbtn').onclick=()=>{if(!animation)petPanel()};$('journal').onclick=()=>{if(!animation)journal()};$('pause').onclick=()=>{if(!animation)menu()};$('dayplan').onclick=()=>{if(!animation)showDayPlan()};$('repeat').onclick=()=>speak($('taskdesc').textContent);$('sound').onclick=()=>{voice=!voice;preferences.voice=voice;writePreferences(preferences);$('sound').textContent=voice?'🔊':'🔇';if(!voice&&'speechSynthesis'in window)speechSynthesis.cancel();if(voice)speak('Sesli anlatım açık.')};
bindControls({canvas,isPaused:()=>paused||!!animation,interact,guide,stopAuto,lookAround:(dx,dy)=>{yaw-=dx*.006*preferences.lookSpeed;pitch=Math.max(-.85,Math.min(.65,pitch+dy*.005*preferences.lookSpeed))}});
function move(dx,dz){
 const canEnter=(nx,nz)=>{if(riding&&indoors(nx,nz)){dismount();return false}return true};
 let result;try{result=resolveMovement({x,z,dx,dz,free,isCity,physics,canEnter})}catch{physics?.dispose();physics=null;physicsStatus='uyumlu çarpışma';result=resolveMovement({x,z,dx,dz,free,isCity,canEnter})}
 x=result.x;z=result.z;
}
function movePet(dt){if(!state.pet||!petPos)return;let d=Math.hypot(x-petPos.x,z-petPos.z);if(d<1.3)return;petRouteTimer-=dt;if(petRouteTimer<=0){petRouteTimer=1;petRoute=pathTo(petPos.x,petPos.z,x,z)}let gx=x,gz=z;if(petRoute.length){[gx,gz]=petRoute[0];if(Math.hypot(gx-petPos.x,gz-petPos.z)<.16){petRoute.shift();return}}let dx=gx-petPos.x,dz=gz-petPos.z,dd=Math.hypot(dx,dz)||1,n=Math.min(dd,dt*(riding?4.6:3.3));let nx=petPos.x+dx/dd*n,nz=petPos.z+dz/dd*n;petPos.yaw=Math.atan2(dx,-dz);if(free(nx,petPos.z))petPos.x=nx;if(free(petPos.x,nz))petPos.z=nz}
const dots=new Map();for(let l of [...landmarks,...cityPlaces]){let e=document.createElement('div');e.className='landmark';e.textContent=l.icon+' '+l.label;e.hidden=true;$('landmarks').append(e);dots.set((l.city?'city-':'')+l.id,e)}
function updateHUD(){$('exitcity').hidden=isCity(x,z);const region=location(x,z),s=getNearest()[0],t=destination||s;const tod=formatTime(state.minutes);$('place').textContent=region;$('clock').textContent=tod;$('period').textContent=(weatherForDay(state.day)==='cloudy'?'☁️ ':'☀️ ')+(state.minutes<720?'Sabah':state.minutes<1080?'Öğleden sonra':'Akşam');$('taskicon').textContent=t?.icon||'🌼';$('tasktitle').textContent=t?.label||'Serbest keşif';$('trafficHint').hidden=!life.hint(x,z);$('trafficHint').textContent=life.hint(x,z)||'';$('taskdesc').textContent=destination?'Yürüyerek hedefe gidiyorsun.':s?.d<1.75?'El düğmesine dokun ve ne yapmak istediğini seç.':'Serbestçe yürü veya yakındaki yerleri seç.';$('step').textContent='Gün '+state.day+' · '+Object.keys(state.visited).length+' etkinlik';$('distance').textContent=t?'✦ '+Math.ceil(Math.hypot(x-t.x,z-t.z))+' adım':'';$('progressfill').style.width=(state.minutes/1440*100)+'%';$('actionlabel').textContent=s?.d<1.75?'Kullan':'Keşfet';$('action').disabled=paused||!!animation||!(s?.d<1.75);$('action').classList.toggle('ready',!$('action').disabled);$('actionhint').textContent=s?.d<1.75?'Hazır!':'Eşyaya yaklaş';state.needs.forEach((n,i)=>$('n'+i).style.width=n+'%');$('wallet').textContent='🪙 '+state.wallet+(quantity(state)?' · 🛒 '+quantity(state):'');$('petbtn').hidden=false;$('petbtn').textContent=state.pet?(state.pet.kind==='dog'?'🐶 ':'🐱 ')+state.pet.name:'🐾 Hayvanım';$('movementlabel').textContent=riding?'BİSİKLET':'YÜRÜ';$('bikebtn').textContent=riding?'🚲 İn':'🚲 Bisiklet';}
function resize(){let d=Math.min(renderer.software?1.1:preferences.quality==='low'?.8:preferences.quality==='high'?1.5:1.15,devicePixelRatio||1),w=Math.floor(canvas.clientWidth*d),h=Math.floor(canvas.clientHeight*d);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;renderer.resize(w,h)}}
let lastHUD=0;
function render(now){resize();let dt=Math.min(.06,(now-last)/1000);last=now;let moving=false;if(!paused&&!animation){tick+=dt;if(tick>=2.4){advance(state,Math.floor(tick/2.4));tick%=2.4}let f=-joy[1]+(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),s=joy[0]+(keys.d?1:0)-(keys.a?1:0);if(keys.arrowleft)yaw-=dt*1.7;if(keys.arrowright)yaw+=dt*1.7;if(Math.abs(f)+Math.abs(s)>.06){stopAuto();let l=Math.max(1,Math.hypot(f,s)),speed=riding?5.8:preferences.easyWalk?2.75:3.15;move((Math.sin(yaw)*f+Math.cos(yaw)*s)*dt*speed/l,(-Math.cos(yaw)*f+Math.sin(yaw)*s)*dt*speed/l);moving=true}else if(destination){if(auto.length){let [tx,tz]=auto[0],dx=tx-x,dz=tz-z,dist=Math.hypot(dx,dz);if(dist<.1)auto.shift();else{let a=Math.atan2(dx,-dz),diff=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw));yaw+=diff*Math.min(1,dt*6);let d=Math.min(dist,dt*4.5),ox=x,oz=z;move(dx/dist*d,dz/dist*d);if(Math.hypot(x-ox,z-oz)<.0001){stopAuto();toast('Yolu tekrar bulalım.')}moving=true;pitch*=.94}}else{let arrived=destination;stopAuto();effects.play('arrival');toast('Buradayız: '+arrived.label);if(arrived.visitOnly)visitView(arrived);else if(arrived.interiorGoal)enterInterior(arrived.portal,arrived.interiorGoal);else if(arrived.city&&arrived.actions?.length&&near(arrived.x,arrived.z,1.8))useStation(arrived)}}movePet(dt);saveTimer+=dt;if(saveTimer>5){save();saveTimer=0}}
let y=1.32+(riding?.15:0)+(moving?Math.sin(now*.012)*.025:0),az=z,ax=x,ap=pitch,entities=[];
if(!riding&&Math.hypot(x-state.bike.x,z-state.bike.z)>.65)entities.push({mesh:bikeModel,x:state.bike.x,z:state.bike.z,yaw:.3});
if(state.pet&&petPos)entities.push({mesh:state.pet.kind==='dog'?dogModel:catModel,...petPos});
else{entities.push({mesh:catModel,x:-1.5,z:13.9,yaw:2.8},{mesh:dogModel,x:3.4,z:13.9,yaw:2.8})}
if(animation){const a=animation;let t=Math.min(1,(now-a.start)/a.duration);
 if(a.kind==='swing'){az=z+Math.sin(t*Math.PI*4)*.58;y+=.19+Math.sin(t*Math.PI*4)**2*.32;ap=Math.sin(t*Math.PI*4)*.16}
 else if(a.kind==='slide'){ax=x+Math.sin(t*Math.PI)*.6;y+=1.1*(1-t);ap=-.25}
 else if(a.kind==='ball'){
  a.pass.advance(dt);const p=a.pass.position();parkBall={x:p.x,z:p.z,y:p.y-.20};
  t=a.pass.done?1:0;
 }else if(a.kind==='greet'){a.elapsed+=dt;t=!life.isGreeting(a.friendId)||a.elapsed*1000>a.duration+250?1:0}
 if(t>=1){animation=null;const returned=a.pass?.returned;a.pass?.dispose();a.done(returned)}
}
if(!isCity(x,z))entities.push({mesh:football,...parkBall});
const inside=indoors(x,z),weather=weatherForDay(state.day),lighting=daylight(state.minutes,inside);entities.push(...life.render(dt,x,z,!paused,lighting));let eye=[ax,y,az],right=[Math.cos(yaw),0,Math.sin(yaw)],forward=[Math.sin(yaw)*Math.cos(ap),Math.sin(ap),-Math.cos(yaw)*Math.cos(ap)],up=[-Math.sin(yaw)*Math.sin(ap),Math.cos(ap),Math.cos(yaw)*Math.sin(ap)],aspect=canvas.width/canvas.height;
renderer.draw({eye,right,forward,up,aspect,...lighting,entities,inside,weather,minutes:state.minutes});
function project(t,height){let d=[t.x-eye[0],height-eye[1],t.z-eye[2]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),dd=dot(d,forward);return {dd,xx:(dot(d,right)*1.28/aspect/dd+1)/2,yy:(1-dot(d,up)*1.28/dd)/2}}
function mark(e,p,visible){e.hidden=!visible||p.dd<=.2||p.xx<.05||p.xx>.95||p.yy<.11||p.yy>.85;if(!e.hidden){e.style.left=p.xx*100+'%';e.style.top=p.yy*100+'%'}}
let s=getNearest()[0],target=destination||((s?.d<4)?s:null);if(target){$('targetname').textContent=target.label;mark($('target'),project(target,1.45),true)}else $('target').hidden=true;
for(let l of [...landmarks,...cityPlaces]){let p=project(l,2.9);mark(dots.get((l.city?'city-':'')+l.id),p,!!l.city===isCity(x,z)&&!indoors(x,z)&&Math.hypot(x-l.x,z-l.z)<(l.city?65:44))}
if(now-lastHUD>150){lastHUD=now;updateHUD()}requestAnimationFrame(render)}
$('sound').textContent=voice?'🔊':'🔇';updateHUD();requestAnimationFrame(render);
window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});


