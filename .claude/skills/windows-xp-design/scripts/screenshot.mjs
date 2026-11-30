#!/usr/bin/env node
// Screenshot an XP-style page and zoom into its chrome so you can check pixels.
//
// Usage:
//   node screenshot.mjs <url-or-file> <out-dir> [--size 1280x800] [--actions actions.json]
//
// Writes <out-dir>/full.png plus 3x zoomed crops of any of these that exist:
// .title-bar (first active and first inactive window), .taskbar, .start-menu, a
// menu/dropdown, and the first window's body. Selectors are best-effort; pass
// --actions to click things open first, e.g.
//   [{"click": ".start-button"}, {"wait": 200}, {"shot": "start-open"}]
// Each {"shot": name} writes <out-dir>/<name>.png. Requires Playwright
// (require('playwright') / import 'playwright').

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  const { createRequire } = await import('node:module');
  ({ chromium } = createRequire(import.meta.url)('playwright'));
}

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error('usage: node screenshot.mjs <url-or-file> <out-dir> [--size WxH] [--actions file.json]');
  process.exit(1);
}
let [target, outDir] = args;
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const [w, h] = (opt('--size') || '1280x800').split('x').map(Number);
const actions = opt('--actions') ? JSON.parse(fs.readFileSync(opt('--actions'), 'utf8')) : [];
if (!/^https?:|^file:/.test(target)) target = pathToFileURL(path.resolve(target)).href;
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(target, { waitUntil: 'networkidle' }).catch(() => page.goto(target));
await page.waitForTimeout(500);

for (const a of actions) {
  if (a.click) await page.click(a.click).catch((e) => console.warn('click failed', a.click, e.message));
  if (a.dblclick) await page.dblclick(a.dblclick).catch((e) => console.warn('dblclick failed', a.dblclick, e.message));
  if (a.hover) await page.hover(a.hover).catch(() => {});
  if (a.mouse) await page.mouse.click(a.mouse[0], a.mouse[1]);
  if (a.wait) await page.waitForTimeout(a.wait);
  if (a.shot) await page.screenshot({ path: path.join(outDir, `${a.shot}.png`) });
}

await page.screenshot({ path: path.join(outDir, 'full.png') });

async function crop(name, selector, pad = 6) {
  
  const el = await page.$(selector);
  if (!el) return;
  const box = await el.boundingBox();
  if (!box || box.width < 2) return;
  const clip = {
    x: Math.max(0, Math.floor(box.x - pad)), y: Math.max(0, Math.floor(box.y - pad)),
    width: Math.min(w, Math.ceil(box.width + pad * 2)), height: Math.min(h, Math.ceil(box.height + pad * 2)),
  };
  const zoomPage = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 3 });
  const zoom = clip.width > 700 ? 2 : 3;
  if (clip.width > 1000) clip.width = 1000; // crop very wide bars to their left part
  const buf = await page.screenshot({ clip });
  const b64 = buf.toString('base64');
  await zoomPage.setContent(`<body style="margin:0;background:#888"><img src="data:image/png;base64,${b64}" style="image-rendering:pixelated;width:${clip.width * zoom}px"></body>`);
  await zoomPage.setViewportSize({ width: clip.width * zoom, height: clip.height * zoom });
  await zoomPage.screenshot({ path: path.join(outDir, `zoom-${name}.png`), fullPage: true });
  await zoomPage.close();
}

await crop('title-active', '.window:not(.is-inactive):not(.inactive) .title-bar');
await crop('title-inactive', '.is-inactive .title-bar, .inactive .title-bar');
await crop('taskbar', '.taskbar, footer');
await crop('start-menu', '.start-menu');
await crop('menu', '.menu, [role="menu"]');

const computed = await page.evaluate(() => {
  const pick = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { sel, font: `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, cursor: cs.cursor, transition: cs.transitionDuration };
  };
  return ['.title-bar-text', '.taskbar', '.start-menu', '.window-body', 'button', '.desktop-icon', '.menu']
    .map(pick).filter(Boolean);
});
fs.writeFileSync(path.join(outDir, 'computed.json'), JSON.stringify({ computed, errors }, null, 2));
console.log(JSON.stringify({ outDir, computed, errors }, null, 2));
await browser.close();
