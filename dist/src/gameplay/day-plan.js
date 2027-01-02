import {stations} from './activities.js';
// Suggestions, never mandatory: identified by existing station/action labels
// so earlier saves still count. Entries are deliberately independent modules.
const entries=[
 ['bed','make','🛏️','Yatağı topla','Sabah'],
 ['sink','brush','🪥','Dişlerini fırçala','Sabah'],
 ['food','eat','🍽️','Kahvaltı yap','Sabah'],
 ['teacher','math','🏫','Okulda bir ders yap','Okul'],
 ['schoolfriend','schoolplay','👧','Arkadaşınla oyna','Okul'],
 ['cashier','checkout','🛒','Alışverişi tamamla','Öğleden sonra'],
 ['ballfriend','ball','⚽','Parkta top oyna','Öğleden sonra'],
 ['bath','bath','🛁','Banyo yap','Akşam']
];
export function dayPlan(state){
 const petEntries=state.pet?[
 ['petbed','petfood','🍲','Hayvanına mama ver','Sabah'],
 ['petbed','petwater','💧','Hayvanına su ver','Öğleden sonra'],
 ['petbed','petcaress','🐾','Hayvanınla oyna','Akşam']
 ]:[];
 return [...entries,...petEntries].map(([sid,aid,icon,label,period])=>{
  const station=stations.find(s=>s.id===sid),action=station.actions.find(a=>a.id===aid);
  return {id:aid,icon,label,period,station,done:!!(state.visited?.[action.name]||(aid==='petcaress'&&state.visited?.['Oyun oyna']))};
 });
}
export function daySuggestion(state){
 const plan=dayPlan(state);
 // A gentle suggestion based on the game clock, not a failure or deadline.
 const preferred=state.minutes<510?'Sabah':state.minutes<720?'Okul':state.minutes<1080?'Öğleden sonra':'Akşam';
 return plan.find(a=>a.period===preferred&&!a.done)||plan.find(a=>!a.done)||null;
}
