import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

const BASE = 'http://localhost:4201';
const OUT  = path.join(__dirname, '..', 'demo-video', 'screenshots');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

const ngNav = async (page: any, routePath: string, wait = 1800) => {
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
  await new Promise(r => setTimeout(r, wait));
};

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();

  await page.goto(`${BASE}/auth/login`, { waitUntil: 'networkidle' });
  await page.fill('input[type="email"]', 'sales@fmcg.com');
  await page.fill('input[type="password"]', 'Sales@123');
  await page.click('button[type="submit"]');
  await page.waitForURL((u: URL) => !u.toString().includes('/auth/login'), { timeout: 10_000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 1000));
  console.log('After login:', page.url());

  // Submit start-day to set dayPlan in_progress in MockStore
  await ngNav(page, '/salesman/start-day', 1500);
  await page.locator('button[type="submit"]').first().click({ force: true });
  await page.waitForURL((u: URL) => u.toString().includes('beat-plan'), { timeout: 8000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 800));
  console.log('After start-day:', page.url());

  const screens: [string, string, string][] = [
    ['/salesman/today',       'salesman-today',        'today'],
    ['/salesman/beat-plan',   'salesman-beat-plan',    'beat-plan'],
    ['/salesman/outlet/out1', 'salesman-outlet-visit', 'outlet'],
    ['/salesman/order/out1',  'salesman-order-booking','order'],
    ['/salesman/collections', 'salesman-collections',  'collections'],
    ['/salesman/end-day',     'salesman-end-day',      'end-day'],
    ['/salesman/reports',     'salesman-reports',      'reports'],
  ];

  for (const [route, name, check] of screens) {
    await ngNav(page, route, 2000);
    const dest = path.join(OUT, `${name}.png`);
    await page.screenshot({ path: dest });
    const url = page.url();
    const ok = url.includes(check) ? '✓' : '✗ REDIRECTED to ' + url;
    console.log(`${ok}  ${name}`);
  }

  await browser.close();
  console.log(`\nDone. Screenshots: ${OUT}`);
})();
