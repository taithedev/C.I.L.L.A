import {PointerField} from './input/pointer.js';
import {SnowField} from './snow/field.js';
import {LiquidGlassEngine} from './glass/engine.js';
import {recordEvent} from './analytics/client.js';
import {attachDownload} from './release/download.js';
const canvas=document.querySelector('#snow'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const downloadButton=document.querySelector('#download');
recordEvent('visit');
downloadButton.addEventListener('click',()=>recordEvent('download_click'));
attachDownload(downloadButton,document.querySelector('#status'));

function startScene(){
 const snow=new SnowField(canvas),pointer=new PointerField(),glass=new LiquidGlassEngine(canvas);
 const forced=matchMedia('(forced-colors: active)');
 let raf=null,last=null,needsResize=false;
 const visible=()=>!document.hidden&&!forced.matches;
 const draw=(dt)=>{
  pointer.update(dt,motion.matches);
  snow.render(motion.matches?0:dt,pointer);
  glass.render(dt,motion.matches);
 };
 const queue=()=>{
  if(raf===null&&visible())raf=requestAnimationFrame(frame);
 };
 function frame(now){
  raf=null;
  if(!visible())return;
  if(needsResize){needsResize=false;snow.resize();}
  const ms=last===null?0:now-last;
  last=motion.matches?null:now;
  if(!motion.matches)snow.adapt(ms);
  draw(Math.min(ms/1000,.05));
  if(!motion.matches)queue();
 }
 function reset(){
  if(raf!==null)cancelAnimationFrame(raf);
  raf=null;last=null;
  queue();
 }
 function resize(){needsResize=true;queue();}
 const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(queue);
 for(const node of document.querySelectorAll('[data-liquid-glass]')){
  glass.attach(node,{ior:1.46,opticalDepth:58,invalidate:queue});
  observer?.observe(node);
 }
 window.addEventListener('resize',resize);
 window.visualViewport?.addEventListener('resize',resize);
 for(const event of ['pointermove','pointerdown','pointerup','pointercancel','scroll','blur']){
  window.addEventListener(event,queue,{passive:true});
 }
 document.documentElement.addEventListener('pointerleave',queue);
 document.addEventListener('visibilitychange',reset);
 motion.addEventListener('change',reset);
 forced.addEventListener('change',()=>{needsResize=true;reset();});
 reset();
}
try{startScene();}catch(error){console.warn('Cilla visual fallback:',error.message);}
