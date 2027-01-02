import {drawStaticModel} from '../../assets/static-models.js';
import {mesh,box,surfaceQuad,withSurface} from '../../../engine/geometry.js';
const colors=['#e6e6dc','#9eafb7','#ba6e64','#7196a4','#c9b994','#6f7e87'];
function wheel(x,z,side){
 const n=20,c='#34393b',rim='#b4bec0';
 for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
  const p=(theta,rx,r)=>[x+side*rx,.205+Math.cos(theta)*r,z+Math.sin(theta)*r];
  withSurface('rubber',()=>surfaceQuad(p(a,-.08,.199),p(b,-.08,.199),p(b,.08,.199),p(a,.08,.199),c,.92));
  withSurface('rubber',()=>surfaceQuad(p(a,.081,.199),p(b,.081,.199),p(b,.09,.113),p(a,.09,.113),c,.86));
  withSurface('steel',()=>surfaceQuad(p(a,.091,.113),p(b,.091,.113),p(b,.092,.082),p(a,.092,.082),rim,.90));
  if(i%4===0)withSurface('steel',()=>surfaceQuad(p(a,.092,.085),p(b,.092,.085),p(b,.094,.025),p(a,.094,.025),rim,.95));

 }
}
export function legacyCarMesh(variant){
 const col=colors[variant%colors.length],glass='#617b88';
 return mesh(()=>{
 // Beveled body panels and distinct hood / bumpers within previous road envelope.
 const rings=[[-1.08,.42,.23,.35],[-.95,.51,.18,.43],[-.61,.53,.17,.46],[.60,.53,.17,.46],[.97,.50,.18,.43],[1.08,.42,.23,.35]];
 withSurface('auto-paint',()=>{for(let j=1;j<rings.length;j++){
  const profile=([z,w,lo,hi])=>[[-w*.88,lo,z],[w*.88,lo,z],[w,lo+.11,z],[w*.96,hi-.06,z],[w*.76,hi,z],[-w*.76,hi,z],[-w*.96,hi-.06,z],[-w,lo+.11,z]];
  const a=profile(rings[j-1]),b=profile(rings[j]);for(let i=0;i<8;i++){const k=(i+1)%8;surfaceQuad(a[i],a[k],b[k],b[i],col,.80+(i%4)*.07)}
 }
 box(0,.21,-1.078,.84,.135,.035,col);box(0,.21,1.078,.84,.135,.035,col)});
 const roofEnd=variant%3===0?.53:variant%3===1?.40:.30;
 withSurface('auto-glass',()=>surfaceQuad([-.40,.46,-.62],[.40,.46,-.62],[.32,.84,-.25],[-.32,.84,-.25],glass));
 withSurface('auto-glass',()=>surfaceQuad([-.40,.46,.72],[.40,.46,.72],[.32,.84,roofEnd],[-.32,.84,roofEnd],glass));
 for(const side of [-1,1]){
  withSurface('auto-glass',()=>surfaceQuad([side*.40,.46,-.62],[side*.40,.46,.72],[side*.32,.84,roofEnd],[side*.32,.84,-.25],glass));
  surfaceQuad([side*.405,.46,.10],[side*.325,.84,.08],[side*.325,.84,.12],[side*.405,.46,.14],'#455256');
  withSurface('auto-paint',()=>box(side*.45,.49,-.36,.11,.075,.13,col));
  for(const z of [-.69,.70])wheel(side*.455,z,side);
  for(const z of [-1.08,1.08])box(side*.31,.30,z,.24,.092,.025,z<0?'#fff0cc':'#c84442');
  box(side*.519,.42,.14,.025,.028,.14,'#d9dcd4');
  box(side*.529,.24,0,.020,.035,.90,'#747b7b');
 }
 withSurface('auto-paint',()=>box(0,.83,(roofEnd-.25)/2,.66,.047,roofEnd+.25,col));box(0,.26,-1.10,.38,.10,.028,'#343f43');
 box(0,.24,1.10,.32,.09,.025,'#eaece2');
 box(0,.23,-1.111,.23,.055,.014,'#e6e7dd');
 for(let n=-2;n<=2;n++)box(n*.06,.292,-1.118,.027,.014,.008,'#718083');
 // Painted A/C pillars frame the glass and add recognizable vehicle shape.
 for(const side of [-1,1]){
  for(const z of [-.62,.72]){const t=z<0?-.25:roofEnd;withSurface('auto-paint',()=>surfaceQuad([side*.40,.46,z],[side*.37,.46,z],[side*.30,.84,t],[side*.33,.84,t],col,.94))}
  withSurface('steel',()=>surfaceQuad([side*.38,.465,-.60],[side*.40,.465,-.60],[side*.40,.465,.71],[side*.38,.465,.71],'#9bacad'));
 }
 // Body seams, wheel arches and highlights enhance the existing road envelope.
 for(const side of [-1,1]){
  surfaceQuad([side*.527,.23,-.43],[side*.527,.43,-.43],[side*.527,.43,-.45],[side*.527,.23,-.45],'#667474');
  surfaceQuad([side*.527,.23,.25],[side*.527,.43,.25],[side*.527,.43,.27],[side*.527,.23,.27],'#667474');
  box(side*.31,.369,-1.092,.19,.017,.018,'#e9f3ee');
  box(side*.31,.362,1.092,.18,.018,.018,'#ee7772');
 }

 });
}


export const vehicleModelIds=Object.freeze(['car-sedan','car-hatch','car-crossover']);
// Retain a cheaper model for distant traffic. Hysteresis avoids alternating
// mesh identities near the threshold, and road/safety logic is unchanged.
export function vehicleDetail(distance,wasDetailed=false){return distance<=(wasDetailed?18:14)}
export function carMesh(variant,detail=true){
 if(!detail)return legacyCarMesh(variant);
 const model=vehicleModelIds[variant%vehicleModelIds.length],color=colors[variant%colors.length];
 const result=mesh(()=>drawStaticModel(model,0,0,0,1,0,{'auto-paint':color}));
 result.smooth=true;return result;
}
