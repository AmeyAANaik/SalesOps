// record-salesman.js — Records the live Angular app as a salesman walkthrough
// Usage: node record-salesman.js <output.webm>
const { chromium } = require('playwright');
const path = require('path');
const fs   = require('fs');

async function record(outputWebm) {
  const outDir = path.dirname(path.resolve(outputWebm));
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport:    { width: 1280, height: 720 },
    recordVideo: { dir: outDir, size: { width: 1280, height: 720 } },
    geolocation: { latitude: 19.1136, longitude: 72.8697 },
    permissions: ['geolocation'],
  });

  const page = await context.newPage();

  // ── Scene 1: Login (0 – 5 s) ─────────────────────────────────────────────
  await page.goto('http://localhost:4200/auth/login', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);                          // viewer reads branding
  await page.locator('text=Salesman').first().click();
  await page.waitForTimeout(700);
  await page.locator('button:has-text("Sign In")').click();
  await page.waitForURL(/salesman\/today/, { timeout: 8000 });

  // ── Scene 2: Today's Overview (5 – 12 s) ─────────────────────────────────
  await page.waitForTimeout(2500);                          // hero dashboard pause
  await page.evaluate(() => window.scrollBy(0, 260));
  await page.waitForTimeout(2000);                          // show quick actions
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(700);

  // ── Scene 3: Start Day form (12 – 19 s) ──────────────────────────────────
  await page.locator('button.btn-primary:has-text("Start Day")').first().click();
  await page.waitForURL(/start-day/, { timeout: 6000 });
  await page.waitForTimeout(1800);                          // show form

  // Grant mock location
  const allowBtn = page.locator('button:has-text("Allow Location")');
  if (await allowBtn.count() > 0) {
    await allowBtn.click();
    await page.waitForTimeout(900);
  }

  // Submit — navigate to beat-plan
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(1500);

  // ── Scene 4: Beat Plan (19 – 27 s) ───────────────────────────────────────
  if (!page.url().includes('beat-plan')) {
    await page.goto('http://localhost:4200/salesman/beat-plan', { waitUntil: 'networkidle' });
  }
  await page.waitForTimeout(2000);
  await page.evaluate(() => window.scrollBy(0, 450));
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);

  // ── Scene 5: Outlet Visit — Ram General Store (27 – 38 s) ────────────────
  await page.goto('http://localhost:4200/salesman/outlet/out1', { waitUntil: 'networkidle', timeout: 10000 });
  await page.waitForTimeout(2200);

  // Check In
  const checkIn = page.locator('button:has-text("Check In"), button:has-text("Check-In")');
  if (await checkIn.count() > 0) {
    await checkIn.first().click();
    await page.waitForTimeout(1800);
  }

  // Scroll to reveal outlet details / tabs
  await page.evaluate(() => window.scrollBy(0, 280));
  await page.waitForTimeout(2000);

  // Click "Last Orders" tab if present
  const lastOrders = page.locator('[role="tab"]:has-text("Last Orders"), .tab-btn:has-text("Last Orders"), button:has-text("Last Orders")');
  if (await lastOrders.count() > 0) {
    await lastOrders.first().click();
    await page.waitForTimeout(1500);
  }

  // ── Scene 6: Order Booking (38 – 49 s) ───────────────────────────────────
  await page.goto('http://localhost:4200/salesman/order/out1', { waitUntil: 'networkidle', timeout: 10000 });
  await page.waitForTimeout(2000);

  // Add 3 SKUs to cart
  for (let i = 0; i < 3; i++) {
    const add = page.locator('button:has-text("Add")').nth(i);
    if (await add.count() > 0) {
      await add.click();
      await page.waitForTimeout(550);
    }
  }
  await page.waitForTimeout(2500);                          // show populated cart

  // ── Scene 7: Collections (49 – 57 s) ─────────────────────────────────────
  await page.goto('http://localhost:4200/salesman/collections', { waitUntil: 'networkidle', timeout: 10000 });
  await page.waitForTimeout(2000);
  await page.evaluate(() => window.scrollBy(0, 300));
  await page.waitForTimeout(2500);

  // ── Scene 8: Day Summary — Today (57 – 63 s) ─────────────────────────────
  await page.goto('http://localhost:4200/salesman/today', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  // Capture & rename video
  const video = await page.video();
  await context.close();
  await browser.close();

  const tmp = await video.path();
  const out = path.resolve(outputWebm);
  if (tmp !== out) fs.renameSync(tmp, out);
  console.log('Saved:', outputWebm);
}

const outputWebm = process.argv[2] || '.video-tmp/salesman-live-raw.webm';
record(outputWebm).catch(e => { console.error(e); process.exit(1); });
