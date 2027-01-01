import {ball,box,mesh} from '../engine/geometry.js';
export function petMesh(kind){return mesh(()=>{
const dog=kind==='dog',fur=dog?'#d4a06e':'#e6c7ac',dark=dog?'#9b6c4f':'#ae826a';
ball(0,.32,0,.29,.23,.43,fur);ball(0,.54,-.34,.23,.23,.23,fur);
for(const x of [-.18,.18])for(const z of [-.19,.22])ball(x,.12,z,.085,.17,.09,fur,7,4);
for(const x of [-.19,.19]){ball(x,dog?.55:.73,-.34,.08,dog?.18:.12,.105,dark,7,5);ball(x*.53,.59,-.545,.033,.04,.022,'#384148',6,4)}
ball(0,.48,-.55,.065,.05,.045,dark,6,4);ball(0,.43,.44,.075,.23,.075,dark,7,4);
box(0,.39,-.27,.35,.045,.21,dog?'#e8817c':'#82bbbd');
})}
export function ballMesh(){return mesh(()=>{ball(0,.2,0,.21,.21,.21,'#f88f6d',12,8);ball(0,.2,0,.11,.215,.215,'#f8db8d',10,6)})}
