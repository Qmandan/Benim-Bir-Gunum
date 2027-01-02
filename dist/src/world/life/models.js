import {mesh,box,ball,surfaceQuad} from '../../engine/geometry.js';
const skin=['#e9b58c','#bd825c','#8f573d','#f2c6a2'],hair=['#5a3e2d','#352c28','#8d5c3c','#c09260'];
const shirts=['#719baf','#c87b76','#d6b45f','#72996e','#aa89b8','#6e849e'];
// Original articulated silhouettes. Limbs follow a four-frame walking cycle.
export function humanMesh(variant,frame,child=false){
 const s=child?.73:1,cl=shirts[variant%shirts.length],sk=skin[variant%skin.length],hc=hair[variant%hair.length],stride=Math.sin(frame*Math.PI/2)*.14*s;
 const m=mesh(()=>{
  for(const side of [-1,1]){
   const d=side*stride,px=side*.085*s;
   ball(px,.09*s,-d-.035*s,.082*s,.063*s,.156*s,'#39434b',7,4);
   ball(px,.24*s,-d*.73,.066*s,.174*s,.067*s,'#536b80',7,4);
   ball(px,.47*s,-d*.28,.084*s,.19*s,.090*s,'#50667c',7,4);
   ball(side*.19*s,.96*s,d*.3,.077*s,.142*s,.081*s,cl,7,4);
   ball(side*.23*s,.81*s,d*.55,.055*s,.12*s,.060*s,sk,7,4);
   ball(side*.24*s,.675*s,d,.050*s,.080*s,.053*s,sk,7,4);
  }
  ball(0,.68*s,0,.17*s,.16*s,.111*s,'#50667c',8,4);
  ball(0,.89*s,0,.187*s,.252*s,.13*s,cl,9,6);
  box(0,.70*s,0,.27*s,.037*s,.18*s,'#495c69');
  ball(0,1.13*s,0,.066*s,.10*s,.065*s,sk,7,4);
  ball(0,1.31*s,0,.145*s,.197*s,.14*s,sk,12,7);
  ball(0,1.43*s,.018*s,.151*s,.097*s,.143*s,hc,10,5);
  for(const side of [-1,1]){
   ball(side*.144*s,1.31*s,.005*s,.022*s,.035*s,.027*s,sk,6,3);
   ball(side*.051*s,1.335*s,-.128*s,.021*s,.013*s,.014*s,'#e9e4d9',7,3);
   ball(side*.051*s,1.335*s,-.139*s,.009*s,.011*s,.006*s,'#35434b',6,3);
   box(side*.051*s,1.363*s,-.132*s,.034*s,.012*s,.009*s,hc);
  }
  ball(0,1.29*s,-.138*s,.024*s,.033*s,.027*s,sk,7,3);box(0,1.235*s,-.130*s,.056*s,.011*s,.017*s,'#a56553');
  if(variant%3===1)ball(0,1.32*s,.12*s,.12*s,.17*s,.070*s,hc,8,4);
  if(variant%3===2){box(0,.85*s,.145*s,.25*s,.32*s,.12*s,'#a88c64');for(const side of [-1,1])box(side*.105*s,.90*s,-.12*s,.037*s,.25*s,.025*s,'#a88c64')}
 });m.smooth=true;return m;
}
const colors=['#e6e6dc','#9eafb7','#ba6e64','#7196a4','#c9b994','#6f7e87'];
function wheel(x,z,side){
 const n=16,c='#34393b',rim='#b4bec0';
 for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
  const p=(theta,rx,r)=>[x+side*rx,.205+Math.cos(theta)*r,z+Math.sin(theta)*r];
  surfaceQuad(p(a,-.08,.199),p(b,-.08,.199),p(b,.08,.199),p(a,.08,.199),c,.92);
  surfaceQuad(p(a,.081,.199),p(b,.081,.199),p(b,.09,.113),p(a,.09,.113),c,.86);
  surfaceQuad(p(a,.091,.113),p(b,.091,.113),[x+side*.091,.205,z],[x+side*.091,.205,z],rim,.72+.28*(i%2));
 }
}
export function carMesh(variant){
 const col=colors[variant%colors.length],glass='#526d75';
 return mesh(()=>{
 // Beveled body panels and distinct hood / bumpers within previous road envelope.
 const rings=[[-1.08,.42,.23,.35],[-.95,.51,.18,.43],[-.61,.53,.17,.46],[.60,.53,.17,.46],[.97,.50,.18,.43],[1.08,.42,.23,.35]];
 for(let j=1;j<rings.length;j++){
  const profile=([z,w,lo,hi])=>[[-w*.88,lo,z],[w*.88,lo,z],[w,lo+.11,z],[w*.96,hi-.06,z],[w*.76,hi,z],[-w*.76,hi,z],[-w*.96,hi-.06,z],[-w,lo+.11,z]];
  const a=profile(rings[j-1]),b=profile(rings[j]);for(let i=0;i<8;i++){const k=(i+1)%8;surfaceQuad(a[i],a[k],b[k],b[i],col,.80+(i%4)*.07)}
 }
 box(0,.21,-1.078,.84,.135,.035,col);box(0,.21,1.078,.84,.135,.035,col);
 const roofEnd=variant%3===0?.53:variant%3===1?.40:.30;
 surfaceQuad([-.40,.46,-.62],[.40,.46,-.62],[.32,.84,-.25],[-.32,.84,-.25],glass);
 surfaceQuad([-.40,.46,.72],[.40,.46,.72],[.32,.84,roofEnd],[-.32,.84,roofEnd],glass);
 for(const side of [-1,1]){
  surfaceQuad([side*.40,.46,-.62],[side*.40,.46,.72],[side*.32,.84,roofEnd],[side*.32,.84,-.25],glass);
  surfaceQuad([side*.405,.46,.10],[side*.325,.84,.08],[side*.325,.84,.12],[side*.405,.46,.14],'#455256');
  box(side*.45,.49,-.36,.11,.075,.13,col);
  for(const z of [-.69,.70])wheel(side*.455,z,side);
  for(const z of [-1.08,1.08])box(side*.31,.30,z,.24,.092,.025,z<0?'#fff0cc':'#c84442');
  box(side*.519,.42,.14,.025,.028,.14,'#d9dcd4');
  box(side*.529,.24,0,.020,.035,.90,'#747b7b');
 }
 box(0,.83,(roofEnd-.25)/2,.66,.047,roofEnd+.25,col);box(0,.26,-1.10,.38,.10,.028,'#343f43');
 box(0,.24,1.10,.32,.09,.025,'#eaece2');
 box(0,.23,-1.111,.23,.055,.014,'#e6e7dd');
 for(let n=-2;n<=2;n++)box(n*.06,.292,-1.118,.027,.014,.008,'#718083');
 // Body seams, wheel arches and highlights enhance the existing road envelope.
 for(const side of [-1,1]){
  surfaceQuad([side*.527,.23,-.43],[side*.527,.43,-.43],[side*.527,.43,-.45],[side*.527,.23,-.45],'#667474');
  surfaceQuad([side*.527,.23,.25],[side*.527,.43,.25],[side*.527,.43,.27],[side*.527,.23,.27],'#667474');
  box(side*.31,.369,-1.092,.19,.017,.018,'#e9f3ee');
  box(side*.31,.362,1.092,.18,.018,.018,'#ee7772');
 }

 });
}
export function shadowMesh(w,d){return mesh(()=>{const n=14;for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;surfaceQuad([0,0,0],[Math.cos(a)*w/2,0,Math.sin(a)*d/2],[Math.cos(b)*w/2,0,Math.sin(b)*d/2],[0,0,0],'#626e6a',.74)}})}
