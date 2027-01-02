const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const times=[0,330,420,720,1020,1140,1320,1440];
const colors=[[.14,.23,.37],[.34,.40,.53],[.64,.78,.88],[.58,.81,.95],[.75,.81,.88],[.83,.57,.43],[.20,.29,.43],[.14,.23,.37]];
const brightness=[.46,.64,.88,1,.94,.75,.47,.46];
export function daylight(minutes,indoor=false){
 const m=((minutes%1440)+1440)%1440,i=times.findIndex((v,j)=>j>0&&m<v)-1,t=(m-times[i])/(times[i+1]-times[i]);
 const sky=mix(colors[i],colors[i+1],t),light=brightness[i]+(brightness[i+1]-brightness[i])*t;
 const sunAngle=(m-360)/720*Math.PI,elevation=Math.max(.24,Math.sin(sunAngle)),horizontal=Math.cos(sunAngle);
 return {sky,light:indoor?Math.max(.9,light):light,sunDirection:[horizontal*.65,-elevation,.37],sunColor:m<510||m>1020?[1,.75,.55]:[1,.94,.82],shadowOffset:[-horizontal*.13,-.10]};
}
