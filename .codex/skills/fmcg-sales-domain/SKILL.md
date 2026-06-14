---
name: fmcg-sales-domain
description: Business-domain workflow + UX rules for FMCG DMS/SFA pre-sales, distributor fulfillment, and credit/collections behaviors. Use when designing/reviewing UI, mock APIs, or data models for FMCG sales operations.
---

# FMCG Sales Domain (DMS/SFA)

Use this skill when implementing or reviewing:
- Salesman (SFA) flows: day start, beat plan, outlet visit, order booking, collections, end day
- Distributor flows: order approval, invoicing, dispatch/delivery, outstanding
- Admin flows: masters (SKU/outlet), schemes, approvals, reports
- Mock MW/API contracts for the above

## Canonical terminology (UI labels must match)
- **Primary Sales**: Company → Distributor
- **Secondary Sales**: Distributor → Retailer/Outlet (this app’s core)
- **Beat/Route Plan**: planned outlet list for a day
- **Outlet Visit**: check-in → actions → check-out (or mark no-order)
- **Productive Call**: visit with an order placed
- **Non-productive Call**: visit without order (with reason)
- **Outstanding**: unpaid invoice amount at outlet level
- **Credit Limit**: maximum allowed outstanding before blocking/restricting orders
- **Ageing**: outstanding split into buckets (e.g., 0–30, 31–60, 61–90, 90+)
- **PTR/MRP**: trade price to retailer / max retail price
- **Scheme**: promotion/discount rule (flat/slab/free goods/combo)

## Required invariants (v1 UI mock)
- Order status progression: `draft → pending → approved → invoiced → dispatched → delivered|partial` or `rejected`.
- Visit status progression:
  - `planned → visited`
  - `visited → productive` (after order placed)
  - `visited → non_productive` (after no-order reason)
- **Credit policy (v1 = block)**:
  - Block order if `outstandingAmount > creditLimit`.
  - Block order if `ageingBucket` indicates overdue beyond threshold (default: any bucket other than `0-30` is overdue for mock).
  - UI must show clear CTA: “Collect Payment” and “Request Override (mock)”.

## Sales-perspective UI review checklist (mobile-first)
- **Tap economy**: critical path (check-in → order → submit) should be reachable in ≤3 taps from Beat Plan.
- **Defaulting**: default today’s beat, default outlet list sort by priority/nearby (mock acceptable).
- **At-a-glance risk**: show outstanding + credit limit + ageing bucket on outlet visit/order header.
- **Failure modes**: loading, empty state, and error state for every list/form.
- **Offline cues (PWA)**: visible banner for offline + queued actions (even if mocked).

## References
- Glossary + UI label conventions: `references/terminology.md`
- Pre-sales workflows: `references/workflows-presales.md`
- Credit/ageing enforcement rules: `references/policies-credit-aging.md`

