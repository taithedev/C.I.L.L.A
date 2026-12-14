export const RELEASE_REPOSITORY='taithedev/C.I.L.L.A';
export function selectAPK(release){
 const assets=(Array.isArray(release?.assets)?release.assets:[]).filter(a=>a.state==='uploaded'&&typeof a.name==='string'&&/\.apk$/i.test(a.name)&&typeof a.browser_download_url==='string');
 return assets.find(a=>/universal/i.test(a.name))||assets[0]||null;
}
export function validateAPK(url,repo=RELEASE_REPOSITORY){
 const target=new URL(url);if(target.origin!=='https://github.com'||!target.pathname.toLowerCase().startsWith('/'+repo.toLowerCase()+'/releases/download/'))throw Error('Unexpected download address.');
 return target.href;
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
   const response=await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{headers:{Accept:'application/vnd.github+json'},cache:'no-store',signal:controller.signal});
   if(response.status===404)throw Error('No public release is available yet.');
   if(response.status===403||response.status===429)throw Error('GitHub’s download lookup is temporarily limited.');
   if(!response.ok)throw Error('Could not load the latest release.');
   const release=await response.json();
   const apk=selectAPK(release);
   if(!apk)throw Error('The latest release has no APK attached.');
   const url=validateAPK(apk.browser_download_url,repo);
   const size=Number.isFinite(apk.size)&&apk.size>0?' ('+(apk.size>=2**30?(apk.size/2**30).toFixed(2)+' GiB':Math.ceil(apk.size/2**20)+' MiB')+')':'';
   status.textContent='Starting '+apk.name+size+'…';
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
