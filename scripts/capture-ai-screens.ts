/**
 * Captures targeted screenshots of AI, voice, and tracking features
 * for the story video deep-dive section.
 */

import { chromium, Page } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

const BASE = 'http://localhost:4201';
const OUT  = path.join(__dirname, '..', 'demo-video', 'ss');
const VP   = { width: 1280, height: 800 };

const PAUSE = (ms: number) => new Promise(r => setTimeout(r, ms));

const ngNav = async (page: Page, route: string, wait = 1800) => {
  await page.evaluate((r: string) => {
    const ng = (window as any).ng;
    let router: any = null;
    document.querySelectorAll('*').forEach((el: Element) => {
      try { const c = ng?.getContext(el); if (c && (c as any).router?.navigate) router = (c as any).router; } catch {}
    });
    if (router) router.navigate([r]);
  }, route);
  await PAUSE(wait);
};

const fClick = async (page: Page, selector: string, wait = 800) => {
  const loc = page.locator(selector).first();
  if (await loc.count() > 0) { await loc.click({ force: true }); await PAUSE(wait); }
};

async function ss(page: Page, name: string) {
  const p = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: p });
  console.log(`  ✓ ${name}.png`);
  return p;
}

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 30 });
  const ctx     = await browser.newContext({ viewport: VP });
  const page    = await ctx.newPage();

  // ── Login as salesman
  await page.goto(`${BASE}/auth/login`, { waitUntil: 'networkidle' });
  await page.fill('input[type="email"]', 'sales@fmcg.com');
  await page.fill('input[type="password"]', 'Sales@123');
  await page.click('button[type="submit"]');
  await page.waitForURL((u: URL) => !u.toString().includes('/auth/login'), { timeout: 12_000 }).catch(() => {});
  await PAUSE(1000);

  // Start day
  await ngNav(page, '/salesman/start-day', 1500);
  await page.locator('button[type="submit"]').first().click({ force: true });
  await page.waitForURL((u: URL) => u.toString().includes('beat-plan'), { timeout: 8_000 }).catch(() => {});
  await PAUSE(800);

  // ── 1. Beat Plan — Smart Route (sorted nearest-first)
  await ngNav(page, '/salesman/beat-plan', 1800);
  // Scroll to show route order
  await page.evaluate(() => window.scrollBy(0, 200));
  await PAUSE(600);
  await ss(page, 'ai-01-smart-route');

  // ── 2. GPS Check-in UI (check-in bar visible before check-in)
  await ngNav(page, '/salesman/outlet/out1', 2000);
  await ss(page, 'ai-02-gps-checkin');

  // ── 3. Outlet Visit — Insights tab (analytics summary)
  await fClick(page, 'button.tab-btn:has-text("Insights")', 1500);
  await ss(page, 'ai-03-insights-tab');

  // ── 4. Outlet Visit — Insights tab with Recommendations enabled
  await fClick(page, 'input[type="checkbox"]', 1200);
  await PAUSE(1200);
  await ss(page, 'ai-04-recommendations');

  // ── 5. Shelf / Market tab — voice + photo capture
  await fClick(page, 'button.tab-btn:has-text("Shelf")', 1500);
  await ss(page, 'ai-05-shelf-tab');

  // ── 6. Voice button active state — simulate listening UI
  await page.evaluate(() => {
    // Manually set listening state on component for screenshot
    const ng = (window as any).ng;
    document.querySelectorAll('*').forEach((el: Element) => {
      try {
        const c = ng?.getContext(el);
        if (c && 'listeningTarget' in c) { (c as any).listeningTarget = 'shelf'; }
      } catch {}
    });
    // Also inject some interim transcript text
    const textarea = document.querySelector('textarea');
    if (textarea) {
      textarea.value = 'Good shelf visibility, Maggi noodles out of stock…';
      textarea.dispatchEvent(new Event('input'));
    }
  });
  await PAUSE(800);
  await ss(page, 'ai-06-voice-listening');

  // ── 7. AI Note Generation — inject suggestion state
  await page.evaluate(() => {
    const ng = (window as any).ng;
    document.querySelectorAll('*').forEach((el: Element) => {
      try {
        const c = ng?.getContext(el);
        if (c && 'aiSuggestion' in c) {
          (c as any).listeningTarget = null;
          (c as any).aiSuggestion = {
            target: 'shelf',
            text: '- Maggi noodles out of stock — recommend 2 cases next order\n- Good shelf visibility for Sunfeast biscuits\n- Competitor Yippee noodles well-stocked — push differentiation\n- Capture competitor brands + shelf visibility\n- Plan next order based on shelf + demand',
          };
          if ((c as any).cdr) (c as any).cdr.detectChanges();
        }
      } catch {}
    });
  });
  await PAUSE(1000);
  await ss(page, 'ai-07-ai-generated-notes');

  // ── 8. No-order reason with voice (switch to no-order panel)
  await page.evaluate(() => {
    const ng = (window as any).ng;
    document.querySelectorAll('*').forEach((el: Element) => {
      try {
        const c = ng?.getContext(el);
        if (c && 'showNoOrderForm' in c) {
          (c as any).aiSuggestion = null;
          (c as any).showNoOrderForm = true;
          (c as any).noOrderReason = 'outlet_closed';
          (c as any).noOrderNotes = 'Owner said outlet will reopen after renovation. Visit again in 2 weeks.';
          if ((c as any).cdr) (c as any).cdr.detectChanges();
        }
      } catch {}
    });
  });
  await PAUSE(1000);
  // Scroll to show no-order form
  await page.evaluate(() => window.scrollBy(0, 400));
  await PAUSE(600);
  await ss(page, 'ai-08-no-order-voice');

  // ── 9. Reports — AI SKU insight (click SKU Performance tab then generate)
  await ngNav(page, '/salesman/reports', 2000);
  await fClick(page, 'button.tab-btn:has-text("SKU Performance")', 1500);
  await ss(page, 'ai-09-sku-report-tab');

  // Trigger AI insight generation
  await fClick(page, 'button:has-text("Generate AI Insight"), .btn-primary:has-text("AI")', 2500);
  await ss(page, 'ai-10-sku-ai-insight');

  await ctx.close();
  await browser.close();
  console.log('\nAll AI feature screenshots captured.');
})();
