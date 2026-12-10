import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initial,reduce,sections} from '../public/generation-device/content.js';
import {profileEntry,genericActions} from '../public/generation-device/profile-entry.js';
const manifest=JSON.parse(await readFile(new URL('../public/generation-device/assets/exported/manifest.json',import.meta.url)));
test('all 47 authored controls resolve with valid reducer state',()=>{
  assert.equal(manifest.devices.length,10);
  let count=0;
  for(const device of manifest.devices)for(const c of device.controls){
    const entry=profileEntry(new URLSearchParams({dexControl:c.id}),device,initial,reduce);
    assert.equal(entry.action,c.action);assert.equal(entry.label,c.label);
    assert.ok(sections[entry.state.section].items[entry.state.item]);
    assert.ok(['menu','list','detail'].includes(entry.state.mode));
    count++;
  }
  assert.equal(count,47);
});
test('generic reader actions and rejection of unknown controls',()=>{
  const device=manifest.devices[0];
  for(const action of genericActions)assert.equal(profileEntry(new URLSearchParams({dexAction:action}),device,initial,reduce).action,action);
  for(const q of ['dexControl=bogus','dexAction=section-99','dexAction=constructor','dexControl=bogus&dexAction=power','open=0&dexAction=power']){
    const result=profileEntry(new URLSearchParams(q),device,initial,reduce);
    assert.equal(result.action,null);assert.deepEqual(result.state,initial());
  }
  assert.equal(profileEntry(new URLSearchParams({dexAction:'power'}),device,initial,reduce).state.power,false);
  assert.equal(profileEntry(new URLSearchParams({dexAction:'page'}),device,initial,reduce).state.page,1);
});
