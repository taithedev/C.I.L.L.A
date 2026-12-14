import {GlassGPU} from './gpu.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export class GlassSurface {
 constructor(element,scene,options={}){
  this.element=element;this.scene=scene;this.options={ior:1.46,opticalDepth:58,padding:96,maxDpr:2,...options};
  this.options.ior=clamp(this.options.ior,1.01,2.1);this.options.opticalDepth=clamp(this.options.opticalDepth,0,100);
  this.canvas=document.createElement('canvas');this.canvas.className='glass-render';this.canvas.setAttribute('aria-hidden','true');element.prepend(this.canvas);
  this.crop=document.createElement('canvas');this.ctx=this.crop.getContext('2d',{alpha:false});
  this.events=new AbortController();this.hover=0;this.press=0;this.ht=0;this.pt=0;this.x=0;this.y=0;this.scale=1;this.velocity=0;
  const on=(target,type,fn)=>target.addEventListener(type,fn,{signal:this.events.signal});
  const pointer=e=>{const r=element.getBoundingClientRect();this.x=e.clientX-r.left-r.width/2;this.y=r.height/2-(e.clientY-r.top);this.ht=1;};
  on(element,'pointerenter',pointer);on(element,'pointermove',pointer);
  on(element,'pointerleave',()=>{this.ht=0;this.pt=0;});
  on(element,'pointerdown',()=>{this.pt=1;});
  on(window,'pointerup',()=>{this.pt=0;});on(window,'pointercancel',()=>{this.pt=0;});on(window,'blur',()=>{this.pt=0;this.ht=0;});
  on(this.canvas,'webglcontextlost',e=>{e.preventDefault();this.gpu=null;element.classList.remove('glass-ready');});
  on(this.canvas,'webglcontextrestored',()=>{this.initialize();this.options.invalidate?.();});
  this.initialize();
 }
 initialize(){try{this.gpu=new GlassGPU(this.canvas);}catch(e){this.gpu=null;this.element.classList.remove('glass-ready');console.warn('Glass fallback:',e.message);}}
 render(dt,reduced=false){
  const k=reduced?1:1-Math.exp(-dt*18);this.hover+=(this.ht-this.hover)*k;this.press+=(this.pt-this.press)*k;
  const target=1+this.hover*.045-this.press*.075;
  if(reduced){this.scale=1;this.velocity=0;}
  else {const step=Math.min(dt,.025);this.velocity+=(target-this.scale)*300*step;this.velocity*=Math.exp(-20*step);this.scale+=this.velocity*step;}
  this.element.style.setProperty('--glass-scale',this.scale.toFixed(4));
  if(!this.gpu||!this.ctx)return;
  const r=this.element.getBoundingClientRect(),sr=this.scene.getBoundingClientRect();
  if(!r.width||!r.height||!sr.width||!sr.height)return;
  const dpr=Math.min(devicePixelRatio||1,this.options.maxDpr),pad=Math.max(this.options.padding,this.options.opticalDepth+24);
  // Use untransformed layout resolution; CSS handles the spring transform.
  const W=Math.max(1,Math.round(this.element.offsetWidth*dpr)),H=Math.max(1,Math.round(this.element.offsetHeight*dpr));
  const cw=W+Math.round(pad*2*dpr),ch=H+Math.round(pad*2*dpr);
  if(this.canvas.width!==W||this.canvas.height!==H){this.canvas.width=W;this.canvas.height=H;}
  if(this.crop.width!==cw||this.crop.height!==ch){this.crop.width=cw;this.crop.height=ch;}
  const sx=this.scene.width/sr.width,sy=this.scene.height/sr.height;
  const ew=r.width*cw/W,eh=r.height*ch/H;
  this.ctx.fillStyle='#000';this.ctx.fillRect(0,0,cw,ch);
  this.ctx.drawImage(this.scene,(r.left+r.width/2-ew/2-sr.left)*sx,(r.top+r.height/2-eh/2-sr.top)*sy,ew*sx,eh*sy,0,0,cw,ch);
  try{if(this.gpu.draw(this.crop,{dpr,x:this.x/this.scale,y:this.y/this.scale,hover:this.hover,pressed:this.press,ior:this.options.ior,opticalDepth:this.options.opticalDepth}))this.element.classList.add('glass-ready');}
  catch(e){this.element.classList.remove('glass-ready');this.gpu.dispose();this.gpu=null;console.warn('Glass fallback:',e.message);}
 }
 dispose(){this.events.abort();this.gpu?.dispose();this.canvas.remove();this.element.classList.remove('glass-ready');this.element.style.removeProperty('--glass-scale');}
}
