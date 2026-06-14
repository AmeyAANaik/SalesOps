// record.js — Records an HTML animation with Playwright
// Usage: node record.js <html-file> <output.webm> <total-ms>
const { chromium } = require('playwright');
const path = require('path');
const fs   = require('fs');

async function record(htmlFile, outputWebm, totalMs) {
  const outDir = path.dirname(path.resolve(outputWebm));
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport:    { width: 1280, height: 720 },
    recordVideo: { dir: outDir, size: { width: 1280, height: 720 } },
  });

  const page = await context.newPage();
  const fileUrl = 'file://' + path.resolve(htmlFile);
  await page.goto(fileUrl, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);                 // let first scene settle
  await page.evaluate(() => window.startPlay());  // kick off animation
  await page.waitForTimeout(totalMs + 1500);      // wait full run + buffer

  const video = await page.video();
  await context.close();
  await browser.close();

  const tmp = await video.path();
  if (tmp !== path.resolve(outputWebm)) {
    fs.renameSync(tmp, path.resolve(outputWebm));
  }
  console.log('Saved:', outputWebm);
}

const [, , htmlFile, outputWebm, totalMs] = process.argv;
if (!htmlFile || !outputWebm || !totalMs) {
  console.error('Usage: node record.js <html-file> <output.webm> <total-ms>');
  process.exit(1);
}
record(htmlFile, outputWebm, parseInt(totalMs, 10)).catch(e => { console.error(e); process.exit(1); });
