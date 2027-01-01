export const keys={}, joy=[0,0];
export function bindControls({canvas,isPaused,interact,guide,stopAuto,lookAround}){
const $=id=>document.getElementById(id);
document.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault();if(e.key===' '||e.key==='Enter')interact();if(e.key.toLowerCase()==='g')guide()});document.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);window.addEventListener('blur',()=>{Object.keys(keys).forEach(k=>delete keys[k]);joy[0]=0;joy[1]=0;$('knob').style.transform='none'});
let jid=null;const j=$('joystick');function joystick(e){let r=j.getBoundingClientRect(),a=e.clientX-r.left-r.width/2,b=e.clientY-r.top-r.height/2,m=r.width*.32,k=Math.max(1,Math.hypot(a,b)/m);a/=k;b/=k;joy[0]=a/m;joy[1]=b/m;$('knob').style.transform='translate('+a+'px,'+b+'px)'}
j.onpointerdown=e=>{if(isPaused())return;stopAuto();jid=e.pointerId;j.setPointerCapture(jid);joystick(e)};j.onpointermove=e=>{if(e.pointerId===jid)joystick(e)};function release(e){if(e.pointerId!==jid)return;jid=null;joy[0]=0;joy[1]=0;$('knob').style.transform='none'}j.onpointerup=release;j.onpointercancel=release;j.onlostpointercapture=release;
let look=null;canvas.onpointerdown=e=>{if(isPaused())return;stopAuto();look={id:e.pointerId,x:e.clientX,y:e.clientY,m:0};canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(!look||look.id!==e.pointerId||isPaused())return;let dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;look.m+=Math.abs(dx)+Math.abs(dy);lookAround(dx,dy)};canvas.onpointerup=e=>{if(look&&look.id===e.pointerId){if(look.m<8&&!isPaused()){interact()}look=null}};canvas.onpointercancel=()=>look=null;

}
