import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseUtc} from '../public/flight-sun-tracker/engine.mjs';
const src=readFileSync(new URL('../src/pages/blog/flight-departure-local-time-to-utc.astro', import.meta.url),'utf8');
const examples=[
  ['2027-01-05T00:20:00+05:30','2027-01-04T18:50','4 Jan, 18:50'],
  ['2027-01-05T08:00:00+00:00','2027-01-05T08:00','5 Jan, 08:00'],
  ['2027-01-05T22:40:00-05:00','2027-01-06T03:40','6 Jan, 03:40'],
  ['2027-11-07T01:30:00-04:00','2027-11-07T05:30','05:30 UTC'],
  ['2027-11-07T01:30:00-05:00','2027-11-07T06:30','06:30 UTC'],
];
for(const [ticket,typed,printed] of examples) test(ticket,()=>{
  assert.equal(parseUtc(typed),Date.parse(ticket));
  assert.ok(src.includes(printed));
});
