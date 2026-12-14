import {buildAtlas} from './atlas.js';
export const DEFAULT_SNOW=Object.freeze({maxParticles:6500,minParticles:900,areaPerParticle:390,minSpeed:230,maxSpeed:760,maxDpr:2,maxPixels:5200000,minSpeedScale:.65,maxSpeedScale:1.85});
export function randomSnowSpeed(min=.65,max=1.85,rng=Math.random){
 if(!Number.isFinite(min)||!Number.isFinite(max)||min<=0||max<min)throw new RangeError('Invalid snowfall speed range');
 return min+(max-min)*Math.min(1,Math.max(0,rng()));
}
export class SnowField {
 constructor(canvas,options={}){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw Error('Canvas2D unavailable');this.options={...DEFAULT_SNOW,...options};this.speedScale=randomSnowSpeed(this.options.minSpeedScale,this.options.maxSpeedScale);this.steps=24;this.atlas=buildAtlas(this.steps);this.flakes=[];this.quality=1;this.frameAverage=16.7;this.slowFrames=0;this.fastFrames=0;
  this.resize();
 }
 resize(){
  const r=this.canvas.getBoundingClientRect(),oldW=this.w,oldH=this.h;
  this.w=Math.max(1,r.width);this.h=Math.max(1,r.height);
  this.dpr=Math.min(globalThis.devicePixelRatio||1,this.options.maxDpr,Math.sqrt(this.options.maxPixels/(this.w*this.h)));
  const width=Math.max(1,Math.floor(this.w*this.dpr)),height=Math.max(1,Math.floor(this.h*this.dpr));
  if(this.canvas.width!==width)this.canvas.width=width;
  if(this.canvas.height!==height)this.canvas.height=height;
  if(oldW&&oldH&&(oldW!==this.w||oldH!==this.h)){
   for(const f of this.flakes){f.x*=this.w/oldW;f.y*=this.h/oldH;}
  }
  this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);this.syncCount();
 }
 syncCount(){
  const o=this.options;const desired=Math.round(Math.max(o.minParticles,Math.min(o.maxParticles,this.w*this.h/o.areaPerParticle))*this.quality);
  while(this.flakes.length<desired){const z=Math.random();this.flakes.push({x:Math.random()*this.w,y:Math.random()*this.h,z,r:1.3+z*z*5.6,speed:(o.minSpeed+z*(o.maxSpeed-o.minSpeed))*this.speedScale,alpha:.12+z*.69,phase:Math.random()*6.283,spin:(Math.random()-.5)*3.8,angle:Math.random()*6.283,kind:z<.24?0:1+Math.floor(Math.random()*3),vx:0,vy:0});}
  if(this.flakes.length>desired)this.flakes.length=desired;
 }
 adapt(ms){
  if(ms<=0||ms>250)return;
  this.frameAverage=this.frameAverage*.96+ms*.04;
  if(this.frameAverage>23){this.slowFrames++;this.fastFrames=0;}else if(this.frameAverage<17.5){this.fastFrames++;this.slowFrames=0;}else{this.slowFrames=0;this.fastFrames=0;}
  if(this.slowFrames>45){this.quality=Math.max(.35,this.quality*.82);this.slowFrames=0;this.syncCount();}
  if(this.fastFrames>240){this.quality=Math.min(1,this.quality+.08);this.fastFrames=0;this.syncCount();}
 }
 render(dt,pointer){
  const g=this.ctx,w=this.w,h=this.h,k=1-Math.exp(-dt*19);
  g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,w,h);
  if(pointer.alpha>.003){const x=pointer.gx,y=pointer.gy,R=320,glow=g.createRadialGradient(x,y,0,x,y,R);
   glow.addColorStop(0,'rgba(255,255,255,'+(.35*pointer.alpha)+')');glow.addColorStop(.22,'rgba(255,255,255,'+(.15*pointer.alpha)+')');glow.addColorStop(.62,'rgba(255,255,255,'+(.025*pointer.alpha)+')');glow.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=glow;g.fillRect(x-R,y-R,R*2,R*2);}
  for(const f of this.flakes){
   const dx=pointer.x-f.x,dy=pointer.y-f.y,d2=dx*dx+dy*dy;
   const near=pointer.active&&d2<202500?Math.pow(1-Math.sqrt(d2)/450,2):0,depth=.4+f.z*.85;
   f.vx+=(pointer.windX*depth*(.65+near*3.2)-f.vx)*k;f.vy+=(pointer.windY*depth*(.65+near*3.2)-f.vy)*k;
   f.phase+=dt*1.2;f.x+=(f.vx+Math.sin(f.phase)*55)*dt;f.y+=(f.speed+f.vy)*dt;f.angle=(f.angle+f.spin*dt)%6.283185307;
   if(f.y>h+16){f.y=-16;f.x=Math.random()*w;}else if(f.y<-16){f.y=h+16;f.x=Math.random()*w;}
   if(f.x<-16)f.x=w+16;else if(f.x>w+16)f.x=-16;
   const a=f.kind?((Math.round(f.angle*this.steps/6.283185307)%this.steps)+this.steps)%this.steps:0;
   g.globalAlpha=Math.min(1,f.alpha+near*.25);g.drawImage(this.atlas[f.kind][a],f.x-f.r,f.y-f.r,f.r*2,f.r*2);
  }
  g.globalAlpha=1;
 }
}
