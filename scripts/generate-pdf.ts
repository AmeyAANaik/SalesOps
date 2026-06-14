/**
 * Generates a client-ready feature overview PDF covering all 3 roles.
 *
 * Prerequisites: app running at http://localhost:4201
 * Run: npx ts-node --project tsconfig.node.json scripts/generate-pdf.ts
 * Output: demo-video/SalesOps-Feature-Overview.pdf
 */

import { chromium, Browser, Page } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

const BASE_URL = 'http://localhost:4201';
const OUT_DIR  = path.join(__dirname, '..', 'demo-video');
const SS_DIR   = path.join(OUT_DIR, 'ss');
const VP       = { width: 1280, height: 800 };

const PAUSE = (ms: number) => new Promise(r => setTimeout(r, ms));

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
if (!fs.existsSync(SS_DIR))  fs.mkdirSync(SS_DIR,  { recursive: true });

const ngNav = async (page: Page, routePath: string, wait = 1800) => {
  await page.evaluate((rp: string) => {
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

async function login(page: Page, email: string, password: string) {
  await page.goto(`${BASE_URL}/auth/login`, { waitUntil: 'networkidle' });
  await page.waitForSelector('input[type="email"]', { timeout: 20_000 });
  await PAUSE(500);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await PAUSE(600);
  await page.click('button[type="submit"]');
  await page.waitForURL((u: URL) => !u.toString().includes('/auth/login'), { timeout: 12_000 }).catch(() => {});
  await PAUSE(1000);
}

async function screenshot(page: Page, name: string): Promise<string> {
  const p = path.join(SS_DIR, `${name}.png`);
  await page.screenshot({ path: p, clip: { x: 0, y: 0, width: 1280, height: 800 } });
  return p;
}

interface FeatureScreen {
  title: string;
  role: string;
  description: string;
  bullets: string[];
  file: string;
}

const screens: FeatureScreen[] = [];

async function captureScreens(browser: Browser) {
  // ── SALESMAN ──────────────────────────────────────────────────────────────
  {
    const page = await browser.newPage();
    await page.setViewportSize(VP);
    await login(page, 'sales@fmcg.com', 'Sales@123');

    screens.push({
      title: 'Login', role: 'All Roles',
      description: 'Secure role-based login with demo accounts for quick access during evaluation.',
      bullets: ['Email + password authentication', 'Auto-redirects to role-specific dashboard', 'Demo account quick-fill buttons'],
      file: await (async () => {
        await page.goto(`${BASE_URL}/auth/login`, { waitUntil: 'networkidle' });
        return screenshot(page, '00-login');
      })(),
    });
    await login(page, 'sales@fmcg.com', 'Sales@123');

    screens.push({
      title: 'Today — Daily Summary', role: 'Salesman',
      description: 'The salesman\'s home screen showing the full day at a glance: beat progress, targets, and key stats.',
      bullets: ['Outlet visit progress (visited / planned)', 'Revenue and collection targets for the day', 'Quick-access cards to Start Day, Beat Plan, Collections'],
      file: await (async () => { await PAUSE(800); return screenshot(page, '01-salesman-today'); })(),
    });

    await ngNav(page, '/salesman/start-day', 1500);
    screens.push({
      title: 'Start Day — Route Setup', role: 'Salesman',
      description: 'Salesman checks in for the day, selects their beat route, and grants GPS location access.',
      bullets: ['Date, route / beat and vehicle number entry', 'One-tap GPS location consent (mock check-in)', 'Notes field for daily handover remarks'],
      file: await screenshot(page, '02-salesman-start-day'),
    });

    // Submit start-day to unlock guarded routes
    await page.locator('button[type="submit"]').first().click({ force: true });
    await page.waitForURL((u: URL) => u.toString().includes('beat-plan'), { timeout: 8_000 }).catch(() => {});
    await PAUSE(800);

    screens.push({
      title: 'Beat Plan — Outlet Schedule', role: 'Salesman',
      description: 'All outlets assigned to today\'s beat, showing visit status, outstanding balance, and quick actions.',
      bullets: ['Planned outlets with visit status badges', 'Outstanding balance and credit limit per outlet', 'Tap any outlet to check in and start visit'],
      file: await screenshot(page, '03-salesman-beat-plan'),
    });

    await ngNav(page, '/salesman/outlet/out1', 2000);
    screens.push({
      title: 'Outlet Visit — Check-in & Credit', role: 'Salesman',
      description: 'Full outlet profile with real-time credit standing, recent order history, and AI-powered recommendations.',
      bullets: ['Outstanding amount, credit limit, ageing buckets', 'Last 3 orders with status and value', 'AI shelf insights and voice-note capture', 'Check-in confirmation with timestamp'],
      file: await screenshot(page, '04-salesman-outlet-visit'),
    });

    await ngNav(page, '/salesman/order/out1', 2200);
    screens.push({
      title: 'Order Booking — SKU Catalogue', role: 'Salesman',
      description: 'Full product catalogue with search, scheme badges, and a live cart showing order total before submission.',
      bullets: ['SKU list with MRP, scheme price, and stock status', 'Quantity input with live grand total calculation', 'Active trade schemes auto-applied', 'One-tap order placement with confirmation'],
      file: await screenshot(page, '05-salesman-order-booking'),
    });

    await ngNav(page, '/salesman/collections', 2000);
    screens.push({
      title: 'Collections — Payments', role: 'Salesman',
      description: 'Record cash and cheque collections against outlet outstanding, with running totals.',
      bullets: ['Outlet-wise outstanding with ageing', 'Record cash / cheque / UPI payments', 'Collection receipt reference generation', 'Running daily collection total'],
      file: await screenshot(page, '06-salesman-collections'),
    });

    await ngNav(page, '/salesman/end-day', 2000);
    screens.push({
      title: 'End Day — Day Submission', role: 'Salesman',
      description: 'Summarises the full day\'s activity before the salesman submits and closes out.',
      bullets: ['Orders placed, outlets visited, collections made', 'Productive vs non-productive call split', 'Total revenue and collection value', 'Submit triggers final sync to distributor'],
      file: await screenshot(page, '07-salesman-end-day'),
    });

    await ngNav(page, '/salesman/reports', 2000);
    screens.push({
      title: 'Reports — Target vs Achievement', role: 'Salesman',
      description: 'Compares the salesman\'s daily and monthly order value and visit targets against actuals.',
      bullets: ['Order value target vs achieved bar chart', 'Outlet visit target vs productive calls', 'Month-to-date achievement percentage', 'Daily trend with goal line overlay'],
      file: await screenshot(page, '08a-salesman-reports-target'),
    });
    await page.locator('button.tab-btn', { hasText: 'Outlet Coverage' }).first().click({ force: true });
    await PAUSE(1200);
    screens.push({
      title: 'Reports — Outlet Coverage', role: 'Salesman',
      description: 'Beat-wise outlet coverage showing which outlets were visited, missed, or non-productive.',
      bullets: ['Coverage % by beat and by day', 'Non-productive call reasons breakdown', 'Missed outlet list with last visit date', 'Productive vs total call ratio'],
      file: await screenshot(page, '08b-salesman-reports-coverage'),
    });
    await page.locator('button.tab-btn', { hasText: 'SKU Performance' }).first().click({ force: true });
    await PAUSE(1200);
    screens.push({
      title: 'Reports — SKU Performance', role: 'Salesman',
      description: 'Top-selling SKUs for the salesman with trend analysis and AI-powered insights.',
      bullets: ['Top SKUs by volume and value', 'SKU trend chart with period selector', 'AI-generated sales insight for selected SKU', 'Lines ordered per outlet breakdown'],
      file: await screenshot(page, '08c-salesman-reports-sku'),
    });

    await page.close();
  }

  // ── DISTRIBUTOR ────────────────────────────────────────────────────────────
  {
    const page = await browser.newPage();
    await page.setViewportSize(VP);
    await login(page, 'dist@fmcg.com', 'Dist@123');

    screens.push({
      title: 'Order Inbox', role: 'Distributor',
      description: 'Centralised view of all orders submitted by the sales team, filterable by status.',
      bullets: ['Pending / approved / rejected tabs', 'Order value, outlet name, and salesman name', 'Date and time of submission', 'Bulk action support'],
      file: await screenshot(page, '09-dist-order-inbox'),
    });

    await ngNav(page, '/distributor/orders/ord1', 2000);
    screens.push({
      title: 'Order Review & Approve', role: 'Distributor',
      description: 'Line-by-line order review with credit check, approve or reject with reason.',
      bullets: ['Full SKU breakdown with quantity and price', 'Outlet credit limit and outstanding overlay', 'Approve or reject with free-text reason', 'Order status updates salesman in real-time'],
      file: await screenshot(page, '10-dist-order-review'),
    });

    await ngNav(page, '/distributor/invoices', 2000);
    screens.push({
      title: 'Invoicing', role: 'Distributor',
      description: 'Generate tax invoices for approved orders and track invoice status through to delivery.',
      bullets: ['Auto-generated invoice number and date', 'GST line items per SKU', 'Invoice PDF preview and download', 'Status: generated → dispatched → delivered'],
      file: await screenshot(page, '11-dist-invoicing'),
    });

    await ngNav(page, '/distributor/dispatch', 2000);
    screens.push({
      title: 'Dispatch Management', role: 'Distributor',
      description: 'Mark invoiced orders as dispatched and track delivery status out to the field.',
      bullets: ['Vehicle and driver assignment (mock)', 'Mark as dispatched / delivered / partial', 'Delivery date and proof capture', 'Instant status reflection on salesman app'],
      file: await screenshot(page, '12-dist-dispatch'),
    });

    await ngNav(page, '/distributor/outstanding', 2000);
    screens.push({
      title: 'Outstanding Collections', role: 'Distributor',
      description: 'Full receivables ledger with ageing buckets and collection tracking.',
      bullets: ['0–30, 31–60, 60+ day ageing buckets', 'Outstanding per outlet with credit limit', 'Record distributor-level collections', 'Overdue flag triggers credit block on salesman app'],
      file: await screenshot(page, '13-dist-outstanding'),
    });

    await ngNav(page, '/distributor/reports', 2000);
    screens.push({
      title: 'Distributor Reports — Target vs Achievement', role: 'Distributor',
      description: 'Order value targets vs actuals across the distributor\'s full salesman team.',
      bullets: ['Distributor-level order value target vs achieved', 'Per-salesman achievement breakdown', 'Month-to-date and day-wise trend', 'Fill rate and rejection rate summary'],
      file: await screenshot(page, '14a-dist-reports-target'),
    });
    await page.locator('button.tab-btn', { hasText: 'Outlet Coverage' }).first().click({ force: true });
    await PAUSE(1200);
    screens.push({
      title: 'Distributor Reports — Outlet Coverage', role: 'Distributor',
      description: 'Coverage analytics across all beats served by the distributor.',
      bullets: ['Beat-wise coverage percentage', 'Productive vs non-productive ratio', 'Missed outlets with ageing flag', 'Daily coverage trend'],
      file: await screenshot(page, '14b-dist-reports-coverage'),
    });
    await page.locator('button.tab-btn', { hasText: 'SKU Performance' }).first().click({ force: true });
    await PAUSE(1200);
    screens.push({
      title: 'Distributor Reports — SKU Performance', role: 'Distributor',
      description: 'Top-moving SKUs across the distributor\'s territory with trend analysis.',
      bullets: ['Top SKUs by units dispatched and value', 'SKU trend with period selector', 'AI insight on SKU growth / decline', 'Category-level rollup'],
      file: await screenshot(page, '14c-dist-reports-sku'),
    });

    await page.close();
  }

  // ── ADMIN ──────────────────────────────────────────────────────────────────
  {
    const page = await browser.newPage();
    await page.setViewportSize(VP);
    await login(page, 'admin@fmcg.com', 'Admin@123');

    screens.push({
      title: 'Admin Dashboard', role: 'Admin',
      description: 'Executive overview of the entire operation — sales, coverage, collections, and team activity.',
      bullets: ['Total revenue, orders, and outlet coverage KPIs', 'Team activity feed (check-ins, orders placed)', 'Distributor-wise fill rate', 'Alerts: overdue accounts, low stock, missed beats'],
      file: await screenshot(page, '15-admin-dashboard'),
    });

    await ngNav(page, '/admin/masters/sku', 2000);
    screens.push({
      title: 'SKU Master', role: 'Admin',
      description: 'Central product catalogue with pricing, GST slabs, and availability flags.',
      bullets: ['Add / edit / deactivate SKUs', 'MRP, scheme price, and GST slab per SKU', 'Category, brand, and pack-size filters', 'Bulk import via CSV'],
      file: await screenshot(page, '16-admin-sku-master'),
    });

    await ngNav(page, '/admin/masters/outlets', 2000);
    screens.push({
      title: 'Outlet Master', role: 'Admin',
      description: 'Complete retailer database with credit limits, beat assignments, and contact details.',
      bullets: ['Outlet type, tier, and beat assignment', 'Credit limit and payment terms per outlet', 'GSTIN and address management', 'Activate / deactivate outlet'],
      file: await screenshot(page, '17-admin-outlet-master'),
    });

    await ngNav(page, '/admin/territory', 2000);
    screens.push({
      title: 'Territory & Beat Management', role: 'Admin',
      description: 'Define beats, assign outlets to routes, and map salesmen to territories.',
      bullets: ['Create and edit beats with outlet lists', 'Assign salesman to beat and territory', 'Beat frequency (daily / weekly) configuration', 'Coverage gap detection'],
      file: await screenshot(page, '18-admin-territory'),
    });

    await ngNav(page, '/admin/schemes', 2000);
    screens.push({
      title: 'Schemes & Trade Promotions', role: 'Admin',
      description: 'Configure and publish trade schemes — discounts, free goods, and slabs — visible to salesmen at order time.',
      bullets: ['Scheme types: flat discount, %, free goods, slab', 'Validity dates and outlet / channel targeting', 'SKU-level or category-level application', 'Scheme stacking rules and priority order'],
      file: await screenshot(page, '19-admin-schemes'),
    });

    await ngNav(page, '/admin/approvals', 2000);
    screens.push({
      title: 'Approvals & Overrides', role: 'Admin',
      description: 'Escalation queue for credit overrides, scheme exceptions, and manager-level approvals.',
      bullets: ['Credit limit override requests from field', 'Scheme exception approvals', 'Approve / reject with comment trail', 'Audit log of all approval actions'],
      file: await screenshot(page, '20-admin-approvals'),
    });

    await ngNav(page, '/admin/reports', 2000);
    screens.push({
      title: 'Admin Reports — Target vs Achievement', role: 'Admin',
      description: 'Company-wide order value and visit targets vs actuals across all distributors and salesmen.',
      bullets: ['Organisation-level revenue target vs achieved', 'Distributor and salesman drill-down', 'Month-to-date and trend view', 'Achievement heatmap by territory'],
      file: await screenshot(page, '21a-admin-reports-target'),
    });
    await page.locator('button.tab-btn', { hasText: 'Outlet Coverage' }).first().click({ force: true });
    await PAUSE(1200);
    screens.push({
      title: 'Admin Reports — Outlet Coverage', role: 'Admin',
      description: 'National outlet coverage analytics — identify under-served territories and white space.',
      bullets: ['Coverage % by region / beat / salesman', 'Zero-visit outlets with last active date', 'Non-productive call reason analysis', 'Coverage trend over 30 / 90 days'],
      file: await screenshot(page, '21b-admin-reports-coverage'),
    });
    await page.locator('button.tab-btn', { hasText: 'SKU Performance' }).first().click({ force: true });
    await PAUSE(1200);
    screens.push({
      title: 'Admin Reports — SKU Performance', role: 'Admin',
      description: 'Portfolio-wide SKU performance with AI-driven insights and trend analysis.',
      bullets: ['Top and bottom SKUs by revenue and volume', 'SKU trend chart with AI narrative', 'Category and brand level rollup', 'Distribution width (no. of outlets ordering)'],
      file: await screenshot(page, '21c-admin-reports-sku'),
    });

    await page.close();
  }
}

// ── BUILD HTML → PDF ─────────────────────────────────────────────────────────
function buildHTML(features: FeatureScreen[]): string {
  const roleColors: Record<string, string> = {
    'All Roles':   '#6366f1',
    'Salesman':    '#0ea5e9',
    'Distributor': '#f59e0b',
    'Admin':       '#10b981',
  };

  const roleGroups: Record<string, FeatureScreen[]> = {};
  for (const f of features) {
    if (!roleGroups[f.role]) roleGroups[f.role] = [];
    roleGroups[f.role].push(f);
  }

  const toBase64 = (p: string) => {
    if (!fs.existsSync(p)) return '';
    return `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;
  };

  let body = '';

  // Cover page
  body += `
  <div class="cover">
    <div class="cover-logo">SalesOps</div>
    <div class="cover-sub">FMCG Distribution Management System</div>
    <h1 class="cover-title">Product Feature Overview</h1>
    <p class="cover-desc">A comprehensive walkthrough of all features across Salesman, Distributor, and Admin roles — from order creation to delivery and analytics.</p>
    <div class="cover-date">Prepared ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
  </div>
  `;

  // Role sections
  for (const [role, items] of Object.entries(roleGroups)) {
    const color = roleColors[role] || '#334155';

    body += `
    <div class="role-section-header" style="background:${color}">
      <div class="role-section-title">${role}</div>
      <div class="role-section-count">${items.length} feature${items.length > 1 ? 's' : ''}</div>
    </div>
    `;

    for (const item of items) {
      const img = toBase64(item.file);
      body += `
      <div class="feature-page">
        <div class="feature-header" style="border-left: 5px solid ${color}">
          <div class="feature-role-badge" style="background:${color}20; color:${color}">${item.role}</div>
          <h2 class="feature-title">${item.title}</h2>
          <p class="feature-desc">${item.description}</p>
        </div>
        ${img ? `<div class="screenshot-wrap"><img class="screenshot" src="${img}" /></div>` : '<div class="screenshot-missing">Screenshot not available</div>'}
        <div class="feature-bullets">
          <div class="bullets-label">Key capabilities</div>
          <ul>
            ${item.bullets.map(b => `<li>${b}</li>`).join('')}
          </ul>
        </div>
      </div>
      `;
    }
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; background: #fff; }

  /* ── Cover ── */
  .cover {
    width: 100%; height: 100vh; min-height: 900px;
    display: flex; flex-direction: column; justify-content: center; align-items: center;
    background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%);
    color: #fff; text-align: center; padding: 60px;
    page-break-after: always;
  }
  .cover-logo { font-size: 48px; font-weight: 900; letter-spacing: -1px; color: #38bdf8; margin-bottom: 8px; }
  .cover-sub  { font-size: 18px; color: #94a3b8; margin-bottom: 60px; }
  .cover-title { font-size: 40px; font-weight: 700; margin-bottom: 20px; line-height: 1.2; }
  .cover-desc  { font-size: 17px; color: #cbd5e1; max-width: 600px; line-height: 1.7; margin-bottom: 60px; }
  .cover-date  { font-size: 14px; color: #64748b; }

  /* ── Role section header ── */
  .role-section-header {
    page-break-before: always;
    width: 100%; padding: 60px; color: #fff;
    display: flex; align-items: center; justify-content: space-between;
    min-height: 200px;
  }
  .role-section-title { font-size: 36px; font-weight: 800; }
  .role-section-count { font-size: 16px; opacity: 0.8; }

  /* ── Feature page ── */
  .feature-page {
    page-break-before: always;
    padding: 40px 48px; display: flex; flex-direction: column; gap: 24px;
  }
  .feature-header { padding-left: 20px; }
  .feature-role-badge {
    display: inline-block; font-size: 12px; font-weight: 700;
    padding: 4px 12px; border-radius: 20px; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px;
  }
  .feature-title { font-size: 28px; font-weight: 700; margin-bottom: 10px; color: #0f172a; }
  .feature-desc  { font-size: 15px; color: #475569; line-height: 1.65; }

  .screenshot-wrap { border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
  .screenshot { width: 100%; display: block; }
  .screenshot-missing { background: #f1f5f9; height: 200px; display: flex; align-items: center; justify-content: center; color: #94a3b8; border-radius: 10px; }

  .feature-bullets { background: #f8fafc; border-radius: 10px; padding: 20px 24px; }
  .bullets-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b; margin-bottom: 12px; }
  .feature-bullets ul { padding-left: 20px; }
  .feature-bullets li { font-size: 14px; color: #334155; line-height: 1.7; }
</style>
</head>
<body>${body}</body>
</html>`;
}

(async () => {
  console.log('Capturing screenshots...');
  const browser: Browser = await chromium.launch({ headless: true });
  await captureScreens(browser);
  console.log(`\nCaptured ${screens.length} screens`);

  console.log('\nGenerating PDF...');
  const htmlPath = path.join(OUT_DIR, '_feature-overview.html');
  fs.writeFileSync(htmlPath, buildHTML(screens));

  const pdfPage = await browser.newPage();
  await pdfPage.goto(`file://${htmlPath}`, { waitUntil: 'networkidle' });
  await PAUSE(1000);

  const pdfPath = path.join(OUT_DIR, 'SalesOps-Feature-Overview.pdf');
  await pdfPage.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' },
  });

  fs.unlinkSync(htmlPath);
  await browser.close();

  const sizeMb = (fs.statSync(pdfPath).size / 1024 / 1024).toFixed(1);
  console.log(`\n✓  PDF saved → ${pdfPath} (${sizeMb} MB)`);
  console.log(`   ${screens.length} pages covering ${Object.keys(screens.reduce((a, s) => ({ ...a, [s.role]: 1 }), {})).length} roles`);
})();
