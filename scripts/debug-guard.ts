import { chromium, Response } from 'playwright';

(async () => {
  const b = await chromium.launch({ headless: true });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();

  p.on('response', async (r: Response) => {
    if (r.url().includes('day-plan')) {
      try { console.log('day-plan response:', JSON.stringify(await r.json())); } catch {}
    }
  });

  await p.goto('http://localhost:4201/auth/login', { waitUntil: 'networkidle' });
  await p.fill('input[type="email"]', 'sales@fmcg.com');
  await p.fill('input[type="password"]', 'Sales@123');
  await p.click('button[type="submit"]');
  await p.waitForTimeout(2000);

  await p.goto('http://localhost:4201/salesman/start-day', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(500);
  await p.locator('button[type="submit"]').first().click({ force: true });
  await p.waitForTimeout(2500);
  console.log('After start-day:', p.url());

  await p.goto('http://localhost:4201/salesman/outlet/out1', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  console.log('Outlet landed:', p.url());

  await b.close();
})();
