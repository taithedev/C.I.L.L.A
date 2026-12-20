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
const pointer=new PointerField(),snow=new SnowField(canvas),glass=new LiquidGlassEngine(canvas);
for(const node of document.querySelectorAll('[data-liquid-glass]'))glass.attach(node,{ior:1.46,opticalDepth:58});
let raf=0,last=0;
function render(dt){pointer.update(dt,motion.matches);snow.render(motion.matches?0:dt,pointer);glass.render(dt,motion.matches);}
function tick(now){const ms=last?now-last:0;last=now;snow.adapt(ms);render(Math.min(ms/1000,.05));raf=requestAnimationFrame(tick);}
function sync(){cancelAnimationFrame(raf);last=0;render(0);if(!motion.matches&&!document.hidden)raf=requestAnimationFrame(tick);}
window.addEventListener('resize',()=>{snow.resize();render(0);});
window.addEventListener('pointermove',()=>{if(motion.matches)render(0);});
document.documentElement.addEventListener('pointerleave',()=>{if(motion.matches)render(0);});
document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);sync();

// F12 opens the owner key gate; authentication remains server-side.
window.addEventListener('keydown',event=>{
 if(event.key==='F12'&&!event.repeat&&!event.altKey&&!event.ctrlKey&&!event.metaKey){
  event.preventDefault();
  window.location.assign(new URL('./owner.html',window.location.href));
 }
});
