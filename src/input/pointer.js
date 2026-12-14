const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export class PointerField {
 constructor(){
  Object.assign(this,{x:0,y:0,gx:0,gy:0,vx:0,vy:0,windX:0,windY:0,alpha:0,active:false,last:0});
  this.events=new AbortController();const opts={signal:this.events.signal,passive:true};
  const move=e=>{const now=performance.now(),dt=clamp((now-this.last)/1000,.008,.08);
   if(this.active){this.vx=clamp((e.clientX-this.x)/dt,-2400,2400);this.vy=clamp((e.clientY-this.y)/dt,-2400,2400);}
   else{this.gx=e.clientX;this.gy=e.clientY;this.vx=0;this.vy=0;}
   this.x=e.clientX;this.y=e.clientY;this.last=now;this.active=true;};
  const leave=()=>{this.active=false;this.vx=this.vy=0;};
  window.addEventListener('pointermove',move,opts);window.addEventListener('pointerdown',move,opts);window.addEventListener('pointerup',e=>{if(e.pointerType==='touch')leave();},opts);
  document.documentElement.addEventListener('pointerleave',leave,opts);window.addEventListener('blur',leave,opts);window.addEventListener('pointercancel',leave,opts);
 }
 update(dt,reduced=false){
  const k=reduced?1:1-Math.exp(-dt*25);
  if(performance.now()-this.last>40){this.vx*=Math.exp(-dt*13);this.vy*=Math.exp(-dt*13);}
  this.gx+=(this.x-this.gx)*k;this.gy+=(this.y-this.gy)*k;
  this.alpha+=((this.active?1:0)-this.alpha)*k;
  this.windX+=(this.vx*.52-this.windX)*k;this.windY+=(this.vy*.47-this.windY)*k;
 }
 dispose(){this.events.abort();}
}
