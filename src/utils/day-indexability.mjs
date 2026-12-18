import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { normalizeArchiveText } from './archive-text.mjs';

const root = process.cwd();
const data = file => JSON.parse(readFileSync(resolve(root, 'src/data', file), 'utf8'));
const milestones = new Set(data('timeline-editorial.json').milestones.map(({ day }) => day));
const archives = new Map();
for (const post of data('linkedin-posts.json')) {
  const group = archives.get(post.day) ?? [];
  group.push(post);
  archives.set(post.day, group);
}
function archivedProblemNumber(post, problem) {
  if (!post?.content || post.contentStatus === 'editorial_note' || post.contentStatus === 'editorial_summary') return false;
  const body = normalizeArchiveText(post.content);
  const line = /^\s*leetcode\s*:\s*/im.exec(body);
  if (!line) return false;
  let tail = body.slice(line.index + line[0].length);
  for (let i = 0; i < 12; i++) {
    const item = /^\s*(\d{1,6})\.\s+[^\n]+(?:\n|$)/.exec(tail);
    if (!item) return false;
    if (Number(item[1]) === problem) return true;
    tail = tail.slice(item[0].length);
  }
  return false;
}
export const solutionsDir = resolve(root, 'src/data/solutions');
const placeholder = /\b(?:lorem ipsum|todo|tbd|coming soon|insert (?:your |solution|example)|add your (?:code|notes)|your (?:code|solution) here|placeholder)\b/i;
const problemTemplate = /(?:\bexample\s+\d+\s*:|\bconstraints\s*:|\bfollow[- ]up\s*:|\binput\s*:\s*(?:nums|arr|s|n)\s*=|\boutput\s*:\s*|\byou may assume that each input\b|\breturn the answer in any order\b)/i;
const originalProse = value => typeof value === 'string' && !problemTemplate.test(value);
const words = value => (value.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? []);
const required = (value, minimum = 1) => typeof value === 'string' && value.trim().length > 0 &&
  !placeholder.test(value) && words(value).length >= minimum;

export function validateDaySolution(entry, day, today = new Date().toISOString().slice(0, 10)) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return ['Expected a solution object'];
  const errors = [];
  const posts = archives.get(day) ?? [];
  const post = posts.at(-1);
  if (!Number.isSafeInteger(day) || day < 1 || entry.day !== day || !post) errors.push('Day must match an archived permalink and the filename');
  if (post?.contentStatus === 'editorial_note' || post?.contentStatus === 'editorial_summary') errors.push('Cannot attach a solution to an editorial-only entry');
  if (!Number.isSafeInteger(entry.leetcodeNumber) || entry.leetcodeNumber < 1) errors.push('A positive LeetCode problem number is required');
  else if (!posts.some(candidate => archivedProblemNumber(candidate, entry.leetcodeNumber))) errors.push('LeetCode number must match a problem in the archived day');
  if (typeof entry.leetcodeUrl !== 'string' || !/^https:\/\/leetcode\.com\/problems\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(entry.leetcodeUrl)) errors.push('Use the canonical https://leetcode.com/problems/<slug>/ URL');
  if (!required(entry.plainEnglish, 25) || !originalProse(entry.plainEnglish) || (typeof entry.plainEnglish === 'string' && new Set(words(entry.plainEnglish.toLowerCase())).size < 15)) errors.push('Plain English summary requires 25 words and at least 15 distinct words');
  for (const key of ['pattern', 'timeComplexity', 'spaceComplexity', 'gotcha']) {
    if (!required(entry[key], key === 'gotcha' ? 4 : 1)) errors.push('Missing or boilerplate ' + key);
  }
  for (const key of ['timeComplexity', 'spaceComplexity']) {
    if (typeof entry[key] === 'string' && !/^(?:O|Θ|Ω)\s*\([^)]+\)/.test(entry[key])) errors.push(key + ' must state an asymptotic bound');
  }
  if (!entry.customExample || typeof entry.customExample !== 'object' ||
      !['input', 'output', 'explanation'].every(key => required(entry.customExample[key], key === 'explanation' ? 4 : 1) && originalProse(entry.customExample[key]))) {
    errors.push('Custom example requires input, output and a walkthrough');
  }
  if (entry.language !== 'python') errors.push('Language must be python');
  if (typeof entry.code !== 'string' || entry.code.includes('\0') || placeholder.test(entry.code) ||
      entry.code.split(/\r?\n/).filter(line => line.trim() && !line.trimStart().startsWith('#')).length < 8 ||
      !/\b(?:async\s+)?def\s+[A-Za-z_]\w*\s*\(/.test(entry.code) ||
      /\b(?:raise\s+NotImplementedError|pass\s*(?:#.*)?$)/m.test(entry.code)) {
    errors.push('Accepted Python requires at least 8 nonblank, non-comment lines and an implementation');
  }
  let validDate = typeof entry.updatedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.updatedAt) && !Number.isNaN(Date.parse(entry.updatedAt));
  if (validDate) validDate = new Date(entry.updatedAt).toISOString().slice(0, 10) === entry.updatedAt &&
    entry.updatedAt <= today && (!post?.date || entry.updatedAt >= post.date.slice(0, 10));
  if (!validDate) errors.push('Use an explicit real YYYY-MM-DD, no earlier than the post and no later than today');
  return errors;
}

const solutions = new Map();
const errors = [];
if (existsSync(solutionsDir)) {
  for (const name of readdirSync(solutionsDir).sort()) {
    if (!name.endsWith('.json')) continue;
    const match = /^day-([1-9]\d*)\.json$/.exec(name);
    if (!match) { errors.push(name + ': expected day-<N>.json'); continue; }
    try {
      const record = JSON.parse(readFileSync(resolve(solutionsDir, name), 'utf8'));
      const day = Number(match[1]);
      const problems = validateDaySolution(record, day);
      if (problems.length) errors.push(...problems.map(problem => name + ': ' + problem));
      else solutions.set(day, record);
    } catch (error) {
      errors.push(name + ': ' + (error instanceof Error ? error.message : String(error)));
    }
  }
}

export function getDaySolution(day) { return solutions.get(Number(day)); }
export function isMilestoneDay(day) { return milestones.has(Number(day)); }
export function isIndexableDay(day) { return isMilestoneDay(day) || solutions.has(Number(day)); }
export function getSolutionErrors() { return [...errors]; }
export function extraIndexableDayCount() { return [...solutions.keys()].filter(day => !isMilestoneDay(day)).length; }
export function solutionProblemName(entry) {
  const slug = new URL(entry.leetcodeUrl).pathname.split('/')[2];
  return slug.split('-').map(part => /^(?:ii|iii|iv|vi|vii|viii|ix)$/.test(part)
    ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1)).join(' ');
}
export function solutionMetadata(entry, problemName = solutionProblemName(entry)) {
  const prefix = 'LeetCode ' + entry.leetcodeNumber + ': ';
  const suffix = ' (Python)';
  const metaText = text => text.replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/</g, '‹').replace(/>/g, '›').trim().replace(/\s+/g, ' ');
  const clip = (text, max) => text.length <= max ? text : text.slice(0, max - 1).trimEnd() + '…';
  return {
    title: prefix + clip(metaText(problemName), 60 - prefix.length - suffix.length) + suffix,
    description: clip('Python solution using ' + clip(metaText(entry.pattern).replace(/[.!?]+$/, ''), 65) + '. ' + metaText(entry.plainEnglish), 155),
    heading: prefix + problemName + ' (Python solution)',
  };
}
