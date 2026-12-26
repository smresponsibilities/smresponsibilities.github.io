import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const entries = JSON.parse(readFileSync(new URL('../src/data/developer-directories.json', import.meta.url), 'utf8'));
test('all twelve directories have unique repositories, valid topic labels and descriptive text', () => {
  assert.equal(entries.length, 12);
  assert.equal(new Set(entries.map(x => x.repo)).size, 12);
  for (const entry of entries) {
    assert.match(entry.repo, /^[a-z0-9-]+$/);
    assert.ok(entry.title && entry.description && entry.status);
    assert.ok(entry.tags.length >= 3 && new Set(entry.tags).size === entry.tags.length);
    for (const tag of entry.tags) assert.match(tag, /^[a-z0-9-]{1,50}$/);
  }
});
test('both groups include six entries and project index links to the directory page', () => {
  assert.equal(entries.filter(x => x.group === 'Community and software').length, 6);
  assert.equal(entries.filter(x => x.group === 'Tools and technical reference').length, 6);
  assert.ok(readFileSync(new URL('../src/pages/projects/index.astro', import.meta.url), 'utf8').includes('href="/projects/developer-directories/"'));
});


test('the directory hub keeps a concise static search description', () => {
  const page = readFileSync(new URL('../src/pages/projects/developer-directories.astro', import.meta.url), 'utf8');
  const description = /^\s*description="([^"]+)"\s*$/m.exec(page)?.[1];
  assert.ok(description, 'the indexable page should have its own description');
  assert.ok(description.length <= 160, `directory description is ${description.length} characters (maximum 160)`);
});
