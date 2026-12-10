import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initial,reduce,sections} from '../public/generation-device/content.js';
import {profileEntry,genericActions,selectionLink} from '../public/generation-device/profile-entry.js';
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

test('direct selection round trips all built-in entries and both pages on ten devices',()=>{
  for(const device of manifest.devices)for(const [section,s] of sections.entries()){
    for(const [item] of s.items.entries())for(const page of [0,1]){
      const state={...initial(),section,item,mode:'detail',page};
      const url=new URL(selectionLink(device,state,sections,true),'https://example.test');
      assert.equal(url.searchParams.get('pokedexgen'),device.id);
      assert.equal(url.searchParams.has('dexRemake'),device.generation==='IV-r');
      assert.deepEqual(profileEntry(url.searchParams,device,initial,reduce,sections).state,state);
    }
    const state={...initial(),section,mode:'list'};
    const url=new URL(selectionLink(device,state,sections),'https://example.test');
    assert.deepEqual(profileEntry(url.searchParams,device,initial,reduce,sections).state,state);
  }
});
test('invalid selection, locked device and action precedence',()=>{
  const d=manifest.devices[0];
  for(const q of ['dexSection=constructor','dexSection=MOVES&dexItem=missing','dexSection=MOVES&dexPage=1','dexSection=MOVES&dexItem=CHAINCODE&dexPage=2','open=0&dexSection=MOVES','dexSection=MOVES&dexAction=bogus']){
    assert.deepEqual(profileEntry(new URLSearchParams(q),d,initial,reduce,sections).state,initial());
  }
  assert.equal(profileEntry(new URLSearchParams('dexSection=MOVES&dexAction=power'),d,initial,reduce,sections).state.power,false);
});
