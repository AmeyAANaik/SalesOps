/**
 * Builds a product story video for FMCG leadership audience.
 * Structure: Problem → Solution → Feature walkthrough → Call to action
 *
 * Run: npx ts-node --project tsconfig.node.json scripts/build-story-video.ts
 * Output: demo-video/SalesOps-Story.mp4
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { chromium } from 'playwright';

const OUT   = path.join(__dirname, '..', 'demo-video');
const TMP   = path.join(OUT, '_story_tmp');
const SS    = path.join(OUT, 'ss');
const W = 1280, H = 720;

if (!fs.existsSync(TMP)) fs.mkdirSync(TMP, { recursive: true });

const ff = (cmd: string) => execSync(`ffmpeg -y ${cmd}`, { stdio: ['ignore', 'pipe', 'pipe'] });

// ─── SLIDE DEFINITIONS ───────────────────────────────────────────────────────

interface Slide {
  id: string;
  type: 'title' | 'problem' | 'solution' | 'feature' | 'cta';
  bg: string;           // CSS hex background
  accent: string;       // accent colour
  eyebrow?: string;     // small label above heading
  heading: string;
  sub?: string;
  bullets?: string[];
  screenshot?: string;  // path to screenshot file
  duration: number;     // seconds
}

const SLIDES: Slide[] = [
  // ── OPENING TITLE
  {
    id: '00-title', type: 'title', duration: 4,
    bg: '#0f172a', accent: '#38bdf8',
    heading: 'SalesOps',
    sub: 'FMCG Distribution Management System',
  },

  // ── PROBLEM SECTION
  {
    id: '01-prob-intro', type: 'problem', duration: 4,
    bg: '#1e1b4b', accent: '#f87171',
    eyebrow: 'THE CHALLENGE',
    heading: 'FMCG field sales is\nstill running on paper',
    sub: 'Every day, thousands of salesmen manage routes, orders,\nand collections with notebooks and WhatsApp.',
  },
  {
    id: '02-prob-1', type: 'problem', duration: 4,
    bg: '#1e1b4b', accent: '#f87171',
    eyebrow: 'PROBLEM 1',
    heading: 'Manual order taking\ncauses errors & delays',
    bullets: [
      '❌  Orders written on paper, re-entered at office',
      '❌  Wrong SKU / qty errors reach distributor',
      '❌  4–6 hour lag before distributor sees the order',
      '❌  No audit trail — disputes with no evidence',
    ],
  },
  {
    id: '03-prob-2', type: 'problem', duration: 4,
    bg: '#1e1b4b', accent: '#f87171',
    eyebrow: 'PROBLEM 2',
    heading: 'Zero real-time visibility\nfor management',
    bullets: [
      '❌  Managers learn about missed beats next morning',
      '❌  No GPS or check-in proof of outlet visits',
      '❌  Cannot track daily revenue in real time',
      '❌  Beat coverage gaps go undetected for weeks',
    ],
  },
  {
    id: '04-prob-3', type: 'problem', duration: 4,
    bg: '#1e1b4b', accent: '#f87171',
    eyebrow: 'PROBLEM 3',
    heading: 'Credit & collections\nmanaged in silos',
    bullets: [
      '❌  Salesman unaware of outlet credit status at order time',
      '❌  Orders placed despite overdue outstanding',
      '❌  Collections recorded in separate ledgers',
      '❌  Distributor has no live ageing report',
    ],
  },
  {
    id: '05-prob-4', type: 'problem', duration: 4,
    bg: '#1e1b4b', accent: '#f87171',
    eyebrow: 'PROBLEM 4',
    heading: 'Disconnected supply chain\nfrom order to delivery',
    bullets: [
      '❌  Orders, invoicing, dispatch run in separate tools',
      '❌  No single view of order status for anyone',
      '❌  Partial deliveries not tracked back to salesman',
      '❌  Schemes and pricing not enforced at point of sale',
    ],
  },

  // ── SOLUTION BRIDGE
  {
    id: '06-solution-bridge', type: 'solution', duration: 4,
    bg: '#0c4a6e', accent: '#38bdf8',
    eyebrow: 'THE SOLUTION',
    heading: 'One platform.\nThree roles.\nEnd-to-end visibility.',
    sub: 'SalesOps connects salesman → distributor → admin\nin a single real-time digital workflow.',
  },

  // ── SALESMAN FEATURES
  {
    id: '07-feat-today', type: 'feature', duration: 4,
    bg: '#0f172a', accent: '#0ea5e9',
    eyebrow: 'SALESMAN',
    heading: 'Today Dashboard',
    sub: 'Every salesman starts the day with a clear view of targets,\nbeat plan, and pending tasks.',
    screenshot: path.join(SS, '01-salesman-today.png'),
    bullets: ['✅  Daily targets and achievement %', '✅  Beat progress at a glance'],
  },
  {
    id: '08-feat-beat', type: 'feature', duration: 4,
    bg: '#0f172a', accent: '#0ea5e9',
    eyebrow: 'SALESMAN',
    heading: 'Beat Plan & Outlet Visit',
    sub: 'GPS-confirmed check-ins, credit standing shown before order,\nno more orders on overdue accounts.',
    screenshot: path.join(SS, '04-salesman-outlet-visit.png'),
    bullets: ['✅  Real-time credit limit & outstanding', '✅  Last orders and collection history'],
  },
  {
    id: '09-feat-order', type: 'feature', duration: 4,
    bg: '#0f172a', accent: '#0ea5e9',
    eyebrow: 'SALESMAN',
    heading: 'Digital Order Booking',
    sub: 'Full SKU catalogue with live scheme prices.\nOrders reach distributor instantly — no re-entry.',
    screenshot: path.join(SS, '05-salesman-order-booking.png'),
    bullets: ['✅  Schemes auto-applied at order time', '✅  Instant delivery to distributor inbox'],
  },
  {
    id: '10-feat-collections', type: 'feature', duration: 4,
    bg: '#0f172a', accent: '#0ea5e9',
    eyebrow: 'SALESMAN',
    heading: 'In-field Collections',
    sub: 'Record cash and cheque payments against outlet outstanding\ndirectly in the field.',
    screenshot: path.join(SS, '06-salesman-collections.png'),
    bullets: ['✅  Running daily collection total', '✅  Receipt reference auto-generated'],
  },

  // ── DISTRIBUTOR FEATURES
  {
    id: '11-feat-inbox', type: 'feature', duration: 4,
    bg: '#0f172a', accent: '#f59e0b',
    eyebrow: 'DISTRIBUTOR',
    heading: 'Order Inbox & Approval',
    sub: 'Every salesman order arrives instantly with full line-item detail\nand credit check — approve in one tap.',
    screenshot: path.join(SS, '10-dist-order-review.png'),
    bullets: ['✅  Credit block enforced automatically', '✅  Approve / reject with reason trail'],
  },
  {
    id: '12-feat-dispatch', type: 'feature', duration: 4,
    bg: '#0f172a', accent: '#f59e0b',
    eyebrow: 'DISTRIBUTOR',
    heading: 'Invoice → Dispatch → Delivered',
    sub: 'Complete order fulfilment workflow from invoice generation\nto dispatch and delivery confirmation.',
    screenshot: path.join(SS, '12-dist-dispatch.png'),
    bullets: ['✅  Auto-generated GST invoices', '✅  Delivery status syncs to salesman app'],
  },
  {
    id: '13-feat-outstanding', type: 'feature', duration: 4,
    bg: '#0f172a', accent: '#f59e0b',
    eyebrow: 'DISTRIBUTOR',
    heading: 'Live Outstanding & Ageing',
    sub: 'Real-time receivables ledger with 0–30, 31–60, 60+ day\nageing — overdue triggers automatic credit block.',
    screenshot: path.join(SS, '13-dist-outstanding.png'),
    bullets: ['✅  Ageing buckets per outlet', '✅  Credit block auto-applied on overdue'],
  },

  // ── ADMIN FEATURES
  {
    id: '14-feat-dashboard', type: 'feature', duration: 4,
    bg: '#0f172a', accent: '#10b981',
    eyebrow: 'ADMIN / MANAGEMENT',
    heading: 'Real-time Command Centre',
    sub: 'Live KPIs, team activity, and alerts — all in one dashboard.\nNo more waiting for end-of-day reports.',
    screenshot: path.join(SS, '15-admin-dashboard.png'),
    bullets: ['✅  Live revenue, coverage and collection KPIs', '✅  Alerts on missed beats and overdue accounts'],
  },
  {
    id: '15-feat-reports', type: 'feature', duration: 4,
    bg: '#0f172a', accent: '#10b981',
    eyebrow: 'ADMIN / MANAGEMENT',
    heading: 'Full Business Analytics',
    sub: 'Target vs achievement, outlet coverage heatmaps, and\nSKU performance with AI-powered insights.',
    screenshot: path.join(SS, '21a-admin-reports-target.png'),
    bullets: ['✅  Drill-down from org → territory → salesman', '✅  AI narrative on SKU trends'],
  },
  {
    id: '16-feat-schemes', type: 'feature', duration: 4,
    bg: '#0f172a', accent: '#10b981',
    eyebrow: 'ADMIN / MANAGEMENT',
    heading: 'Schemes, Territory & Masters',
    sub: 'Centrally manage trade promotions, beat routes, SKUs, and\noutlet credit limits — changes go live instantly.',
    screenshot: path.join(SS, '19-admin-schemes.png'),
    bullets: ['✅  Scheme auto-applies at point of sale', '✅  Beat / route changes reflect immediately'],
  },

  // ── AI & SMART FEATURES DEEP-DIVE
  {
    id: 'ai-00-section', type: 'solution', duration: 4,
    bg: '#0d1117', accent: '#a78bfa',
    eyebrow: 'BUILT-IN INTELLIGENCE',
    heading: 'AI-powered features\nthat work in the field',
    sub: 'Not just a data entry app — SalesOps thinks alongside\nyour salesman at every step of the day.',
  },
  {
    id: 'ai-01-smart-route', type: 'feature', duration: 5,
    bg: '#0d1117', accent: '#a78bfa',
    eyebrow: 'SMART ROUTING',
    heading: 'AI-optimised\nbeat route',
    sub: 'Outlets are automatically sorted nearest-first using GPS coordinates — salesman covers the beat in the shortest possible distance.',
    screenshot: path.join(SS, 'ai-01-smart-route.png'),
    bullets: ['✅  Nearest-first outlet ordering from current GPS', '✅  No manual route planning needed'],
  },
  {
    id: 'ai-02-gps-checkin', type: 'feature', duration: 5,
    bg: '#0d1117', accent: '#a78bfa',
    eyebrow: 'LIVE GPS TRACKING',
    heading: 'GPS-verified\noutlet check-in',
    sub: 'Salesman must be physically within range of the outlet to check in. Fake check-ins blocked. Every ping syncs to admin dashboard.',
    screenshot: path.join(SS, 'ai-02-gps-checkin.png'),
    bullets: ['✅  Proximity validation — blocks check-in if >threshold', '✅  Live GPS pings visible to manager in real time'],
  },
  {
    id: 'ai-03-insights', type: 'feature', duration: 5,
    bg: '#0d1117', accent: '#a78bfa',
    eyebrow: 'OUTLET INTELLIGENCE',
    heading: 'Per-outlet analytics\nat point of visit',
    sub: 'Before placing an order, salesman sees 6-month sales trend, visit frequency, and collection history — right inside the visit screen.',
    screenshot: path.join(SS, 'ai-03-insights-tab.png'),
    bullets: ['✅  6-month order value trend chart', '✅  Visit frequency and productive call rate'],
  },
  {
    id: 'ai-04-recommendations', type: 'feature', duration: 5,
    bg: '#0d1117', accent: '#a78bfa',
    eyebrow: 'AI RECOMMENDATIONS',
    heading: 'What to sell\nat this outlet',
    sub: 'Toggle-enabled AI recommendations suggest which SKUs to push at each outlet based on purchase history and category gaps.',
    screenshot: path.join(SS, 'ai-04-recommendations.png'),
    bullets: ['✅  SKU recommendations based on purchase history', '✅  Category gap detection — what they should be buying'],
  },
  {
    id: 'ai-05-voice', type: 'feature', duration: 5,
    bg: '#0d1117', accent: '#a78bfa',
    eyebrow: 'VOICE NOTES',
    heading: 'Hands-free\nvoice note capture',
    sub: 'Salesman speaks shelf observations and no-order reasons — speech-to-text transcribes in real time in Indian English.',
    screenshot: path.join(SS, 'ai-06-voice-listening.png'),
    bullets: ['✅  Live speech-to-text (Indian English)', '✅  Works for shelf remarks and no-order reasons'],
  },
  {
    id: 'ai-06-ai-notes', type: 'feature', duration: 5,
    bg: '#0d1117', accent: '#a78bfa',
    eyebrow: 'AI NOTE GENERATION',
    heading: 'AI writes\nthe field notes',
    sub: 'One tap generates structured, actionable notes from context — competitor stock, reorder suggestions, and follow-up actions.',
    screenshot: path.join(SS, 'ai-07-ai-generated-notes.png'),
    bullets: ['✅  Auto-generates structured bullet notes from context', '✅  Competitor + shelf visibility + next order suggestion'],
  },
  {
    id: 'ai-07-shelf', type: 'feature', duration: 5,
    bg: '#0d1117', accent: '#a78bfa',
    eyebrow: 'SHELF AUDIT',
    heading: 'Shelf photo + market\nobservation capture',
    sub: 'Salesman captures shelf photo and market notes in one tab — visible to manager alongside outlet analytics.',
    screenshot: path.join(SS, 'ai-05-shelf-tab.png'),
    bullets: ['✅  In-app shelf photo capture', '✅  Voice or typed market observation notes'],
  },
  {
    id: 'ai-08-no-order', type: 'feature', duration: 5,
    bg: '#0d1117', accent: '#a78bfa',
    eyebrow: 'NON-PRODUCTIVE CALL',
    heading: 'Voice-captured\nno-order reasons',
    sub: 'When no order is placed, salesman dictates the reason — outlet closed, stockist conflict, owner unavailable — transcribed and logged instantly.',
    screenshot: path.join(SS, 'ai-08-no-order-voice.png'),
    bullets: ['✅  Structured no-order reason + free-text notes', '✅  Voice dictation supported — no typing while driving'],
  },
  {
    id: 'ai-09-sku-insight', type: 'feature', duration: 5,
    bg: '#0d1117', accent: '#a78bfa',
    eyebrow: 'AI SKU ANALYTICS',
    heading: 'AI-generated narrative\non SKU performance',
    sub: 'In reports, select any SKU and the AI generates a written insight — trend direction, likely cause, and recommended action.',
    screenshot: path.join(SS, 'ai-10-sku-ai-insight.png'),
    bullets: ['✅  AI explains the trend in plain English', '✅  Recommended action surfaced automatically'],
  },

  // ── IMPACT SUMMARY
  {
    id: '17-impact', type: 'solution', duration: 5,
    bg: '#0c4a6e', accent: '#38bdf8',
    eyebrow: 'BUSINESS IMPACT',
    heading: 'From chaos to clarity',
    bullets: [
      '✅  Orders reach distributor in seconds, not hours',
      '✅  Credit blocks prevent bad debt at source',
      '✅  GPS-verified check-ins — no fake visits, ever',
      '✅  AI notes & voice capture save 15+ min per salesman per day',
      '✅  AI SKU recommendations increase lines per call',
      '✅  Management sees the field in real time — not next morning',
    ],
  },

  // ── CTA
  {
    id: '18-cta', type: 'cta', duration: 5,
    bg: '#0f172a', accent: '#38bdf8',
    heading: 'Ready to digitalise\nyour field sales?',
    sub: 'SalesOps — Built for FMCG. Ready to deploy.',
  },
];

// ─── RENDER A SLIDE TO PNG VIA PLAYWRIGHT ────────────────────────────────────

function slideHTML(s: Slide): string {
  const typeColors: Record<string, { bg: string; tag: string }> = {
    problem:  { bg: '#fee2e2', tag: '#dc2626' },
    solution: { bg: '#dbeafe', tag: '#2563eb' },
    feature:  { bg: '#e0f2fe', tag: '#0284c7' },
    cta:      { bg: '#f0fdf4', tag: '#16a34a' },
    title:    { bg: '#e0f2fe', tag: '#0284c7' },
  };

  const bulletsHTML = s.bullets?.map(b => `<li>${b}</li>`).join('') ?? '';
  const hasScreenshot = s.screenshot && fs.existsSync(s.screenshot);
  const imgB64 = hasScreenshot
    ? `data:image/png;base64,${fs.readFileSync(s.screenshot!).toString('base64')}`
    : null;

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  width: ${W}px; height: ${H}px; overflow: hidden;
  font-family: 'Segoe UI', system-ui, sans-serif;
  background: ${s.bg};
  display: flex; align-items: center; justify-content: center;
}
.slide {
  width: 100%; height: 100%; padding: ${imgB64 ? '36px 40px' : '60px 80px'};
  display: flex; gap: 40px; align-items: center;
}
.text-col {
  flex: ${imgB64 ? '0 0 440px' : '1'};
  display: flex; flex-direction: column; gap: ${imgB64 ? '14px' : '20px'};
}
.eyebrow {
  font-size: 11px; font-weight: 800; letter-spacing: 2px;
  color: ${s.accent}; text-transform: uppercase;
}
.heading {
  font-size: ${s.type === 'title' ? '52px' : imgB64 ? '28px' : '38px'};
  font-weight: 900; line-height: 1.15; color: #fff;
  white-space: pre-line;
}
.sub {
  font-size: ${imgB64 ? '13px' : '16px'}; color: #94a3b8; line-height: 1.65;
  white-space: pre-line;
}
ul { list-style: none; display: flex; flex-direction: column; gap: 10px; }
li {
  font-size: ${imgB64 ? '13px' : '15px'}; color: #cbd5e1; line-height: 1.5;
  padding-left: 4px;
}
.accent-bar {
  width: 48px; height: 4px; border-radius: 2px;
  background: ${s.accent}; margin-bottom: 4px;
}
.screenshot-col {
  flex: 1; border-radius: 10px; overflow: hidden;
  box-shadow: 0 8px 40px rgba(0,0,0,0.5);
  border: 1px solid rgba(255,255,255,0.1);
}
.screenshot-col img { width: 100%; display: block; }
.title-badge {
  display: inline-block; background: ${s.accent}22;
  color: ${s.accent}; padding: 6px 16px; border-radius: 20px;
  font-size: 13px; font-weight: 700; letter-spacing: 0.5px;
  margin-bottom: 8px;
}
</style></head>
<body><div class="slide">
  <div class="text-col">
    ${s.type === 'title' ? `<div class="title-badge">FMCG Distribution Management</div>` : ''}
    ${s.eyebrow ? `<div class="eyebrow">${s.eyebrow}</div>` : ''}
    <div class="accent-bar"></div>
    <div class="heading">${s.heading}</div>
    ${s.sub ? `<div class="sub">${s.sub}</div>` : ''}
    ${bulletsHTML ? `<ul>${bulletsHTML}</ul>` : ''}
  </div>
  ${imgB64 ? `<div class="screenshot-col"><img src="${imgB64}" /></div>` : ''}
</div></body></html>`;
}

async function renderSlides() {
  const browser = await chromium.launch({ headless: true });
  const page    = await browser.newPage();
  await page.setViewportSize({ width: W, height: H });

  for (const s of SLIDES) {
    const out = path.join(TMP, `slide-${s.id}.png`);
    await page.setContent(slideHTML(s), { waitUntil: 'networkidle' });
    await page.screenshot({ path: out });
    console.log(`  ✓  slide-${s.id}.png`);
  }

  await browser.close();
}

// ─── BUILD VIDEO WITH FFMPEG ─────────────────────────────────────────────────

function buildVideo() {
  const FPS    = 30;
  const FADE   = 0.4;           // crossfade seconds
  const clips: string[] = [];

  // 1. Convert each slide PNG → short MP4 clip with fade-in / fade-out
  for (const s of SLIDES) {
    const src  = path.join(TMP, `slide-${s.id}.png`);
    const clip = path.join(TMP, `clip-${s.id}.mp4`);
    const dur  = s.duration;
    const fi   = FADE;
    const fo   = Math.max(0, dur - FADE);
    ff([
      `-loop 1 -t ${dur} -i "${src}"`,
      `-vf "fps=${FPS},scale=${W}:${H},format=yuv420p,`,
      `fade=t=in:st=0:d=${fi}:alpha=0,fade=t=out:st=${fo}:d=${fi}:alpha=0"`,
      `-c:v libx264 -preset fast -crf 20 -movflags +faststart`,
      `"${clip}"`,
    ].join(' '));
    clips.push(clip);
  }

  // 2. Write concat list
  const listFile = path.join(TMP, 'concat.txt');
  fs.writeFileSync(listFile, clips.map(c => `file '${c}'`).join('\n'));

  // 3. Concatenate all clips
  const out = path.join(OUT, 'SalesOps-Story.mp4');
  ff(`-f concat -safe 0 -i "${listFile}" -c copy "${out}"`);
  return out;
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
(async () => {
  console.log('\n1. Rendering slides...');
  await renderSlides();

  console.log('\n2. Building video...');
  const out = buildVideo();

  const mb = (fs.statSync(out).size / 1024 / 1024).toFixed(1);
  console.log(`\n✓  Story video saved → ${out}  (${mb} MB)`);
  console.log(`   ${SLIDES.length} slides · ~${SLIDES.reduce((a, s) => a + s.duration, 0)}s total`);

  // Cleanup temp files
  fs.rmSync(TMP, { recursive: true });
})();
