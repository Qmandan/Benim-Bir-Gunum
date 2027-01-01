// Pure simulation state. Times, money and needs are game values only.
export const clamp=(v,min=0,max=100)=>Math.min(max,Math.max(min,v));
export const fresh=()=>({day:1,minutes:420,needs:[90,72,85,75],wallet:60,basket:{},pantry:{},pet:null,visited:{},log:[],clothes:'Günlük kıyafet',bike:{x:1.8,z:1.4},position:{x:-8,z:-8.9,yaw:-.75,pitch:-.08}});
export const formatTime=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(Math.floor(m)%60).padStart(2,'0');
export function advance(s,minutes){s.minutes=Math.min(1439,s.minutes+minutes);s.needs=s.needs.map((n,i)=>clamp(n-minutes*[.035,.046,.009,.025][i],10));if(s.pet){s.pet.food=clamp(s.pet.food-minutes*.045,10);s.pet.water=clamp(s.pet.water-minutes*.055,10);s.pet.happy=clamp(s.pet.happy-minutes*.022,10)}}
export function reward(s,activity,minutes=7,delta=[0,0,3,0]){advance(s,minutes);s.needs=s.needs.map((v,i)=>clamp(v+(delta[i]||0),10));s.visited[activity]=(s.visited[activity]||0)+1;s.log.unshift({name:activity,time:formatTime(s.minutes)});s.log=s.log.slice(0,100)}
export function sleep(s){s.day++;s.minutes=420;s.wallet+=20;s.needs=[100,65,85,75];s.visited={};s.log=[];if(s.pet){s.pet.food=clamp(s.pet.food-12,10);s.pet.water=clamp(s.pet.water-14,10)}}
export function loadGame(){try{let s=JSON.parse(localStorage.getItem('benim-gunum-v2'));if(s&&Number.isFinite(s.day)&&Array.isArray(s.needs)&&s.position)return {...fresh(),...s}}catch{}return fresh()}
export function saveGame(s){try{localStorage.setItem('benim-gunum-v2',JSON.stringify(s))}catch{}}
export function location(x,z){if(x>-12&&x<12&&z>-13&&z<-4)return x<-4?'Odam':x<4?'Banyo':'Mutfak';if(x>-12&&x<12&&z>=-4&&z<-1)return 'Ev · Koridor';if(x>-12&&x<-4&&z>=-1&&z<6)return 'Oturma odası';if(x>16&&x<28&&z>-12&&z<-2)return 'Okul';if(x>29&&x<43&&z>5&&z<16)return 'Market';if(x>-3&&x<5&&z>9&&z<16)return 'Hayvan dostları merkezi';if(x>7&&x<24&&z>8&&z<22)return 'Park';return 'Mahalle'}
export const indoors=(x,z)=>location(x,z)!=='Mahalle'&&location(x,z)!=='Park';
