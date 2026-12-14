import { VERTEX, FRAGMENT } from './shaders.js';
function compile(gl,type,source){
 const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){const msg=gl.getShaderInfoLog(shader);gl.deleteShader(shader);throw Error(msg);}
 return shader;
}
export class GlassGPU {
 constructor(canvas){
  this.gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false,stencil:false});
  if(!this.gl)throw Error('WebGL unavailable');
  const g=this.gl,v=compile(g,g.VERTEX_SHADER,VERTEX),f=compile(g,g.FRAGMENT_SHADER,FRAGMENT);
  this.program=g.createProgram();g.attachShader(this.program,v);g.attachShader(this.program,f);g.linkProgram(this.program);g.deleteShader(v);g.deleteShader(f);
  if(!g.getProgramParameter(this.program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(this.program));
  g.useProgram(this.program);
  this.buffer=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.buffer);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
  this.position=g.getAttribLocation(this.program,'position');
  this.texture=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.texture);
  for(const key of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,key,g.LINEAR);
  for(const key of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,key,g.CLAMP_TO_EDGE);
  g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);
  this.u=Object.fromEntries(['backgroundTex','size','sourceSize','pointer','hover','pressed','ratio','ior','opticalDepth'].map(n=>[n,g.getUniformLocation(this.program,n)]));
  this.tw=0;this.th=0;
 }
 draw(source,params){
  const g=this.gl,u=this.u;if(g.isContextLost())return false;
  g.viewport(0,0,g.drawingBufferWidth,g.drawingBufferHeight);g.useProgram(this.program);
  g.bindBuffer(g.ARRAY_BUFFER,this.buffer);g.enableVertexAttribArray(this.position);g.vertexAttribPointer(this.position,2,g.FLOAT,false,0,0);
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.texture);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);
  if(this.tw!==source.width||this.th!==source.height){g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,source);this.tw=source.width;this.th=source.height;}
  else g.texSubImage2D(g.TEXTURE_2D,0,0,0,g.RGBA,g.UNSIGNED_BYTE,source);
  g.uniform1i(u.backgroundTex,0);g.uniform2f(u.size,g.drawingBufferWidth/params.dpr,g.drawingBufferHeight/params.dpr);
  g.uniform2f(u.sourceSize,source.width/params.dpr,source.height/params.dpr);g.uniform2f(u.pointer,params.x,params.y);
  for(const name of ['hover','pressed','ior','opticalDepth'])g.uniform1f(u[name],params[name]);
  g.uniform1f(u.ratio,params.dpr);g.drawArrays(g.TRIANGLE_STRIP,0,4);return true;
 }
 dispose(){const g=this.gl;if(g.isContextLost())return;g.deleteTexture(this.texture);g.deleteBuffer(this.buffer);g.deleteProgram(this.program);}
}
