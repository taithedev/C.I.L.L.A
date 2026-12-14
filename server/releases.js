import {RELEASE_REPOSITORY} from '../src/release/download.js';
export async function apkCounts(){
 let total=0,latest=0,tag=null,releaseCount=0,complete=false;
 const headers={Accept:'application/vnd.github+json','User-Agent':'Cilla-Analytics'};
 for(let page=1;page<=10;page++){
  const r=await fetch('https://api.github.com/repos/'+RELEASE_REPOSITORY+'/releases?per_page=100&page='+page,{headers,signal:AbortSignal.timeout(5000)});
  if(!r.ok)throw Error('GitHub counters unavailable');
  const releases=await r.json();if(!Array.isArray(releases))throw Error('Invalid release response');
  for(const release of releases){
   if(release.draft)continue;
   const count=(release.assets||[]).filter(a=>/\.apk$/i.test(a.name)).reduce((sum,a)=>sum+(Number(a.download_count)||0),0);
   total+=count;releaseCount++;
   if(tag===null&&!release.prerelease){tag=release.tag_name;latest=count;}
  }
  if(!r.headers.get('link')?.includes('rel="next"')){complete=true;break;}
 }
 return {total,latest,tag,releaseCount,complete};
}
