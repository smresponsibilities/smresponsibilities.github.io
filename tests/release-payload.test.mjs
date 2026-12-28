import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { comparePayloads, displayPayloadPath } from '../src/utils/release-payload.mjs';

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
  for (const path of ['/absolute','../escape','x/../a','x\\\\a','C:/absolute','//server/file','foo//bar','name\tcontrol','x/.','x'.repeat(181)])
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

test('keeps edge spaces and Unicode exact instead of dropping a required file', () => {
  const paths = ['normal', ' leading', 'trailing ', ' ', '雪.txt', 'span\u2028separator.txt', 'caf\u00e9', 'cafe\u0301'];
  const records = checks(paths.map(path => ['./'+path,x]));
  const exact = comparePayloads(paths.join('\n'), records, records);
  assert.equal(exact.completeA,true);
  assert.equal(exact.sharedMatches,paths.length);
  const onlyNormal = checks([['normal',x]]);
  assert.deepEqual(comparePayloads('normal\n ',onlyNormal,onlyNormal).missingA,[' ']);
  assert.deepEqual(comparePayloads('normal\n./ ','\n'+onlyNormal,onlyNormal).missingB,[' ']);
  assert.equal(displayPayloadPath(' trailing '), '" trailing "');
  assert.equal(displayPayloadPath('a\u2028b'), '"a\\u2028b"');
  assert.equal(displayPayloadPath('a\u202eb'), '"a\\u202eb"');
});

test('rejects conflicting records and impossible file/descendant combinations', () => {
  const a=checks([['p',x]]);
  const conflicts=checks([['p/y',x],['p',y]]);
  assert.throws(() => comparePayloads('p/p\np',a,a), /Required files: a file is also listed/);
  assert.throws(() => comparePayloads('p',conflicts,a), /Manifest A: a file is also listed/);
  assert.throws(() => comparePayloads('p',a,checks([['p/y',x],['./p',y],['p',x]])), /Manifest B, line 3: duplicate path/);
  assert.throws(() => comparePayloads('p',a,'SHA256 (p) = '+x), /unescaped text or binary format/);
  assert.throws(() => comparePayloads('p',a,'\\'+x+'  name\\nfile'), /unescaped text or binary format/);
});

const gnuSha256sum = spawnSync('sha256sum',['--version'],{encoding:'utf8'}).stdout?.includes('GNU coreutils');
test('reads real GNU manifests for 250 files and separately catches an omitted space-only path', {
  skip: !gnuSha256sum && 'requires GNU sha256sum (the documented generator)',
}, () => {
  const dir=mkdtempSync(join(tmpdir(),'release-payload-test-'));
  const edge = [' leading','trailing ',' ','snow-雪','span\u2028separator','emoji-🧪','caf\u00e9','cafe\u0301'];
  const names = [...edge,...Array.from({length:250-edge.length},(_,i)=>'unit-'+i)];
  try {
    for(const path of names) writeFileSync(join(dir,path),'public synthetic fixture '+path);
    const run = paths => execFileSync('sha256sum',['--',...paths.map(path=>'./'+path)],{cwd:dir,encoding:'utf8'});
    const a=run(names), b=run([...names].reverse());
    const good=comparePayloads(names.join('\n'),a,b);
    assert.deepEqual([good.agrees,good.completeA,good.completeB,good.sharedMatches],[true,true,true,250]);
    const without=run(names.filter(name=>name!==' '));
    const omitted=comparePayloads(names.join('\n'),without,without);
    assert.deepEqual([omitted.agrees,omitted.completeA,omitted.completeB,omitted.missingA],[true,false,false,[' ']]);
  } finally {
    rmSync(dir,{recursive:true,force:true});
  }
});

test('never certify a clipped prefix when excess input contains another record', () => {
  const entry=checks([['src/main.mjs',x]]);
  for (const [i,label] of ['Required files','Manifest A','Manifest B'].entries()) {
    const inputs=['src/main.mjs',entry,entry];
    inputs[i]=inputs[i].padEnd(65_536,'\n');
    const prefix=comparePayloads(...inputs);
    assert.deepEqual([prefix.agrees,prefix.completeA,prefix.completeB],[true,true,true]);
    inputs[i]+=(i===0?'missing.file':checks([['extra.file',x]]));
    assert.throws(()=>comparePayloads(...inputs),new Error(label+': use at most 65,536 characters.'));
  }
});
