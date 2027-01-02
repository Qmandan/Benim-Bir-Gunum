import {BehaviourTree,State} from 'mistreevous';
// Evaluate local facts each tick. A greeting has priority over the daily routine;
// no network, remote AI, or player data is involved.
const definition=`root {
 selector {
  sequence { condition [Greeting] action [Greet] }
  sequence { condition [Resting] action [Rest] }
  action [Walk]
 }
}`;
export function createNpcDecision(){
 let facts={},choice='walk';
 const tree=new BehaviourTree(definition,{
  Greeting:()=>Boolean(facts.greeting), Resting:()=>Boolean(facts.resting),
  Greet:()=>{choice='greet';return State.SUCCEEDED},
  Rest:()=>{choice='rest';return State.SUCCEEDED},
  Walk:()=>{choice='walk';return State.SUCCEEDED}
 });
 return {decide(next){facts=next;tree.step();return choice}};
}
