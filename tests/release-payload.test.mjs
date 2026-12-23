import test from 'node:test';
import assert from 'node:assert/strict';
import { comparePayloads } from '../src/utils/release-payload.mjs';

const x = 'a'.repeat(64), y = 'b'.repeat(64);
const checks = records => records.map(([path,digest]) => digest+'  '+path).join('\n');
test('payload agreement cannot hide a missing file in both archives', () => {
  const both = checks([['package.json',x],['src/main.mjs',y]]);
  const audit = comparePayloads('src/main.mjs\npackage.json\npackage-lock.json',both,both);
  assert.equal(audit.agrees,true);
  assert.equal(audit.sharedMatches,2);
  assert.equal(audit.completeA,false);
  assert.equal(audit.completeB,false);
  assert.deepEqual(audit.missingA,['package-lock.json']);
  assert.deepEqual(audit.missingB,['package-lock.json']);
});
test('reports only-A, only-B, changed, missing and unexpected independently', () => {
  const a = checks([['src/main.mjs',x],['a',x],['package.json',y]]);
  const b = checks([['src/main.mjs',y],['b',y],['package.json',y]]);
  const audit = comparePayloads('src/main.mjs\npackage.json\na',a,b);
  assert.equal(audit.agrees,false);
  assert.equal(audit.completeA,true);
  assert.equal(audit.completeB,false);
  assert.deepEqual(audit.onlyA,['a']);
  assert.deepEqual(audit.onlyB,['b']);
  assert.deepEqual(audit.changed,['src/main.mjs']);
  assert.deepEqual(audit.missingB,['a']);
  assert.deepEqual(audit.extraB,['b']);
  assert.equal(audit.sharedMatches,1);
});
test('root prefix, record order, checksum case, CRLF and mode marker do not affect agreement', () => {
  const a = checks([['./two words',x],['z',y]]);
  const b = y.toUpperCase()+' *./z\r\n'+x.toUpperCase()+'  two words\r\n';
  const audit = comparePayloads('./z\r\ntwo words',a,b);
  assert.equal(audit.agrees,true);
  assert.equal(audit.completeA,true);
  assert.equal(audit.completeB,true);
});
test('rejects malformed, duplicate, unsafe and excessive input before deciding', () => {
  const valid = checks([['a',x]]);
  for (const path of ['/absolute','../escape','x/../a','x\\\\a','C:/absolute','//server/file','foo//bar','name\tcontrol','last-space ','x/.','x'.repeat(181)])
    assert.throws(() => comparePayloads('a',checks([[path,x]]),valid), /Manifest A, line 1/);
  assert.throws(() => comparePayloads('a\n./a',valid,valid), /Required files, line 2: duplicate path/);
  assert.throws(() => comparePayloads('a',valid,valid+'\n'+x+' *./a'), /Manifest B, line 2: duplicate path/);
  assert.throws(() => comparePayloads('a','abc  a',valid), /sha256sum line/);
  assert.throws(() => comparePayloads('a',valid,'\n'), /between 1 and 250/);
  assert.throws(() => comparePayloads('x'.repeat(65_537),valid,valid), /65,536/);
  assert.throws(() => comparePayloads('a',valid,Array(251).fill(valid).join('\n')), /between 1 and 250/);
});
test('the exact 250-row cap allows valid manifests in independent order', () => {
  const paths = Array.from({length:250},(_,i)=>'f'+i);
  const audit = comparePayloads(paths.join('\n'), checks(paths.map(p=>[p,x])),checks([...paths].reverse().map(p=>[p,x])));
  assert.equal(audit.agrees,true);
  assert.equal(audit.completeA,true);
  assert.equal(audit.sharedMatches,250);
});
