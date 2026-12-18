import assert from 'node:assert/strict';
import test from 'node:test';
import {
  extraIndexableDayCount, getDaySolution, getSolutionErrors, isIndexableDay, isMilestoneDay,
  solutionMetadata, validateDaySolution,
} from '../src/utils/day-indexability.mjs';

const fixture = {
  day: 871,
  leetcodeNumber: 3693,
  leetcodeUrl: 'https://leetcode.com/problems/climbing-stairs-ii/',
  plainEnglish: 'Compare candidate paths to the destination while maintaining the cheapest known partial route. Each transition updates the answer only after accounting for its distinct step cost.',
  pattern: 'Dynamic programming based on the cheapest previous path',
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  gotcha: 'Treat the first transition separately from later candidates.',
  customExample: {input:'[3, 2, 5]',output:'7',explanation:'The smaller two step costs sum to seven in this isolated fixture.'},
  language: 'python',
  code: 'def local_only(values):\n    total = 0\n    weight = 1\n    for value in values:\n        total += value\n        weight += 1\n    if total:\n        return total\n    return weight',
  updatedAt: '2026-12-17',
};
test('legacy milestone stays indexable and unreviewed archive stays out', () => {
  assert.equal(isMilestoneDay(1200), true);
  assert.equal(isIndexableDay(1200), true);
  const unreviewed = [871,966,1229,99].find(day => !isMilestoneDay(day) && !getDaySolution(day));
  if (unreviewed !== undefined) assert.equal(isIndexableDay(unreviewed), false);
  assert.equal(isIndexableDay(999999), false);
  assert.deepEqual(getSolutionErrors(), []);
  assert.ok(extraIndexableDayCount() >= 0);
});
test('complete archive mapping and metadata pass; URL, date, content and boilerplate fail closed', () => {
  assert.deepEqual(validateDaySolution(fixture, 871, '2026-12-18'), []);
  const changes = [
    ['day', 999999], ['leetcodeNumber', 0], ['leetcodeNumber', 123], ['leetcodeUrl', 'https://leetcode.com.evil.test/problems/x/'],
    ['leetcodeUrl', 'https://leetcode.com/problems/x/?tracker=1'],
    ['plainEnglish', 'short summary'], ['plainEnglish', fixture.plainEnglish + ' Example 1: Input: nums = [1,2]'], ['plainEnglish', fixture.plainEnglish + ' Constraints: n is positive'], ['plainEnglish', ('same word ').repeat(15)], ['pattern', 'TODO'],
    ['timeComplexity', 'fast'], ['spaceComplexity', 'low'], ['gotcha', 'placeholder'],
    ['customExample', {input:'1',output:'2'}], ['customExample', {...fixture.customExample, explanation:'You may assume that each input will be accepted.'}], ['language', 'javascript'],
    ['code', 'def a():\n    pass\n' + '# filler\n'.repeat(12)], ['updatedAt', '2026-02-30'],
    ['updatedAt', '2026-12-19'], ['updatedAt', '2022-02-20'],
  ];
  for (const [key, value] of changes) assert.ok(validateDaySolution({...fixture, [key]:value}, 871, '2026-12-18').length, key);
  assert.ok(validateDaySolution({...fixture, day:999999}, 999999).length);
  const meta = solutionMetadata({...fixture, plainEnglish:fixture.plainEnglish.repeat(2)}, 'Long descriptive problem title '.repeat(5).trim());
  assert.ok(meta.title.length <= 60);
  assert.ok(meta.description.length <= 155);
  assert.match(meta.description, /^Python solution using Dynamic programming/);
  assert.doesNotMatch(solutionMetadata({...fixture, plainEnglish:'<b>Display</b> ' + fixture.plainEnglish}).description, /[<>]/);
  assert.match(meta.title, /LeetCode 3693.*\(Python\)/);
});
