export const RELEASE_REPOSITORY='taithedev/C.I.L.L.A';
export function selectAPK(release){
 const assets=(Array.isArray(release?.assets)?release.assets:[]).filter(a=>a.state==='uploaded'&&typeof a.name==='string'&&/\.apk$/i.test(a.name)&&typeof a.browser_download_url==='string');
 return assets.find(a=>/universal/i.test(a.name))||assets[0]||null;
}
export function validateAPK(url,repo=RELEASE_REPOSITORY){
 const target=new URL(url);if(target.origin!=='https://github.com'||!target.pathname.toLowerCase().startsWith('/'+repo.toLowerCase()+'/releases/download/'))throw Error('Unexpected download address.');
 return target.href;
}
export function attachDownload(button,status){
 const repo=RELEASE_REPOSITORY,label=button.textContent;
 button.addEventListener('click',async()=>{
  button.disabled=true;button.textContent='Finding latest APK…';status.textContent='';
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{
   const response=await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{headers:{Accept:'application/vnd.github+json'},cache:'no-store',signal:controller.signal});
   if(response.status===404)throw Error('No public release has been published yet.');
   if(response.status===403||response.status===429)throw Error('GitHub rate limit reached. Try again later.');
   if(!response.ok)throw Error('Could not load the latest release.');
   const apk=selectAPK(await response.json());if(!apk)throw Error('The latest release has no APK attached.');
   status.textContent='Starting download…';window.location.assign(validateAPK(apk.browser_download_url,repo));
  }catch(e){status.textContent=e.name==='AbortError'?'Request timed out. Try again.':e.message;
   const a=document.createElement('a');a.href='https://github.com/'+repo+'/releases/latest';a.textContent=' View releases.';status.appendChild(a);
  }finally{clearTimeout(timer);button.disabled=false;button.textContent=label;}
 });
}
