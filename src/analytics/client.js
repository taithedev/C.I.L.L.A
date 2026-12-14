let session;
function optedOut(){return navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';}
function sessionId(){
 if(session)return session;
 try{session=sessionStorage.getItem('cilla-session');if(!session){session=crypto.randomUUID();sessionStorage.setItem('cilla-session',session);}}
 catch{session=crypto.randomUUID();}
 return session;
}
export function recordEvent(type){
 if(optedOut()||!crypto?.randomUUID)return;
 try{
  const data=JSON.stringify({type,eventId:crypto.randomUUID(),sessionId:sessionId()});
  const endpoint=new URL('../../api/event',import.meta.url);
  // Relative to the site root, including deployments under a subpath.
  fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:data,keepalive:true,credentials:'same-origin'}).catch(()=>{});
 }catch{/* Analytics must never prevent downloads. */}
}
