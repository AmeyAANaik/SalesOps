---
name: fmcg-ui-evaluator
description: Domain-expert evaluation of FMCG DMS/SFA UI coverage and business-flow completeness (salesman pre-sales, distributor fulfillment, admin masters/schemes, and credit/collections). Use when reviewing screens, routes, forms, or mock APIs to identify missing steps, broken invariants, and UX gaps that would block real-world execution.
---

# FMCG UI Evaluator

## Output format (always)
- List **Critical gaps** (blocks order-to-cash flow)
- List **Major gaps** (hurts adoption/ops)
- List **Minor gaps** (polish)
- For each gap: impacted role (salesman/distributor/admin), where it shows up (screen/route), and the fix

## What to evaluate (v1)

Use `fmcg-sales-domain` terminology and invariants as the source of truth.

### Flows (must be end-to-end possible)
- Salesman: Start Day → Beat Plan → Outlet Visit (order OR no-order reason) → Collections → End Day
- Distributor: Order inbox → Approve/Reject (with reason) → Invoice → Dispatch → Delivered/Partial
- Admin: Masters (SKU/Outlet) + Territory + Schemes + Approvals + Reports

### Guardrails (must be visible + enforced)
- Order status progression: `draft → pending → approved → invoiced → dispatched → delivered|partial` or `rejected`
- Visit status progression: `planned → visited → productive|non_productive`
- Credit policy: block order when over credit limit or overdue ageing; UI shows Outstanding + Credit Limit + Ageing + CTAs (Collect Payment / Request Override mock)

### UX (mobile-first)
- Critical path: check-in → order → submit in ≤3 taps from Beat Plan (mock acceptable, but structure must exist)
- Every list/form has loading + empty + error states
- At-a-glance risk info on outlet visit/order header (outstanding/limit/ageing)

## How to run the evaluation
1. Ask for screenshots/route list (or open the pages in the repo).
2. If available, use the in-app checklist screen at `/admin/ui-evaluator` to capture Pass/Fail/NA + notes.
3. Produce the output format above and prioritize fixes that unblock execution first.

