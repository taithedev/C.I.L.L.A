import {test} from 'node:test';
import assert from 'node:assert/strict';
import {selectAPK,validateAPK,findDownload} from '../src/release/download.js';
const root='https://github.com/taithedev/C.I.L.L.A/releases/download/v2/';
const asset=(name,state='uploaded')=>({name,state,browser_download_url:root+name});
test('prefers uploaded universal APK',()=>{assert.equal(selectAPK({assets:[asset('arm.apk'),asset('universal.APK'),asset('test.apk','new')]}).name,'universal.APK');});
test('rejects missing APK and ignores unrelated assets',()=>{assert.equal(selectAPK({assets:[asset('source.zip'),asset('bad.apk','new')]}),null);assert.equal(selectAPK(null),null);});
test('checks download URL origin and repo',()=>{assert.equal(validateAPK(root+'game.apk'),root+'game.apk');assert.throws(()=>validateAPK('https://example.com/game.apk'));assert.throws(()=>validateAPK('https://github.com/other/repo/releases/download/v2/game.apk'));});

const get=(latest,recent,calls)=>async url=>{calls.push(url);return {ok:true,status:200,json:async()=>url.endsWith('/latest')?latest:recent};};
test('uses latest APK without asking for older releases',async()=>{const calls=[];const result=await findDownload('taithedev/C.I.L.L.A',null,get({assets:[asset('main.apk')]},[],calls));assert.equal(result.apk.name,'main.apk');assert.equal(result.fallback,false);assert.equal(calls.length,1);});
test('falls back to the first stable release with an APK',async()=>{const calls=[];const result=await findDownload('taithedev/C.I.L.L.A',null,get({assets:[]},[{prerelease:true,assets:[asset('beta.apk')]},{draft:true,assets:[asset('draft.apk')]},{assets:[asset('older.apk')]}],calls));assert.equal(result.apk.name,'older.apk');assert.equal(result.fallback,true);assert.match(calls[1],/per_page=20$/);});
test('reports an unavailable APK and refuses non-APK or credential URLs',async()=>{await assert.rejects(findDownload('taithedev/C.I.L.L.A',null,get({assets:[]},[],[])),/No APK/);assert.throws(()=>validateAPK(root+'source.zip'));assert.throws(()=>validateAPK(root.replace('https://','https://user@')+'main.apk'));});

const invalidUniversal={...asset('universal.apk'),browser_download_url:'https://example.com/universal.apk'};
test('ignores null entries and invalid preferred URLs but keeps same-release APKs',async()=>{
 const calls=[];
 const r=await findDownload('taithedev/C.I.L.L.A',null,get({assets:[null,invalidUniversal,asset('arm.apk')]},[],calls));
 assert.equal(r.apk.name,'arm.apk');assert.equal(r.fallback,false);assert.equal(calls.length,1);
});
test('skips releases with no valid URL and falls back to a valid stable APK',async()=>{
 const r=await findDownload('taithedev/C.I.L.L.A',null,get({assets:[invalidUniversal]},[{assets:[invalidUniversal]},{assets:[asset('older.apk')]}],[]));
 assert.equal(r.apk.name,'older.apk');assert.equal(r.fallback,true);
});
