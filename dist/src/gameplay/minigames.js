// Pure, child-friendly mini-game rules. No scores, timer pressure or penalties.
export const memoryIcons=['🍎','🐱','🌻','🚲'];
export function memoryDeck(random=Math.random){
 const out=[...memoryIcons,...memoryIcons];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out;
}
export function memoryState(deck=memoryDeck()){return {deck,open:[],matched:[]}}
export function memoryTurn(state,index){
 if(!Number.isInteger(index)||index<0||index>=state.deck.length||state.matched.includes(index)||state.open.includes(index))return state;
 let open=state.open.length===2?[]:[...state.open];open.push(index);let matched=[...state.matched];
 if(open.length===2&&state.deck[open[0]]===state.deck[open[1]]){matched.push(...open);open=[]}
 return {...state,open,matched};
}
export const memoryDone=s=>s.matched.length===s.deck.length;
export function hopTurn(step,n){return n===step+1?Math.min(8,step+1):step}
