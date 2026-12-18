import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { solutionsDir, validateDaySolution } from '../src/utils/day-indexability.mjs';

const usage = 'npm run add-solution -- --day <day> --lc <problem> --python <accepted.py> --metadata <notes.json>';
const args = process.argv.slice(2);
if (args.includes('--help')) console.log(usage);
else try {
  const params = new Map();
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i], value = args[i + 1];
    if (!['--day', '--lc', '--python', '--metadata'].includes(key) || params.has(key) || !value || value.startsWith('--')) throw new Error(usage);
    params.set(key, value);
  }
  if (params.size !== 4 || !params.get('--python').endsWith('.py')) throw new Error(usage);
  const day = Number(params.get('--day')), leetcodeNumber = Number(params.get('--lc'));
  const metadata = JSON.parse(readFileSync(params.get('--metadata'), 'utf8'));
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) throw new Error('Metadata must be an object');
  const {leetcodeUrl, plainEnglish, pattern, timeComplexity, spaceComplexity, gotcha, customExample, updatedAt} = metadata;
  const entry = {
    day, leetcodeNumber, leetcodeUrl, plainEnglish, pattern, timeComplexity, spaceComplexity, gotcha, customExample,
    language: 'python', code: readFileSync(params.get('--python'), 'utf8'), updatedAt,
  };
  const problems = validateDaySolution(entry, day);
  if (problems.length) throw new Error(problems.join('\n'));
  const filename = 'day-' + day + '.json';
  writeFileSync(resolve(solutionsDir, filename), JSON.stringify(entry, null, 2) + '\n', {flag:'wx'});
  console.log('Created ' + filename + '. Verify original prose and accepted code before committing.');
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
