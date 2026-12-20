const $=id=>document.getElementById(id);let key='',controller=null;
const number=n=>typeof n==='number'?n.toLocaleString():'Unavailable';
function metric(label,value){const box=document.createElement('div');box.className='metric';const title=document.createElement('span'),val=document.createElement('strong');title.textContent=label;val.textContent=number(value);box.append(title,val);return box;}
function rows(id,data){const target=$(id);target.replaceChildren();for(const values of data){const tr=document.createElement('tr');for(const v of values){const td=document.createElement('td');td.textContent=String(v);tr.append(td);}target.append(tr);}if(!data.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=3;td.textContent='No activity recorded yet';tr.append(td);target.append(tr);}}
async function refresh(){
 if(!key)return;controller?.abort();const current=new AbortController();controller=current;$('status').textContent='Loading analytics…';
 try{
  const response=await fetch(new URL('../../api/owner',import.meta.url),{headers:{Authorization:'Bearer '+key},cache:'no-store',signal:current.signal});
  const data=await response.json();if(!response.ok)throw Error(data.error||'Could not load analytics');if(current.signal.aborted)return;
  const s=data.summary,g=data.github;
  $('metrics').replaceChildren(metric('Site visits',s.visits),metric('Visitor sessions',s.sessions),metric('Download button clicks',s.clicks),metric('Sessions that clicked',s.download_sessions),metric(g?.complete===false?'APK downloads (partial)':'GitHub APK downloads',g?.total),metric('Latest listed stable release APKs',g?.latest));
  rows('activity',data.activity.map(e=>[e.event_type==='visit'?'Visit':'Download click',e.session_id,new Date(e.occurred_at).toLocaleString()]));
  rows('daily',data.daily.map(e=>[e.day,e.visits,e.clicks]));
  $('login').hidden=true;$('dashboard').hidden=false;$('key').value='';$('status').textContent=g?'Updated '+new Date().toLocaleTimeString():'Website analytics loaded. GitHub counters unavailable.';
 }catch(e){if(current.signal.aborted)return;$('status').textContent=e.message;}
}
$('login').addEventListener('submit',e=>{e.preventDefault();key=$('key').value.trim();refresh();});
$('refresh').addEventListener('click',refresh);
$('lock').addEventListener('click',()=>{controller?.abort();key='';$('dashboard').hidden=true;$('metrics').replaceChildren();$('activity').replaceChildren();$('daily').replaceChildren();$('login').hidden=false;$('key').value='';$('status').textContent='Locked';});

// Reopening via F12 always discards the in-memory key and requires login.
window.addEventListener('keydown',event=>{
 if(event.key==='F12'&&!event.repeat&&!event.altKey&&!event.ctrlKey&&!event.metaKey){
  event.preventDefault();
  window.location.reload();
 }
});
