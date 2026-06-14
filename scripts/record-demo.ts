/**
 * Feature demo recorder — records a full walkthrough of all 3 roles as WebM videos.
 *
 * Prerequisites: app running at http://localhost:4201
 * Run: npx ts-node --project tsconfig.node.json scripts/record-demo.ts
 * Output: demo-video/{salesman,distributor,admin}-demo.webm
 */

import { chromium, Browser, BrowserContext, Page } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

const BASE_URL = 'http://localhost:4201';
const OUT_DIR  = path.join(__dirname, '..', 'demo-video');
const VP       = { width: 1280, height: 800 };

const PAUSE = (ms: number) => new Promise(r => setTimeout(r, ms));

// Floating section label overlay visible in the recording
const SECTION = async (page: Page, label: string) => {
  console.log(`\n▶  ${label}`);
  await page.evaluate((l) => {
    document.getElementById('__demo_label__')?.remove();
    const el = document.createElement('div');
    el.id = '__demo_label__';
    el.textContent = l;
    Object.assign(el.style, {
      position: 'fixed', top: '16px', left: '50%', transform: 'translateX(-50%)',
      background: 'rgba(15,23,42,0.88)', color: '#fff', padding: '10px 26px',
      borderRadius: '28px', fontSize: '16px', fontWeight: '700',
      fontFamily: 'system-ui, sans-serif', zIndex: '999999', pointerEvents: 'none',
      boxShadow: '0 4px 16px rgba(0,0,0,0.35)',
    });
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }, label);
  await PAUSE(600);
};

// Force-click bypasses fixed sidebar pointer-event interception
const fClick = async (page: Page, selector: string) => {
  const loc = page.locator(selector).first();
  if (await loc.count() > 0) await loc.click({ force: true });
};

// Navigate using Angular's router (no page reload — preserves MockStore state)
const ngNav = async (page: Page, routePath: string, wait = 1800) => {
  await page.evaluate((rp) => {
    const ng = (window as any).ng;
    let router: any = null;
    document.querySelectorAll('*').forEach((el: Element) => {
      try {
        const ctx = ng?.getContext(el);
        if (ctx && (ctx as any).router?.navigate) router = (ctx as any).router;
      } catch {}
    });
    if (router) router.navigate([rp]);
  }, routePath);
  await PAUSE(wait);
};

const scroll = async (page: Page, y = 300, ms = 900) => {
  await page.evaluate((n) => window.scrollBy(0, n), y);
  await PAUSE(ms);
};

async function login(page: Page, email: string, password: string) {
  await page.goto(`${BASE_URL}/auth/login`, { waitUntil: 'networkidle' });
  await page.waitForSelector('input[type="email"]', { timeout: 30_000 });
  await PAUSE(700);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await PAUSE(900);
  await page.click('button[type="submit"]');
  await page.waitForURL((u: URL) => !u.toString().includes('/auth/login'), { timeout: 15_000 }).catch(() => {});
  await PAUSE(1200);
}

// ─── SALESMAN ───────────────────────────────────────────────────────────────
async function recordSalesman(ctx: BrowserContext) {
  const page = await ctx.newPage();
  await page.setViewportSize(VP);

  await SECTION(page, '🔐 Login — Salesman');
  await login(page, 'sales@fmcg.com', 'Sales@123');

  await SECTION(page, '🏠 Today — Daily Summary & KPIs');
  await scroll(page, 350);

  await SECTION(page, '📅 Start Day — Route & Location Setup');
  await ngNav(page, '/salesman/start-day', 1500);
  await scroll(page, 200);
  await PAUSE(600);
  // Submit the form — this sets dayPlan.status = in_progress in MockStore
  await fClick(page, 'button[type="submit"]');
  // Wait for Angular to navigate to beat-plan (means start-day succeeded)
  await page.waitForURL((u: URL) => u.toString().includes('beat-plan'), { timeout: 10_000 }).catch(() => {});
  await PAUSE(1000);

  await SECTION(page, '🗺️ Beat Plan — Outlet Schedule for Today');
  await scroll(page, 400);

  await SECTION(page, '🏪 Outlet Visit — Check-in, Credit & History');
  // Angular router nav — preserves in-memory MockStore, guard sees in_progress
  await ngNav(page, '/salesman/outlet/out1', 2000);
  await scroll(page, 300);
  await PAUSE(600);
  await scroll(page, 300);

  await SECTION(page, '📦 Order Booking — SKU Catalogue & Cart');
  await ngNav(page, '/salesman/order/out1', 2200);
  const inputs = page.locator('input[type="number"]');
  const cnt = await inputs.count();
  if (cnt > 0) { await inputs.first().fill('5'); await PAUSE(500); }
  if (cnt > 1) { await inputs.nth(1).fill('3'); await PAUSE(500); }
  if (cnt > 2) { await inputs.nth(2).fill('2'); await PAUSE(400); }
  await scroll(page, 400);
  await PAUSE(600);
  await fClick(page, 'button[type="submit"], button.btn-primary');
  await PAUSE(2000);

  await SECTION(page, '💵 Collections — Record Outstanding Payments');
  await ngNav(page, '/salesman/collections', 2000);
  await scroll(page, 300);

  await SECTION(page, '🔚 End Day — Summary & Day Submission');
  await ngNav(page, '/salesman/end-day', 2000);
  await scroll(page, 350);

  await SECTION(page, '📊 Reports — Target vs Achievement');
  await ngNav(page, '/salesman/reports', 2000);
  await scroll(page, 300);
  await SECTION(page, '📊 Reports — Outlet Coverage');
  await page.locator('button.tab-btn', { hasText: 'Outlet Coverage' }).first().click({ force: true });
  await PAUSE(1500);
  await scroll(page, 300);
  await SECTION(page, '📊 Reports — SKU Performance');
  await page.locator('button.tab-btn', { hasText: 'SKU Performance' }).first().click({ force: true });
  await PAUSE(1500);
  await scroll(page, 300);

  await PAUSE(1500);
  await page.close();
}

