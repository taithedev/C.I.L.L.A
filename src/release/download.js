export const RELEASE_REPOSITORY='taithedev/C.I.L.L.A';
export function selectAPK(release,repo=RELEASE_REPOSITORY){
 const assets=(Array.isArray(release?.assets)?release.assets:[]).filter(a=>a?.state==='uploaded'&&typeof a.name==='string'&&/\.apk$/i.test(a.name)&&typeof a.browser_download_url==='string');
 const valid=assets.filter(a=>{try{validateAPK(a.browser_download_url,repo);return true;}catch{return false;}});
 return valid.find(a=>/universal/i.test(a.name))||valid[0]||null;
}
export function validateAPK(url,repo=RELEASE_REPOSITORY){
 const target=new URL(url);if(target.origin!=='https://github.com'||target.username||target.password||target.search||target.hash||!/\.apk$/i.test(target.pathname)||!target.pathname.toLowerCase().startsWith('/'+repo.toLowerCase()+'/releases/download/'))throw Error('Unexpected download address.');
 return target.href;
}
export async function findDownload(repo,signal,request=fetch){
 const api='https://api.github.com/repos/'+repo+'/releases';
 async function load(path){
  const response=await request(api+path,{headers:{Accept:'application/vnd.github+json'},cache:'no-store',signal});
  if(response.status===404&&path==='/latest')return null;
  if(response.status===403||response.status===429)throw Error('GitHub’s download lookup is temporarily limited.');
  if(!response.ok)throw Error('Could not load releases.');
  return response.json();
 }
 function pick(release){
  if(!release||release.draft||release.prerelease)return null;
  return selectAPK(release,repo);
 }
 const latest=await load('/latest');
 const apk=pick(latest);if(apk)return {apk,fallback:false};
 const recent=await load('?per_page=20');
 if(!Array.isArray(recent))throw Error('GitHub returned an invalid release list.');
 for(const release of recent){const previous=pick(release);if(previous)return {apk:previous,fallback:true};}
 throw Error('No APK was found in the 20 most recent public releases.');
}
export function attachDownload(link,status){
 const repo=RELEASE_REPOSITORY;
 let busy=false;
 link.addEventListener('click',async event=>{
  if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
  event.preventDefault();
  if(busy)return;
  busy=true;
  link.setAttribute('aria-disabled','true');
  status.textContent='Finding the latest APK…';
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),12000);
  try{
   const {apk,fallback}=await findDownload(repo,controller.signal);
   const url=validateAPK(apk.browser_download_url,repo);
   const size=Number.isFinite(apk.size)&&apk.size>0?' ('+(apk.size>=2**30?(apk.size/2**30).toFixed(2)+' GiB':Math.ceil(apk.size/2**20)+' MiB')+')':'';
   status.textContent=(fallback?'Starting the newest available stable APK: ':'Starting ')+apk.name+size+'…';
   window.location.assign(url);
  }catch(e){
   status.textContent=e?.name==='AbortError'?'The release lookup timed out.':e instanceof TypeError?'Could not reach GitHub.':e?.message||'Could not start the download.';
   const a=document.createElement('a');a.href=link.href;a.textContent='Open GitHub releases';status.append(' ',a);
  }finally{
   clearTimeout(timer);
   busy=false;
   link.removeAttribute('aria-disabled');
  }
 });
}
