# Credit + Ageing Policies (v1 UI mock)

## Blocking rules (v1)
Block order placement when either condition is true:
1. `outstandingAmount > creditLimit`
2. `ageingBucket` indicates overdue beyond threshold

## Default overdue threshold (mock)
- Treat anything other than `0-30` as overdue.
- Example: `61-90` should block.

## UX requirements
- Show: outstanding, credit limit, ageing bucket.
- Provide CTA:
  - **Collect Payment** (navigate to collections screen)
  - **Request Override (mock)** (no backend action; show a confirmation/toast)

