# Analytics Service (Planned Backend)

This app currently uses a mocked analytics backend via `MockApiInterceptor`. The long-term target is a dedicated `analytics-service` responsible for computing outlet-level sales insights and recommendation signals for field sales (SFA).

## High-level pipeline

1. **Ingest** sales events (orders/invoices/returns) from transactional systems
2. **Feature computation** (per outlet / per SKU):
   - purchase frequency, recency, average order value, basket size
   - SKU ranking, category mix, seasonality signals
3. **Pattern detection**
   - standard patterns shared across outlets (global)
   - outlet-specific deviations and preferences (local)
4. **Traversal engine (batch job)**
   - periodically scans all outlets and refreshes patterns/recommendations
5. **Serve APIs** to the SFA UI with fast, cached reads

## API contract (mocked now, stable for backend later)

### Outlet summary
`GET /api/analytics/outlets/:outletId/summary?windowDays=90`

Returns:
- trend time-series (daily) for the selected window
- last purchase date, avg order value, purchase frequency (days)
- top SKUs (qty/value)

### Outlet recommendations
`GET /api/analytics/outlets/:outletId/recommendations?salesmanId=...`

Returns:
- recommended SKUs for the outlet
- reason string (human readable)
- confidence (0..1)

### Per-salesman preferences
`GET /api/analytics/preferences?salesmanId=...`
`POST /api/analytics/preferences`

Stores:
- whether smart recommendations are enabled for the salesman

## Notes
- v1 UI treats recommendations as **informational only**.
- Real backend should compute recommendations from invoiced sales where available; mocked implementation may fall back to orders.

