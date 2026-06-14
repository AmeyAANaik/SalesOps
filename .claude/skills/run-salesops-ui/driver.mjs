#!/usr/bin/env node
/**
 * driver.mjs — SalesOps UI interaction harness
 *
 * Usage:
 *   node driver.mjs [command] [args...]
 *
 * Commands:
 *   screenshot [role] [path]  — log in as role and take a screenshot
 *   smoke                     — log in as each role, screenshot dashboard
 *   stop                      — kill the dev server (reads /tmp/ng-serve.pid)
 *
 * Roles: admin | distributor | salesman
 * Credentials are mock-only; no real backend needed.
 */

import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { join, resolve } from 'path';

const BASE_URL = 'http://localhost:4200';
const SHOTS_DIR = resolve('/tmp/salesops-shots');
mkdirSync(SHOTS_DIR, { recursive: true });

const CREDENTIALS = {
  admin:       { email: 'admin@fmcg.com',  password: 'Admin@123' },
  distributor: { email: 'dist@fmcg.com',   password: 'Dist@123'  },
  salesman:    { email: 'sales@fmcg.com',  password: 'Sales@123' },
};

async function waitReady(page) {
  // Angular router and mock interceptor settle after network idle
  await page.waitForLoadState('networkidle', { timeout: 15_000 });
}

async function login(page, role) {
  const creds = CREDENTIALS[role] ?? CREDENTIALS.salesman;
  await page.goto(`${BASE_URL}/auth/login`, { waitUntil: 'domcontentloaded' });
  // Angular compiles formControlName to `name` attribute in the DOM
  // The running app shows name="username" (not "email") — use CSS attr selector
  await page.locator('input[type="text"], input[type="email"]').first().fill(creds.email);
  await page.locator('input[type="password"]').first().fill(creds.password);
  await page.click('button[type="submit"]');
  await waitReady(page);
  return page.url();
}

async function screenshot(role = 'salesman', outPath) {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();

  // Login page
  await page.goto(`${BASE_URL}/auth/login`, { waitUntil: 'domcontentloaded' });
  await waitReady(page);
  const loginShot = join(SHOTS_DIR, 'login.png');
  await page.screenshot({ path: loginShot, fullPage: false });
  console.log(`login screenshot → ${loginShot}`);

  // Dashboard
  const url = await login(page, role);
  console.log(`logged in as ${role} → ${url}`);
  const dashShot = outPath ?? join(SHOTS_DIR, `dashboard-${role}.png`);
  await page.screenshot({ path: dashShot, fullPage: false });
  console.log(`dashboard screenshot → ${dashShot}`);

  // Navigate to a key sub-route if salesman
  if (role === 'salesman') {
    await page.goto(`${BASE_URL}/salesman/today`, { waitUntil: 'domcontentloaded' });
    await waitReady(page);
    const todayShot = join(SHOTS_DIR, 'salesman-today.png');
    await page.screenshot({ path: todayShot, fullPage: false });
    console.log(`salesman today screenshot → ${todayShot}`);

    await page.goto(`${BASE_URL}/salesman/order-booking`, { waitUntil: 'domcontentloaded' });
    await waitReady(page);
    const orderShot = join(SHOTS_DIR, 'salesman-order-booking.png');
    await page.screenshot({ path: orderShot, fullPage: false });
    console.log(`order booking screenshot → ${orderShot}`);
  }

  // Check console errors
  page.on('console', msg => {
    if (msg.type() === 'error') console.error('[browser error]', msg.text());
  });

  await browser.close();
  console.log(`All screenshots in ${SHOTS_DIR}`);
}

async function smoke() {
  for (const role of ['admin', 'distributor', 'salesman']) {
    console.log(`\n--- smoke: ${role} ---`);
    await screenshot(role);
  }
}

const [,, cmd = 'screenshot', ...args] = process.argv;

if (cmd === 'screenshot') await screenshot(args[0], args[1]);
else if (cmd === 'smoke') await smoke();
else {
  console.error(`Unknown command: ${cmd}. Use: screenshot [role] | smoke`);
  process.exit(1);
}
