import {mesh,box,ball,surfaceQuad} from '../../engine/geometry.js';
const skin=['#e9b58c','#bd825c','#8f573d','#f2c6a2'],hair=['#5a3e2d','#352c28','#8d5c3c','#c09260'];
const shirts=['#719baf','#c87b76','#d6b45f','#72996e','#aa89b8','#6e849e'];
export function humanMesh(variant,frame,child=false){
 const s=child?.73:1,cl=shirts[variant%shirts.length],sk=skin[variant%skin.length],hc=hair[variant%hair.length],stride=Math.sin(frame*Math.PI/2)*.14*s;
 return mesh(()=>{
  for(const side of [-1,1]){const d=side*stride;box(side*.105*s,.025,-d,.15*s,.09*s,.26*s,'#48535b');ball(side*.105*s,.29*s,-d*.50,.083*s,.26*s,.091*s,'#4d6780',6,4);ball(side*.245*s,.91*s,d*.55,.075*s,.21*s,.079*s,cl,6,4);ball(side*.29*s,.68*s,d,.057*s,.077*s,.066*s,sk,6,4)}
  ball(0,.83*s,0,.225*s,.31*s,.14*s,cl,8,5);box(0,1.09*s,0,.115*s,.115*s,.11*s,sk);ball(0,1.32*s,0,.18*s,.225*s,.172*s,sk,10,6);ball(0,1.45*s,.018*s,.184*s,.13*s,.17*s,hc,10,5);
  for(const side of [-1,1]){ball(side*.066*s,1.34*s,-.157*s,.024*s,.023*s,.014*s,'#fff8eb',6,3);ball(side*.066*s,1.34*s,-.169*s,.012*s,.014*s,.007*s,'#35434b',6,3)}
  ball(0,1.28*s,-.17*s,.031*s,.03*s,.032*s,sk,6,3);box(0,1.225*s,-.164*s,.075*s,.013*s,.022*s,'#a56553');
  if(variant%3===1)ball(0,1.33*s,.15*s,.14*s,.18*s,.075*s,hc,8,4);
 });
}
const colors=['#e6e6dc','#9eafb7','#ba6e64','#7196a4','#c9b994','#6f7e87'];
export function carMesh(variant){const col=colors[variant%colors.length],glass='#527887',rubber='#30383b';return mesh(()=>{
 box(0,.17,0,1.05,.32,2.16,col);box(0,.10,0,.99,.14,2.05,'#6c7476');
 surfaceQuad([-.43,.48,-.58],[.43,.48,-.58],[.34,.84,-.27],[-.34,.84,-.27],glass);
 surfaceQuad([-.43,.48,.67],[.43,.48,.67],[.34,.84,.43],[-.34,.84,.43],glass);
 for(const side of [-1,1]){surfaceQuad([side*.43,.48,-.58],[side*.43,.48,.67],[side*.34,.84,.43],[side*.34,.84,-.27],glass);
  box(side*.39,.48,.08,.046,.35,.064,col);box(side*.53,.41,-.39,.13,.08,.14,col);
  for(const z of [-.69,.70]){ball(side*.48,.20,z,.105,.19,.19,rubber,10,5);ball(side*.56,.20,z,.026,.10,.10,'#aeb8ba',8,4)}
  for(const z of [-1.086,1.086])box(side*.36,.36,z,.23,.12,.035,z<0?'#fff1cd':'#e25450');
  box(side*.527,.40,.15,.026,.035,.14,'#dde0d8');
 }box(0,.83,.08,.72,.055,.76,col);box(0,.27,-1.09,.40,.11,.03,'#46545b');box(0,.24,1.09,.30,.095,.025,'#eaece2')
})}
export function shadowMesh(w,d){return mesh(()=>{const n=14;for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;surfaceQuad([0,0,0],[Math.cos(a)*w/2,0,Math.sin(a)*d/2],[Math.cos(b)*w/2,0,Math.sin(b)*d/2],[0,0,0],'#626e6a',.74)}})}
