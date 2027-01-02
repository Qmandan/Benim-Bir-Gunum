import {button,note,row} from './panels.js';
import {memoryState,memoryTurn,memoryDone,hopTurn} from '../gameplay/minigames.js';
export function showMemory(open,finish){
 let state=memoryState();
 function draw(){
  const p=open('Aynı iki resmi bul. Yanlış seçim yaparsan tekrar dene!');
  note(p,state.matched.length/2+' / 4 eşleşme');const grid=document.createElement('div');grid.className='minigame-grid';p.append(grid);
  state.deck.forEach((icon,i)=>{const shown=state.open.includes(i)||state.matched.includes(i),b=button(grid,shown?icon:'❔',()=>{state=memoryTurn(state,i);draw()},'game-tile');b.disabled=state.matched.includes(i);b.setAttribute('aria-label',shown?icon:'Kapalı kart '+(i+1))});
  if(memoryDone(state))button(p,'✓ Bitirdim',finish,'primary');
 }draw();
}
export function showHopscotch(open,finish){
 let step=0;
 function draw(){
  const p=open('1’den 8’e kadar sırayla taşlara dokun.');note(p,step===8?'Harika! Sekseği tamamladın.':'Sıradaki sayı: '+(step+1));
  const grid=document.createElement('div');grid.className='minigame-grid hopscotch';p.append(grid);
  for(let i=1;i<=8;i++){const b=button(grid,i<=step?'✓':String(i),()=>{step=hopTurn(step,i);draw()},'game-tile');b.disabled=i<=step;b.setAttribute('aria-label','Seksek taşı '+i)}
  if(step===8)button(p,'✓ Bitirdim',finish,'primary');
 }draw();
}
