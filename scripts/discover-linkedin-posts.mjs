import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'src/data/linkedin-posts.json');
const anchorDay = 1238;
const anchorDate = Date.UTC(2026, 9, 1);
const today = new Date();
const currentDay = anchorDay + Math.floor((Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) - anchorDate) / 86400000);
const numberArg = (name, fallback) => {
  const at = process.argv.indexOf(name);
  if (at < 0) return fallback;
  const value = Number(process.argv[at + 1]);
  if (!Number.isSafeInteger(value) || value < 1) throw new Error(`${name} needs a positive integer`);
  return value;
};
const from = numberArg('--from-day', Math.max(1, currentDay - 60));
const to = numberArg('--to-day', currentDay);
if (from > to) throw new Error('--from-day must be <= --to-day');
if (to - from > 60) throw new Error('Limit one run to 61 days');

const decode = (s) => s.replace(/&(?:amp|quot|apos|#39|lt|gt|#[0-9]+|#x[0-9a-f]+);/gi, (x) => {
  const named = { '&amp;': '&', '&quot;': '"', '&apos;': "'", '&#39;': "'", '&lt;': '<', '&gt;': '>' };
  if (named[x.toLowerCase()]) return named[x.toLowerCase()];
  const n = x.slice(2, -1);
  const codepoint = n[0]?.toLowerCase() === 'x' ? Number.parseInt(n.slice(1), 16) : Number.parseInt(n, 10);
  return Number.isFinite(codepoint) && codepoint > 0 && codepoint <= 0x10ffff
    ? String.fromCodePoint(codepoint) : x;
});
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function html(url) {
  const response = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; SMDEX research/1.0)' }, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.text();
}
function bingLinks(markup) {
  const links = [];
  for (const match of markup.matchAll(/\bu=a1([A-Za-z0-9_-]+)/g)) {
    try {
      const raw = Buffer.from(match[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
      const url = new URL(raw);
      if (url.hostname === 'www.linkedin.com' && url.pathname.startsWith('/posts/mahajanshivam_')) links.push(url.origin + url.pathname);
    } catch { /* unrelated Bing redirect */ }
  }
  for (const match of markup.matchAll(/href="(https:\/\/www\.linkedin\.com\/posts\/mahajanshivam_[^" ]+)"/g)) {
    try { const url = new URL(decode(match[1])); links.push(url.origin + url.pathname); } catch { /* malformed result */ }
  }
  return [...new Set(links)];
}
function post(markup, url, day) {
  let parsed;
  try { parsed = new URL(url); } catch { return null; }
  // The author's canonical LinkedIn slug is the identity check; public metadata
  // does not always repeat the author's name inside og:description.
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'www.linkedin.com' ||
      !parsed.pathname.startsWith('/posts/mahajanshivam_')) return null;
  const tag = (markup.match(/<meta\b[^>]*>/gi) || [])
    .find((value) => /\bproperty\s*=\s*(["'])og:description\1/i.test(value));
  const description = tag?.match(/\bcontent\s*=\s*(["'])([\s\S]*?)\1/i)?.[2];
  if (!description) return null;
  const text = decode(description).trim();
  // OpenGraph may be a preview ending with an ellipsis, not full post text.
  // Do not silently archive that preview as an authoritative LinkedIn post.
  if (/(?:\.{3}|…)(?:\s*(?:see more|read more|more))?\s*$/i.test(text)) return null;
  const normalized = text.normalize('NFKC');
  const days = new Set([
    ...Array.from(normalized.matchAll(/(?:^|\s)#day(\d{1,4})\b/gi), m => Number(m[1])),
    ...Array.from(normalized.matchAll(/\b(?:finish(?:ed)?|complet(?:ed|e))\s+my\s+(\d{1,4})(?:st|nd|rd|th)\s+day\b/gi), m => Number(m[1]))
  ].filter(value => value > 0));
  if (days.size !== 1 || !days.has(day) || !/#(?:2002daysofcode|1001daysofcode)\b/i.test(normalized)) return null;
  const match = parsed.pathname.match(/-(activity|share|ugcPost)-(\d+)-[^/]+\/?$/);
  if (!match) return null;
  const [, sourceType, sourceId] = match;
  const title = text.match(/Leetcode:\s*([^\r\n]+)/i)?.[1]?.trim() || 'Day ' + day + ' of 2002 Days of Code';
  const date = new Date(anchorDate + (day - anchorDay) * 86400000).toISOString().slice(0, 10);
  return {
    day, date, title, url: parsed.origin + parsed.pathname,
    ...(sourceType === 'activity' ? { activityId: sourceId } : {}),
    sourceUrn: sourceType + ':' + sourceId,
    contentStatus: 'public_excerpt_unverified', text, content: text
  };
}

function sourceIdentity(value) {
  if (!value) return null;
  let url;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== 'https:' || !['linkedin.com', 'www.linkedin.com', 'in.linkedin.com'].includes(url.hostname)) return null;
  let pathname;
  try { pathname = decodeURIComponent(url.pathname).replace(/\/$/, ''); } catch { return null; }
  const post = pathname.match(/^\/posts\/mahajanshivam_[^/]*-(activity|share|ugcPost)-(\d+)-[^/]+$/);
  if (post) return post[1] + ':' + post[2];
  const feed = pathname.match(/^\/feed\/update\/urn:li:(activity|share|ugcPost):(\d+)$/);
  return feed ? feed[1] + ':' + feed[2] : null;
}
function canonicalSource(value) {
  if (!value) return null;
  let url;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== 'https:') return null;
  if (!['linkedin.com', 'www.linkedin.com', 'in.linkedin.com', 'lnkd.in'].includes(url.hostname)) return null;
  let pathname;
  try { pathname = decodeURIComponent(url.pathname).replace(/\/$/, ''); } catch { return null; }
  return url.hostname === 'lnkd.in' ? 'https://lnkd.in' + pathname : 'https://www.linkedin.com' + pathname;
}
function mergePosts(existing, incoming) {
  // Existing records are append-only. Normalize aliases before deciding
  // whether a new canonical /posts/ URL represents an existing /feed/update/.
  const merged = [...existing];
  const ids = new Set(existing.flatMap(item => [
    sourceIdentity(item.url),
    item.activityId ? 'activity:' + item.activityId : null
  ].filter(Boolean)));
  const urls = new Set(existing.map(item => canonicalSource(item.url)).filter(Boolean));
  for (const item of incoming) {
    const id = sourceIdentity(item.url) ?? (item.activityId ? 'activity:' + item.activityId : null);
    const url = canonicalSource(item.url);
    if ((id && ids.has(id)) || (url && urls.has(url))) continue;
    merged.push(item);
    if (id) ids.add(id);
    if (url) urls.add(url);
  }
  return merged.sort((a, b) => a.day - b.day);
}

async function main() {
  const existing = JSON.parse(await readFile(output, 'utf8').catch((e) => e.code === 'ENOENT' ? '[]' : Promise.reject(e)));
  if (!Array.isArray(existing)) throw new Error('Existing post data must be an array');
  const knownDays = new Set(existing.map((item) => item.day));
  const knownActivityIds = new Set(existing.flatMap(item => [
    sourceIdentity(item.url),
    item.activityId ? 'activity:' + item.activityId : null
  ].filter(Boolean)));
  const knownUrls = new Set(existing.map(item => canonicalSource(item.url)).filter(Boolean));
  const discovered = [];
  let added = 0;
  let noResult = 0;
  for (let day = from; day <= to; day++) {
    if (knownDays.has(day)) continue;
    try {
      const query = `${day} 2002 days of code site:linkedin.com/posts/`;
      const candidates = bingLinks(await html(`https://www.bing.com/search?q=${encodeURIComponent(query)}`));
      console.log(`SEARCH day ${day}: ${candidates.length} author-matched LinkedIn candidates`);
      let foundDay = false;
      for (const url of candidates) {
        try {
          const found = post(await html(url), url, day);
          const identity = found ? sourceIdentity(found.url) : null;
          const source = found ? canonicalSource(found.url) : null;
          if (found && !(identity && knownActivityIds.has(identity)) &&
              !(source && knownUrls.has(source))) {
            discovered.push(found);
            knownDays.add(day);
            if (identity) knownActivityIds.add(identity);
            if (source) knownUrls.add(source);
            added++;
            foundDay = true;
            console.log(`FOUND day ${day}: ${url}`);
            try {
              const num = execSync(`gh issue list --state open --label daily-post --search '"Day ${day}" in:title' --json number,title -q '.[] | select(.title == "Day ${day}") | .number'`, { encoding: 'utf8' }).trim();
              if (num) {
                execSync(`gh issue close ${num} --comment 'Auto-closed: Day ${day} discovered on LinkedIn and ingested.'`);
                console.log(`Auto-closed issue #${num} for day ${day}`);
              }
            } catch (error) { console.warn(`Could not close issue for day ${day}: ${error.message}`); }
            break;
          } else if (!found) {
            console.log(`REJECTED day ${day}: missing verified day tag, challenge hashtag, or usable og:description at ${url}`);
          }
        } catch (error) { console.warn(`Post failed, day ${day}: ${error.message}`); }
      }
      if (!foundDay) { noResult++; console.log(`UNVERIFIED day ${day}`); }
    } catch (error) { noResult++; console.warn(`Search failed, day ${day}: ${error.message}`); }
    await pause(1200);
  }
  const records = mergePosts(existing, discovered);
  if (added) {
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, JSON.stringify(records, null, 2) + '\n');
  }
  console.log(`Added ${added}; unverified ${noResult}; total ${records.length}. Empty search results are not proof a post is missing.`);
  if (noResult && added === 0) console.warn('::warning::No new LinkedIn posts verified; inspect SEARCH/REJECTED logs, or use a daily issue for manual ingestion.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();

export { bingLinks, post, mergePosts, sourceIdentity, canonicalSource };
