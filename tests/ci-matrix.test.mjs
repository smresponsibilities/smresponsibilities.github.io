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
