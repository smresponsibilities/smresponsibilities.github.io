import { chromium } from 'playwright-core';
import { mkdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

const base = process.env.PORTFOLIO_URL || 'https://shivammahajan.com/';
const output = process.env.SCREENSHOT_DIR || 'artifacts/portfolio';
const executablePath = process.env.CHROMIUM_PATH || '/usr/bin/google-chrome';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
try {
  for (const [name, width, height] of [['awesome-dev-portfolios-1900x900', 1900, 900], ['social-preview-1200x630', 1200, 630]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.locator('body').waitFor({ state: 'visible' });
    await page.evaluate(async () => { await document.fonts.ready; });
    // Avoid capturing the loader; fail rather than silently submitting an empty screenshot.
    await page.waitForFunction(() => !document.body.innerText.includes('Loading SM\'S DEX…') || document.documentElement.classList.contains('dex-ready'), { timeout: 30000 });
    const title = await page.title();
    if (!title.includes('Shivam Mahajan')) throw new Error('Unexpected portfolio title: ' + title);
    const file = join(output, name + '.png');
    await page.screenshot({ path: file, fullPage: false, animations: 'disabled' });
    const size = (await stat(file)).size;
    if (size < 30000) throw new Error('Screenshot unexpectedly small: ' + file + ' (' + size + ' bytes)');
    console.log(file + ' (' + width + 'x' + height + ', ' + size + ' bytes)');
    await page.close();
  }
} finally { await browser.close(); }
