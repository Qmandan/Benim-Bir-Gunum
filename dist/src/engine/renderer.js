import {V,faces} from './geometry.js';
import {softwareRenderer} from './software-renderer.js';
export function createRenderer(canvas){
let gl;try{gl=canvas.getContext('webgl',{antialias:true,alpha:false})}catch{}
if(!gl)return softwareRenderer(canvas);
const vs=`attribute vec3 p; attribute vec3 c; varying vec3 color; varying float depth; uniform vec3 eye,right,up,forward,offset; uniform float aspect,rotation; void main(){vec3 pos=vec3(p.x*cos(rotation)+p.z*sin(rotation),p.y,-p.x*sin(rotation)+p.z*cos(rotation))+offset;vec3 d=pos-eye;float z=dot(d,forward);depth=z;gl_Position=vec4(dot(d,right)*1.28/aspect,dot(d,up)*1.28,z*1.002-0.16,z);color=c;}`;
const fs=`precision mediump float; varying vec3 color; varying float depth; uniform vec3 fog; uniform float light; void main(){vec3 col=color*light;gl_FragColor=vec4(mix(col,fog,clamp((depth-21.0)/53.0,0.0,.82)),1.0);}`;
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('shader');gl.useProgram(program);
const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);const pLoc=gl.getAttribLocation(program,'p'),cLoc=gl.getAttribLocation(program,'c');gl.enableVertexAttribArray(pLoc);gl.vertexAttribPointer(pLoc,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(cLoc);gl.vertexAttribPointer(cLoc,3,gl.FLOAT,false,24,12);gl.enable(gl.DEPTH_TEST);
const U={};for(let n of ['eye','right','up','forward','aspect','fog','light','offset','rotation'])U[n]=gl.getUniformLocation(program,n);

const meshBuffers=new WeakMap();
function bind(buffer){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.vertexAttribPointer(pLoc,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(cLoc,3,gl.FLOAT,false,24,12)}
return {software:false,resize:(w,h)=>gl.viewport(0,0,w,h),draw:({eye,right,forward,up,aspect,sky,light,entities=[]})=>{
gl.clearColor(...sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
gl.uniform3fv(U.eye,eye);gl.uniform3fv(U.right,right);gl.uniform3fv(U.up,up);gl.uniform3fv(U.forward,forward);gl.uniform1f(U.aspect,aspect);gl.uniform3fv(U.fog,sky);gl.uniform1f(U.light,light);bind(buf);gl.uniform3f(U.offset,0,0,0);gl.uniform1f(U.rotation,0);gl.drawArrays(gl.TRIANGLES,0,V.length/6);
for(const e of entities){let b=meshBuffers.get(e.mesh);if(!b){b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,e.mesh.vertices,gl.STATIC_DRAW);meshBuffers.set(e.mesh,b)}bind(b);gl.uniform3f(U.offset,e.x,e.y||0,e.z);gl.uniform1f(U.rotation,e.yaw||0);gl.drawArrays(gl.TRIANGLES,0,e.mesh.vertices.length/6)}

}};}
