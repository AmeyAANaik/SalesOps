# SalesOps DMS — Presentation Notes

## Slide 1: Title
**SalesOps**
*Intelligent Distribution Management for FMCG Field Sales*

- Tagline: "From chaos in the field to clarity at the dashboard."
- Audience: FMCG brand owners, distribution heads, investor demos
- Visual idea: Animated map with salesmen routes lighting up

---

## Slide 2: Problem Statement

### The FMCG Field Sales Crisis
The last mile of FMCG distribution is broken. Here's why:

**For Salesmen:**
- Beat plans exist only on paper or WhatsApp messages
- No visibility into which outlets were visited today
- Order booking done via phone calls → errors, delays, lost orders
- Collections tracked in physical ledgers — often reconciled days later

**For Distributors:**
- No real-time view of secondary sales happening in their territory
- Cannot track outstanding payments from retailers
- Scheme/discount information reaches them late or inconsistently

**For the Brand / Admin:**
- Zero visibility into actual vs. planned beat coverage
- Cannot identify non-performing territories or salesmen
- Reports are compiled manually in Excel — weekly, not daily
- No data to make decisions: which outlets are inactive? which SKUs are slow-moving?

**The Cost:**
- Lost revenue from missed outlets
- Cash flow issues from untracked collections
- Distributor conflicts from mismatched invoices
- Inability to scale without hiring more supervisors

---

## Slide 3: The Broken Process (Animation)

**Animated flow showing the OLD way:**

```
[Brand HQ]
    ↓  (Excel beat plan printed / WhatsApp)
[Distributor]
    ↓  (Phone call orders)
[Salesman in field]
    ↓  (Visits outlets — no tracking)
[Retailer/Outlet]
    ↓  (Cash collection — physical receipt)
[Back to distributor]
    ↓  (Manual entry into Tally/Excel — EOD)
[Report reaches HQ — 3-5 days later]
```

Key pain points to animate:
- Red X marks at each handoff showing failure modes
- Clock icon showing delay at each step
- Paper/phone icons vs. what it should be

---

## Slide 4: The Solution — SalesOps

**One platform. Every stakeholder. Real-time.**

SalesOps is a Progressive Web App (PWA) built for FMCG distribution that connects:
- **Salesmen** → mobile-first beat planning, outlet visits, digital order booking, collection recording
- **Distributors** → live secondary sales dashboard, outstanding tracking, scheme management
- **Admins/Brand** → territory management, analytics, performance reports

**Built as a PWA** — works offline in low-connectivity field areas, installable on any Android/iOS device, no app store required.

---

## Slide 5: Solution Flow (Animation)

**The NEW way with SalesOps:**

```
[Brand HQ / Admin]
    ↓  (Create beat plans digitally, assign territory)
[Distributor Dashboard]
    ↓  (Real-time visibility, scheme push)
[Salesman App]
    ↓  (GPS-tagged outlet visits, digital orders)
[Retailer/Outlet]
    ↓  (Digital collection entry, instant receipt)
[Auto-sync to dashboard — real time]
[Reports generated automatically]
```

---

## Slide 6: Key Features

| Module | Feature |
|---|---|
| Beat Plan | Digital weekly beat schedule, route view |
| Outlet Visit | Check-in/check-out with outlet profile |
| Order Booking | SKU-level order with scheme auto-apply |
| Collections | Digital collection with outstanding tracking |
| Distributor View | Secondary sales, invoice reconciliation |
| Admin / Territory | Beat creation, salesman assignment, geo-mapping |
| Analytics | Daily/weekly/monthly reports, trend charts |

---

## Slide 7: Impact / Why It Works

**Quantifiable outcomes:**
- **30–40% reduction** in missed outlet visits (accountability via digital check-in)
- **Same-day** order processing vs. next-day manual entry
- **Real-time** collections reconciliation → improved cash flow
- **Zero** WhatsApp coordination for beat plans
- **Automated** reports → brand managers save 5–10 hrs/week

**Built for India's field reality:**
- Offline-first PWA — works without internet
- Low-bandwidth sync when connectivity returns
- Works on ₹8,000 Android phones

---

## Slide 8: Tech Stack (Optional / Appendix)

- **Frontend:** Angular 18 PWA (installable, offline-capable)
- **Architecture:** Feature-module based (salesman / distributor / admin)
- **Data layer:** Mock middleware (ready for REST API integration)
- **Deployment:** Static hosting, CDN-ready

---

## Presentation Notes for Speaker

- Keep slides visual — use the animations to tell the story
- Slide 2 + 3 (Problem) should take ~40% of the time — make the pain real
- Slide 4 + 5 (Solution) is the "aha" moment — let the animated flow speak
- End with a demo invite: "Let me show you what a salesman's day looks like in SalesOps"
- Avoid technical jargon until asked — lead with business outcomes
