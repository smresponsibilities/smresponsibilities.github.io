import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../public/insights/index.html', import.meta.url), 'utf8');
const section = html.slice(html.indexOf('function chartEntries()'), html.indexOf("$('chart-repo').addEventListener"));
const traffic = html.match(/function renderTraffic\(\)\{[^\n]*\}/)?.[0];
assert.ok(section.includes('function chartEnd()') && traffic, 'insights functions found');
function fixture(){
  const nodes = {};
  const $ = id => nodes[id] ??= {value: id === 'chart-repo' ? 'clickless' : '', innerHTML: '', textContent: '', disabled: false};
  const daily = [ {timestamp:'2026-12-09T00:00:00Z',count:51}, {timestamp:'2026-12-22T00:00:00Z',count:13} ];
  const repo = {views:{daily:[...daily]},clones:{daily:[...daily]}};
  const state = {traffic:{generated_at:'2026-12-23T10:31:29Z',repositories:{clickless:repo}}};
  const context=vm.createContext({state,$,escapeHtml:x=>String(x??'')});
  vm.runInContext(section+'\n'+traffic,context);
  return {context,nodes,repo,state};
}
test('14-day rendered chart and exported data use the most recent captured bucket',()=>{
 const {context,nodes}=fixture();
 assert.equal(vm.runInContext('chartEnd()',context),'2026-12-22');
 assert.equal(vm.runInContext("chartDays(Object.entries(state.traffic.repositories),'views').reduce((a,x)=>a+x[1],0)",context),64);
 vm.runInContext('renderCharts()',context);
 assert.match(nodes['chart-views'].innerHTML,/64 recorded events/);
 assert.match(nodes['chart-views'].innerHTML,/2026-12-09: 51/);
 assert.match(nodes['traffic-status'].textContent,/2026-12-22 UTC/);
});
test('future, malformed and impossible dates do not move the axis',()=>{
 const {context,repo}=fixture();
 repo.views.daily.push({timestamp:'2026-12-24T00:00:00Z',count:999},{timestamp:'2026-02-30T00:00:00Z',count:999},{timestamp:'not-a-date',count:999});
 assert.equal(vm.runInContext('chartEnd()',context),'2026-12-22');
 assert.equal(vm.runInContext("chartDays(Object.entries(state.traffic.repositories),'views').reduce((a,x)=>a+x[1],0)",context),64);
});
test('no daily data is honest and never invents zeroes',()=>{
 const {context,state}=fixture();
 state.traffic.repositories={};
 assert.equal(vm.runInContext('chartEnd()',context),'');
 assert.equal(vm.runInContext("chartDays(Object.entries(state.traffic.repositories),'views').length",context),0);
});
