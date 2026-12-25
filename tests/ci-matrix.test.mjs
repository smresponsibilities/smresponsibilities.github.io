import test from 'node:test';
import assert from 'node:assert/strict';
import { planMatrix } from '../src/utils/ci-matrix.mjs';

const jobs = 'Linux: 8\nWindows: 12\nmacOS: 6';
test('same runner work, three possible finish times', () => {
  for (const [slots, finish] of [[1,32],[2,18],[3,14],[8,14]]) {
    const plan = planMatrix(jobs, 2, slots);
    assert.equal(plan.runnerMinutes, 32);
    assert.equal(plan.finishMinutes, finish);
  }
  assert.deepEqual(planMatrix(jobs, 2, 2).rows.map(({slot,start,finish}) => [slot,start,finish]), [[1,0,10],[2,0,14],[1,10,18]]);
});
test('ordering and setup change the bottleneck', () => {
  assert.equal(planMatrix('Linux: 8\nmacOS: 6\nWindows: 12', 2, 2).finishMinutes, 22);
  assert.deepEqual([planMatrix(jobs, 1, 2).runnerMinutes, planMatrix(jobs, 1, 2).finishMinutes], [29,16]);
});
test('fractional input is exact, blank lines ignored, duplicate labels are distinct jobs', () => {
  const plan = planMatrix('X: 0.1\r\n\nX: 0.2', '0.1', '1');
  assert.deepEqual([plan.runnerMinutes, plan.finishMinutes, plan.rows[1].start], [0.5,0.5,0.2]);
  assert.equal(planMatrix(Array(32).fill('A: 1440').join('\n'), 1440, 32).runnerMinutes, 92160);
});
test('invalid, oversized and incomplete inputs fail before producing estimates', () => {
  for (const args of [['',0,1], ['foo',0,1], [': 1',0,1], ['a:0',0,1], ['a:1e2',0,1],['a:1.03',0,1],['a:NaN',0,1],['a:1441',0,1],[jobs, '',2],[jobs,2,''],[jobs,-1,1],[jobs,0,33],[jobs,0,2.5],[Array(33).fill('a:1').join('\n'),0,1],['a'.repeat(4200),0,1]]) assert.throws(() => planMatrix(...args));
});

// An independent tick-by-tick reference guards queue order, tie-breaking,
// exact decimals and aggregate runner work across many small schedules.
test('matches a seeded tick simulation', () => {
  let state = 0x7a859c3d;
  const rand = limit => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) >>> 8) % limit;
  for (let trial = 0; trial < 2048; trial++) {
    const work = Array.from({length:1+rand(32)}, () => 1+rand(70));
    const overhead = rand(17), slots = 1+rand(32);
    const input = work.map((ticks,i) => 'job-'+i+':'+(ticks/10).toFixed(1)).join('\n');
    const running = Array(slots).fill(0);
    const rows = [];
    let tick = 0, next = 0, runnerTicks = 0;
    while (next < work.length || running.some(Boolean)) {
      for (let slot = 0; slot < slots && next < work.length; slot++) {
        if (running[slot]) continue;
        const duration = work[next]+overhead;
        rows.push({name:'job-'+next, slot:slot+1, start:tick/10, finish:(tick+duration)/10});
        running[slot] = duration;
        next++;
      }
      for (let slot = 0; slot < slots; slot++) {
        if (!running[slot]) continue;
        running[slot]--;
        runnerTicks++;
      }
      tick++;
    }
    assert.deepEqual(planMatrix(input, (overhead/10).toFixed(1), slots),
      {rows, runnerMinutes:runnerTicks/10, finishMinutes:tick/10}, 'trial '+trial);
  }
  const longest = Array(32).fill('A: 1440').join('\n');
  assert.equal(planMatrix(longest, 1440, 1).finishMinutes, 92160);
  assert.equal(planMatrix(longest, 1440, 32).finishMinutes, 2880);
});
