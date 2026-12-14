const $=id=>document.getElementById(id);
let key='', controller=null, daily=null, refreshedAt=null;
const number=n=>Number.isFinite(n)?n.toLocaleString():'Unavailable';
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const dayMs=86400000;

export function calendarRows(records, days, now=new Date()){
 const today=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate());
 const byDate=new Map(records.map(row=>[row.day,row]));
 return Array.from({length:days},(_,i)=>{
  const date=new Date(today-i*dayMs).toISOString().slice(0,10);
  const row=byDate.get(date);
  return [date,count(row?.visits),count(row?.clicks)];
 });
}
export function dailyCsv(records, days, now){
 const rows=calendarRows(records,days,now).reverse();
 return ['Date (UTC),Visits,Download clicks',...rows.map(values=>values.join(','))].join('\r\n')+'\r\n';
}
function metric(label,value){
 const box=document.createElement('div'),title=document.createElement('span'),val=document.createElement('strong');
 box.className='metric';title.textContent=label;val.textContent=number(value);box.append(title,val);return box;
}
function rows(id,data){
 const target=$(id); target.replaceChildren();
 for(const values of data){
  const tr=document.createElement('tr');
  for(const v of values){const td=document.createElement('td');td.textContent=String(v);tr.append(td);}
  target.append(tr);
 }
 if(!data.length){
  const tr=document.createElement('tr'),td=document.createElement('td');
  td.colSpan=3;td.textContent='No activity recorded yet';tr.append(td);target.append(tr);
 }
}
function selectedDays(){const days=Number($('range').value);return [7,14,30].includes(days)?days:30;}
function renderDaily(){
 if(!daily)return;
 const days=selectedDays(), shown=calendarRows(daily,days,refreshedAt);
 const totals=shown.reduce(([v,c],[,visits,clicks])=>[v+visits,c+clicks],[0,0]);
 rows('daily',shown);
 $('daily-summary').textContent=number(totals[0])+' visits and '+number(totals[1])+' download clicks in the selected UTC range. Today is still in progress.';
 $('export').disabled=false;
}
function setBusy(busy){
 $('refresh').disabled=busy;
 $('login').querySelector('button').disabled=busy;
 $('dashboard').setAttribute('aria-busy',String(busy));
}
function lock(message){
 controller?.abort();controller=null;key='';daily=null;refreshedAt=null;
 $('dashboard').hidden=true;$('login').hidden=false;$('key').value='';
 for(const id of ['metrics','activity','daily','daily-summary'])$(id).replaceChildren();
 $('export').disabled=true;setBusy(false);$('status').textContent=message;$('key').focus();
}
async function refresh(){
 if(!key)return;
 controller?.abort();
 const current=new AbortController();controller=current;
 setBusy(true);$('status').textContent='Loading analytics…';
 let timeout=false;
 const timer=setTimeout(()=>{timeout=true;current.abort();},15000);
 try{
  const response=await fetch(new URL('../../api/owner',import.meta.url),{headers:{Authorization:'Bearer '+key},cache:'no-store',signal:current.signal});
  if(response.status===401){
   if(controller===current)lock('Invalid owner key. Enter it again.');
   return;
  }
  const data=await response.json().catch(()=>null);
  if(!response.ok||!data?.summary||!Array.isArray(data.daily)||!Array.isArray(data.activity))throw Error(data?.error||'Could not load analytics.');
  if(current.signal.aborted||controller!==current)return;
  const s=data.summary,g=data.github,wasLocked=$('dashboard').hidden;
  daily=data.daily;refreshedAt=new Date();
  $('metrics').replaceChildren(metric('All-time site visits',s.visits),metric('All-time anonymous tab sessions',s.sessions),metric('All-time download clicks',s.clicks),metric('Anonymous sessions with clicks',s.download_sessions),metric(g?.complete===false?'GitHub APK downloads (partial)':'GitHub APK downloads',g?.total),metric('Latest release APK downloads',g?.latest));
  rows('activity',data.activity.map(e=>[e.event_type==='visit'?'Visit':'Download click',e.session_id,new Date(e.occurred_at).toLocaleString()]));
  renderDaily();
  $('login').hidden=true;$('dashboard').hidden=false;$('key').value='';
  $('status').textContent='Updated '+refreshedAt.toLocaleTimeString()+(g?'.':'. GitHub counters unavailable.');
  if(wasLocked)$('range').focus();
 }catch(e){
  if(controller!==current)return;
  if($('dashboard').hidden){key='';$('key').value='';$('key').focus();}
  $('status').textContent=(timeout?'Analytics request timed out.':e?.message||'Could not load analytics.')+(daily?' Showing previously loaded data.':'');
 }finally{
  clearTimeout(timer);
  if(controller===current){controller=null;setBusy(false);}
 }
}
if(typeof document!=='undefined'){
 $('login').addEventListener('submit',e=>{e.preventDefault();key=$('key').value.trim();refresh();});
 $('refresh').addEventListener('click',refresh);
 $('lock').addEventListener('click',()=>lock('Locked'));
 $('range').addEventListener('change',renderDaily);
 $('export').addEventListener('click',()=>{
  if(!daily)return;
  const days=selectedDays();
  const url=URL.createObjectURL(new Blob([dailyCsv(daily,days,refreshedAt)],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='cilla-daily-'+days+'d.csv';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
}
