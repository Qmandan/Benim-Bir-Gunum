export function spatialBatches(raw,kinds,cell=80,details=[]){
 const groups=new Map();
 for(let i=0;i<raw.length;i+=18){
  const x=(raw[i]+raw[i+6]+raw[i+12])/3,z=(raw[i+2]+raw[i+8]+raw[i+14])/3;
  const name=kinds[i/18]||'plain',detail=!!details[i/18],size=detail?24:cell,tile=Math.floor(x/size)+','+Math.floor(z/size),key=name+'|'+tile+'|'+Number(detail);
  let g=groups.get(key);if(!g){g={name,tile,detail,raw:[]};groups.set(key,g)}
  for(let j=i;j<i+18;j++)g.raw.push(raw[j]);
 }return [...groups.values()];
}
// Weld normal directions at coincident vertices for rounded character geometry.
export function smoothNormals(positions,normals){
 const keys=[],sum=new Map();
 for(let i=0;i<positions.length;i+=3){
  const k=positions.slice(i,i+3).map(n=>Math.round(n*10000)).join(',');keys.push(k);
  const s=sum.get(k)||[0,0,0];for(let j=0;j<3;j++)s[j]+=normals[i+j];sum.set(k,s);
 }
 for(let i=0;i<keys.length;i++){const v=sum.get(keys[i]),d=Math.hypot(...v);if(d>.001)for(let j=0;j<3;j++)normals[i*3+j]=v[j]/d}
 return normals;
}
