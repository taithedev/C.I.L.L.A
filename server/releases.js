import {RELEASE_REPOSITORY} from '../src/release/download.js';
export async function apkCounts(){
 let total=0,latest=0,tag=null,releaseCount=0,complete=false,valid=true;
 const headers={Accept:'application/vnd.github+json','User-Agent':'Cilla-Analytics'};
 for(let page=1;page<=10;page++){
  const r=await fetch('https://api.github.com/repos/'+RELEASE_REPOSITORY+'/releases?per_page=100&page='+page,{headers,signal:AbortSignal.timeout(5000)});
  if(!r.ok)throw Error('GitHub counters unavailable');
  const releases=await r.json();if(!Array.isArray(releases))throw Error('Invalid release response');
  for(const release of releases){
   if(!release||typeof release.draft!=='boolean'){valid=false;continue;}
   if(release.draft)continue;
   if(typeof release.prerelease!=='boolean'||typeof release.tag_name!=='string'||!Array.isArray(release.assets)){valid=false;continue;}
   let count=0;
   for(const a of release.assets){
    if(!a||typeof a.name!=='string'){valid=false;continue;}
    if(!/\.apk$/i.test(a.name))continue;
    if(!Number.isSafeInteger(a.download_count)||a.download_count<0){valid=false;continue;}
    count+=a.download_count;
   }
   total+=count;releaseCount++;
   if(tag===null&&!release.prerelease){tag=release.tag_name;latest=count;}
  }
  if(!r.headers.get('link')?.includes('rel="next"')){complete=valid;break;}
 }
 return {total,latest,tag,releaseCount,complete};
}
