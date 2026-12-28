import { chromium } from 'playwright-core';
import { mkdir, stat, writeFile, copyFile } from 'node:fs/promises';
import { join } from 'node:path';

const url = process.env.PORTFOLIO_URL || 'https://shivammahajan.com/';
const output = process.env.SCREENSHOT_DIR || 'artifacts/portfolio';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
const results = [];
try {
  for (const [kind, width, height, zooms] of [
    ['directory', 1900, 900, [0.55, 0.60, 0.65, 0.70, 0.75, 0.80]],
    ['social', 1200, 630, [0.48, 0.52, 0.56, 0.60, 0.65, 0.70]],
  ]) {
    for (const zoom of zooms) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await page.waitForFunction(() => document.documentElement.classList.contains('dex-ready') && !!document.querySelector('#rig .device-layer'), { timeout: 60000 });
        await page.evaluate(async z => {
          document.documentElement.style.zoom = String(z);
          await document.fonts.ready;
          window.scrollTo(0, 0);
        }, zoom);
        await page.waitForTimeout(500);
        const bounds = await page.evaluate(() => {
          const stage = document.querySelector('#stage')?.getBoundingClientRect();
          const heading = document.querySelector('#device-heading')?.getBoundingClientRect();
          const loader = document.querySelector('#page-loader');
          if (!stage || !heading) throw Error('Device or heading missing');
          return {
            stage: { x: stage.x, y: stage.y, width: stage.width, height: stage.height, bottom: stage.bottom, right: stage.right },
            heading: { y: heading.y, bottom: heading.bottom },
            loaderVisible: !!loader && getComputedStyle(loader).display !== 'none' && getComputedStyle(loader).visibility !== 'hidden' && loader.getBoundingClientRect().height > 0,
            device: document.querySelector('#rig')?.getAttribute('data-device') || null,
          };
        });
        const margin = kind === 'directory' ? 24 : 14;
        const fits = !bounds.loaderVisible && !!bounds.device && bounds.stage.x >= margin && bounds.stage.right <= width - margin && bounds.stage.y >= 0 && bounds.stage.bottom <= height - margin && bounds.heading.y >= 0;
        const name = kind + '-' + width + 'x' + height + '-zoom-' + Math.round(zoom * 100) + '.png';
        const file = join(output, name);
        await page.screenshot({ path: file, animations: 'disabled', fullPage: false });
        const bytes = (await stat(file)).size;
        // Prefer the largest legible device that fits, with breathing room below it.
        const score = fits && bytes > 30000 ? bounds.stage.width * bounds.stage.height : -1;
        results.push({ kind, zoom, file, bytes, fits, score, bounds });
        console.log(JSON.stringify(results.at(-1)));
      } catch (error) {
        results.push({ kind, zoom, error: String(error), fits: false, score: -1 });
        console.error(kind, zoom, error);
      } finally { await page.close(); }
    }
  }
  const winners = {};
  for (const kind of ['directory', 'social']) {
    const eligible = results.filter(r => r.kind === kind && r.fits).sort((a,b) => b.score - a.score);
    if (!eligible.length) throw new Error('No fully visible ' + kind + ' candidate. See captures and metrics.');
    winners[kind] = eligible[0];
  }
  await copyFile(winners.directory.file, join(output, 'awesome-dev-portfolios-1900x900.png'));
  await copyFile(winners.social.file, join(output, 'social-preview-1200x630.png'));
  await writeFile(join(output, 'framing-results.json'), JSON.stringify({ winners, candidates: results }, null, 2));
  console.log('WINNERS', JSON.stringify(winners));
} finally { await browser.close(); }
