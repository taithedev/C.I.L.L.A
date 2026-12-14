export function buildAtlas(steps=24){
 const base=Array.from({length:4},(_,kind)=>{
  const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d');
  g.translate(24,24);g.strokeStyle=g.fillStyle='#fff';g.lineCap='round';g.lineWidth=kind===3?2.2:1.6;
  if(!kind){g.beginPath();g.arc(0,0,9,0,Math.PI*2);g.fill();}
  else{g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;g.moveTo(0,0);g.lineTo(Math.cos(a)*20,Math.sin(a)*20);
   for(const b of (kind===1?[13]:[8,14]))for(const side of [-1,1]){const x=Math.cos(a)*b,y=Math.sin(a)*b;g.moveTo(x,y);g.lineTo(x+Math.cos(a+side*2.25)*7,y+Math.sin(a+side*2.25)*7);}}g.stroke();}
  return c;
 });
 return base.map(s=>Array.from({length:steps},(_,i)=>{const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d');g.translate(24,24);g.rotate(i*Math.PI*2/steps);g.drawImage(s,-24,-24);return c;}));
}
