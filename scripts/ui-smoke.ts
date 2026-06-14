import { chromium, Page } from 'playwright';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4200';

async function ngNav(page: Page, routePath: string, waitMs = 1200): Promise<void> {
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
    else (window as any).location.href = rp;
  }, routePath);
  await page.waitForTimeout(waitMs);
}

async function expectUrlIncludes(page: Page, needle: string, label: string): Promise<void> {
  const url = page.url();
  if (!url.includes(needle)) {
    throw new Error(`${label}: expected URL to include "${needle}", got "${url}"`);
  }
}

async function login(page: Page, email: string, password: string): Promise<void> {
  await page.goto(`${BASE_URL}/auth/login`, { waitUntil: 'networkidle' });
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1200);
}

async function resetSession(page: Page): Promise<void> {
  await page.evaluate(() => sessionStorage.clear());
}

async function assertBrandName(page: Page, expected: string): Promise<void> {
  const sidebarBrand = page.locator('.sidebar .sidebar-brand .brand-name');
  if (await sidebarBrand.count()) {
    const text = (await sidebarBrand.first().innerText()).trim();
    if (text !== expected) throw new Error(`Sidebar brand mismatch: expected "${expected}", got "${text}"`);
  }

  await page.goto(`${BASE_URL}/auth/login`, { waitUntil: 'networkidle' });
  const loginBrand = (await page.locator('.login-page .brand-title').first().innerText()).trim();
  if (loginBrand !== expected) throw new Error(`Login brand mismatch: expected "${expected}", got "${loginBrand}"`);
}

async function adminFlow(page: Page, companyName: string): Promise<void> {
  await login(page, 'admin@fmcg.com', 'Admin@123');
  await ngNav(page, '/admin/dashboard', 1500);
  await expectUrlIncludes(page, '/admin/', 'Admin login');

  await ngNav(page, '/admin/settings', 1500);
  await expectUrlIncludes(page, '/admin/settings', 'Admin settings');

  await page.fill('input[formcontrolname="name"]', companyName);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(800);

  // brand should update immediately (and persist via localStorage)
  await ngNav(page, '/admin/dashboard', 1200);
  await assertBrandName(page, companyName);

  await resetSession(page);
}

async function distributorFlow(page: Page): Promise<void> {
  await login(page, 'dist@fmcg.com', 'Dist@123');

  await ngNav(page, '/distributor/orders', 1500);
  await expectUrlIncludes(page, '/distributor/orders', 'Distributor orders');

  await ngNav(page, '/distributor/invoices', 1500);
  await expectUrlIncludes(page, '/distributor/invoices', 'Distributor invoices');

  await ngNav(page, '/distributor/dispatch', 1500);
  await expectUrlIncludes(page, '/distributor/dispatch', 'Distributor dispatch');

  await ngNav(page, '/distributor/outstanding', 1500);
  await expectUrlIncludes(page, '/distributor/outstanding', 'Distributor outstanding');

  await ngNav(page, '/distributor/reports', 1500);
  await expectUrlIncludes(page, '/distributor/reports', 'Distributor reports');

  await resetSession(page);
}

async function salesmanFlow(page: Page): Promise<void> {
  await login(page, 'sales@fmcg.com', 'Sales@123');

  await ngNav(page, '/salesman/today', 1500);
  await expectUrlIncludes(page, '/salesman/today', 'Salesman today');

  // Start day to satisfy DayStatusGuard for outlet/order/collections/end-day
  await ngNav(page, '/salesman/start-day', 1500);
  await page.locator('button[type="submit"]').first().click({ force: true });
  await page.waitForTimeout(800);
  await expectUrlIncludes(page, '/salesman/beat-plan', 'Salesman start-day redirect');

  await ngNav(page, '/salesman/beat-plan', 2000);
  await expectUrlIncludes(page, '/salesman/beat-plan', 'Salesman beat plan');

  await ngNav(page, '/salesman/outlet/out1', 2000);
  await expectUrlIncludes(page, '/salesman/outlet/', 'Salesman outlet');

  await ngNav(page, '/salesman/order/out1', 2000);
  await expectUrlIncludes(page, '/salesman/order/', 'Salesman order booking');

  await ngNav(page, '/salesman/collections', 2000);
  await expectUrlIncludes(page, '/salesman/collections', 'Salesman collections');

  await ngNav(page, '/salesman/end-day', 2000);
  await expectUrlIncludes(page, '/salesman/end-day', 'Salesman end day');

  await ngNav(page, '/salesman/reports', 2000);
  await expectUrlIncludes(page, '/salesman/reports', 'Salesman reports');

  await resetSession(page);
}

(async () => {
  const companyName = process.env.COMPANY_NAME || 'Sidhvinaya';

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await ctx.newPage();

  console.log(`UI smoke starting: BASE_URL=${BASE_URL}`);

  try {
    await adminFlow(page, companyName);
    console.log('✓ Admin flow + company name update');

    await distributorFlow(page);
    console.log('✓ Distributor flow');

    await salesmanFlow(page);
    console.log('✓ Salesman flow');

    // Final assertion: brand persists to login (localStorage)
    await assertBrandName(page, companyName);
    console.log('✓ Company name persists');

    console.log('UI smoke: PASS');
  } finally {
    await browser.close();
  }
})();
