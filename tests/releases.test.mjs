import test from 'node:test';
import assert from 'node:assert/strict';
import {apkCounts} from '../server/releases.js';
test('analytics counts valid assets despite malformed entries and marks partial total',async()=>{
 const originalFetch=globalThis.fetch;
 try{
  globalThis.fetch=async()=>({ok:true,headers:new Headers(),json:async()=>[
   null,{draft:false,prerelease:false,tag_name:'v2',assets:[null,{name:'good.apk',download_count:4},{name:'readme.txt',download_count:900},{name:'bad.apk',download_count:-3}]},
   {draft:false,prerelease:true,tag_name:'beta',assets:[{name:'beta.apk',download_count:2}]},
   {draft:true,assets:[{name:'draft.apk',download_count:200}]}
  ]});
  const data=await apkCounts();assert.deepEqual(data,{total:6,latest:4,tag:'v2',releaseCount:2,complete:false});
 }finally{globalThis.fetch=originalFetch;}
});
test('valid stable and prerelease metadata retains complete aggregate',async()=>{
 const originalFetch=globalThis.fetch;
 try{
  globalThis.fetch=async()=>({ok:true,headers:new Headers(),json:async()=>[
   {draft:false,prerelease:false,tag_name:'v1',assets:[{name:'game.apk',download_count:7}]},
   {draft:false,prerelease:true,tag_name:'v0',assets:[{name:'old.APK',download_count:3}]}
  ]});
  assert.deepEqual(await apkCounts(),{total:10,latest:7,tag:'v1',releaseCount:2,complete:true});
 }finally{globalThis.fetch=originalFetch;}
});