// ─── DISTRIBUTOR ─────────────────────────────────────────────────────────────
async function recordDistributor(ctx: BrowserContext) {
  const page = await ctx.newPage();
  await page.setViewportSize(VP);

  await SECTION(page, '🔐 Login — Distributor');
  await login(page, 'dist@fmcg.com', 'Dist@123');

  await SECTION(page, '📥 Order Inbox — Pending Orders from Salesmen');
  await scroll(page, 300);

  await SECTION(page, '🔍 Order Review — Line Items, Credit Check & Approve');
  await ngNav(page, '/distributor/orders/ord1', 2000);
  await scroll(page, 300);
  await PAUSE(600);
  await fClick(page, '.btn-success');
  await PAUSE(1500);
  await scroll(page, 300);

  await SECTION(page, '🧾 Invoicing — Generate Invoice for Approved Orders');
  await ngNav(page, '/distributor/invoices', 2000);
  await scroll(page, 300);

  await SECTION(page, '🚚 Dispatch — Mark Orders Out for Delivery');
  await ngNav(page, '/distributor/dispatch', 2000);
  await scroll(page, 300);

  await SECTION(page, '💳 Outstanding — Ageing & Collection Tracking');
  await ngNav(page, '/distributor/outstanding', 2000);
  await scroll(page, 300);

  await SECTION(page, '📊 Distributor Reports — Target vs Achievement');
  await ngNav(page, '/distributor/reports', 2000);
  await scroll(page, 300);
  await SECTION(page, '📊 Distributor Reports — Outlet Coverage');
  await page.locator('button.tab-btn', { hasText: 'Outlet Coverage' }).first().click({ force: true });
  await PAUSE(1500);
  await scroll(page, 300);
  await SECTION(page, '📊 Distributor Reports — SKU Performance');
  await page.locator('button.tab-btn', { hasText: 'SKU Performance' }).first().click({ force: true });
  await PAUSE(1500);
  await scroll(page, 300);

  await PAUSE(1500);
  await page.close();
}

// ─── ADMIN ───────────────────────────────────────────────────────────────────
async function recordAdmin(ctx: BrowserContext) {
  const page = await ctx.newPage();
  await page.setViewportSize(VP);

  await SECTION(page, '🔐 Login — Admin');
  await login(page, 'admin@fmcg.com', 'Admin@123');

  await SECTION(page, '📊 Admin Dashboard — KPIs & Team Performance');
  await scroll(page, 400);

  await SECTION(page, '📦 SKU Master — Product Catalogue Management');
  await ngNav(page, '/admin/masters/sku', 2000);
  await scroll(page, 300);

  await SECTION(page, '🏪 Outlet Master — Retailer Database');
  await ngNav(page, '/admin/masters/outlets', 2000);
  await scroll(page, 300);

  await SECTION(page, '🗺️ Territory — Beat & Route Management');
  await ngNav(page, '/admin/territory', 2000);
  await scroll(page, 300);

  await SECTION(page, '🎁 Schemes — Promotions & Trade Offers');
  await ngNav(page, '/admin/schemes', 2000);
  await scroll(page, 400);

  await SECTION(page, '✅ Approvals — Override & Escalation Queue');
  await ngNav(page, '/admin/approvals', 2000);
  await scroll(page, 300);

  await SECTION(page, '📈 Admin Reports — Target vs Achievement');
  await ngNav(page, '/admin/reports', 2000);
  await scroll(page, 300);
  await SECTION(page, '📈 Admin Reports — Outlet Coverage');
  await page.locator('button.tab-btn', { hasText: 'Outlet Coverage' }).first().click({ force: true });
  await PAUSE(1500);
  await scroll(page, 300);
  await SECTION(page, '📈 Admin Reports — SKU Performance');
  await page.locator('button.tab-btn', { hasText: 'SKU Performance' }).first().click({ force: true });
  await PAUSE(1500);
  await scroll(page, 300);

  await PAUSE(1500);
  await page.close();
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
(async () => {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  const browser: Browser = await chromium.launch({ headless: false, slowMo: 40 });

  const roles: Array<{ name: string; fn: (ctx: BrowserContext) => Promise<void> }> = [
    { name: 'salesman',    fn: recordSalesman },
    { name: 'distributor', fn: recordDistributor },
    { name: 'admin',       fn: recordAdmin },
  ];

  for (const { name, fn } of roles) {
    console.log(`\n════════════════════════════════\nRecording: ${name.toUpperCase()}\n════════════════════════════════`);

    const videoDir = path.join(OUT_DIR, name);
    if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir, { recursive: true });

    const ctx = await browser.newContext({
      recordVideo: { dir: videoDir, size: VP },
    });

    await fn(ctx);
    await ctx.close();

    const files = fs.readdirSync(videoDir).filter(f => f.endsWith('.webm'));
    if (files.length > 0) {
      const src = path.join(videoDir, files[0]);
      const dst = path.join(OUT_DIR, `${name}-demo.webm`);
      if (fs.existsSync(dst)) fs.unlinkSync(dst);
      fs.renameSync(src, dst);
      console.log(`  ✓  Saved → ${dst}`);
    }
  }

  await browser.close();

  console.log(`
╔══════════════════════════════════════════════════════════╗
║  Recording complete!                                     ║
║  Files in demo-video/:                                   ║
║    salesman-demo.webm                                    ║
║    distributor-demo.webm                                 ║
║    admin-demo.webm                                       ║
╚══════════════════════════════════════════════════════════╝
`);
})();
