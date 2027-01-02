// Baked, cost-effective facade detail: deep reveals, aluminum/PVC frames,
// glass reflection, sill, curtains and roller shutter, in a single surface.
export function windowPixel(name,u,v,glass=[117,159,183]){
 const edge=Math.min(u,1-u,v,1-v),shadow=Math.min(1,Math.max(0,(edge-.025)*40));let k=0;
 if(edge<.026)return [83,79,73];
 if(edge<.055)return [163,159,149].map(c=>c*shadow*.35+c*.65);
 if(v<.075)return [221,219,208];
 if(edge<.10||Math.abs(u-.5)<.018||Math.abs(v-.55)<.015)return [225,226,219];
 if(edge<.115)return [84,92,96];
 if(name==='window-shutter'&&v>.70){k=Math.floor((v-.70)*75)%2?190:222;return [k,k-4,k-10]}
 if(name==='window-curtain'&&(u<.24||u>.76)){k=188+23*Math.sin(u*144);return [k,k-4,k-13]}
 const reflect=Math.max(0,1-Math.abs(v-(.80-u*.25))*18);
 return glass.map((c,i)=>Math.min(255,c*(.78+.17*v)+reflect*[16,21,25][i]));
}
