import {test} from 'node:test';
import assert from 'node:assert/strict';
import {selectAPK,validateAPK} from '../src/release/download.js';
const root='https://github.com/taithedev/C.I.L.L.A/releases/download/v2/';
const asset=(name,state='uploaded')=>({name,state,browser_download_url:root+name});
test('prefers uploaded universal APK',()=>{assert.equal(selectAPK({assets:[asset('arm.apk'),asset('universal.APK'),asset('test.apk','new')]}).name,'universal.APK');});
test('rejects missing APK and ignores unrelated assets',()=>{assert.equal(selectAPK({assets:[asset('source.zip'),asset('bad.apk','new')]}),null);assert.equal(selectAPK(null),null);});
test('checks download URL origin and repo',()=>{assert.equal(validateAPK(root+'game.apk'),root+'game.apk');assert.throws(()=>validateAPK('https://example.com/game.apk'));assert.throws(()=>validateAPK('https://github.com/other/repo/releases/download/v2/game.apk'));});
