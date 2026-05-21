import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpResponse, HttpEvent } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { MockStore } from './mock-store';
import { MOCK_CREDENTIALS } from './data';
import { ApiResponse, Order, Invoice, Collection } from '../core/models';

const MOCK_LATENCY = 400;

function ok<T>(data: T, total?: number): Observable<HttpEvent<any>> {
  const body: ApiResponse<T> = { data, meta: total !== undefined ? { total, page: 1, pageSize: 50, totalPages: Math.ceil(total / 50) } : undefined };
  return of(new HttpResponse({ status: 200, body })).pipe(delay(MOCK_LATENCY));
}

function fail(message: string, status = 400): Observable<never> {
  return throwError(() => new HttpResponse({ status, body: { errors: [{ code: 'ERR', message }] } })).pipe(delay(MOCK_LATENCY)) as any;
}

@Injectable()
export class MockApiInterceptor implements HttpInterceptor {
  constructor(private store: MockStore) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const { url, method, body } = req;
    if (!url.startsWith('/api/')) return next.handle(req);

    const path = url.replace('/api/', '');
    const segments = path.split('/');

    // ── AUTH ──────────────────────────────────────────────────────────────────
    if (path === 'auth/login' && method === 'POST') {
      const cred = MOCK_CREDENTIALS[body.email];
      if (!cred || cred.password !== body.password) return fail('Invalid credentials', 401);
      const user = this.store.users.find(u => u.id === cred.userId)!;
      return ok({ user, token: `mock-token-${user.id}` });
    }

    // ── USERS ─────────────────────────────────────────────────────────────────
    if (path === 'users' && method === 'GET') return ok(this.store.users, this.store.users.length);

    // ── SKUS ──────────────────────────────────────────────────────────────────
    if (path === 'skus' && method === 'GET') {
      const search = req.params.get('search')?.toLowerCase();
      const cat = req.params.get('category');
      let list = this.store.skus.filter(s => s.isActive);
      if (search) list = list.filter(s => s.name.toLowerCase().includes(search) || s.code.toLowerCase().includes(search));
      if (cat) list = list.filter(s => s.category === cat);
      return ok(list, list.length);
    }
    if (segments[0] === 'skus' && segments.length === 2 && method === 'GET') {
      const sku = this.store.skus.find(s => s.id === segments[1]);
      return sku ? ok(sku) : fail('SKU not found', 404);
    }
    if (path === 'skus' && method === 'POST') {
      const sku = { id: `sku${Date.now()}`, ...body, isActive: true };
      this.store.skus.push(sku);
      return ok(sku);
    }
    if (segments[0] === 'skus' && segments.length === 2 && method === 'PUT') {
      const idx = this.store.skus.findIndex(s => s.id === segments[1]);
      if (idx < 0) return fail('SKU not found', 404);
      this.store.skus[idx] = { ...this.store.skus[idx], ...body };
      return ok(this.store.skus[idx]);
    }

    // ── OUTLETS ───────────────────────────────────────────────────────────────
    if (path === 'outlets' && method === 'GET') {
      const search = req.params.get('search')?.toLowerCase();
      const beatId = req.params.get('beatId');
      const status = req.params.get('approvalStatus');
      let list = this.store.outlets;
      if (search) list = list.filter(o => o.name.toLowerCase().includes(search) || o.area.toLowerCase().includes(search));
      if (beatId) list = list.filter(o => o.beatId === beatId);
      if (status) list = list.filter(o => o.approvalStatus === status);
      return ok(list, list.length);
    }
    if (segments[0] === 'outlets' && segments.length === 2 && method === 'GET') {
      const outlet = this.store.outlets.find(o => o.id === segments[1]);
      return outlet ? ok(outlet) : fail('Outlet not found', 404);
    }
    if (path === 'outlets' && method === 'POST') {
      const outlet = { id: `out${Date.now()}`, ...body, approvalStatus: 'pending', isActive: true };
      this.store.outlets.push(outlet);
      return ok(outlet);
    }
    if (segments[0] === 'outlets' && segments.length === 3 && segments[2] === 'approve' && method === 'POST') {
      const idx = this.store.outlets.findIndex(o => o.id === segments[1]);
      if (idx < 0) return fail('Outlet not found', 404);
      this.store.outlets[idx].approvalStatus = 'approved';
      return ok(this.store.outlets[idx]);
    }

    // ── ORDERS ────────────────────────────────────────────────────────────────
    if (path === 'orders' && method === 'GET') {
      const status = req.params.get('status');
      const salesmanId = req.params.get('salesmanId');
      const distributorId = req.params.get('distributorId');
      let list = this.store.orders;
      if (status) list = list.filter(o => o.status === status);
      if (salesmanId) list = list.filter(o => o.salesmanId === salesmanId);
      if (distributorId) list = list.filter(o => o.distributorId === distributorId);
      return ok(list, list.length);
    }
    if (segments[0] === 'orders' && segments.length === 2 && method === 'GET') {
      const order = this.store.orders.find(o => o.id === segments[1]);
      return order ? ok(order) : fail('Order not found', 404);
    }
    if (path === 'orders' && method === 'POST') {
      const order: Order = {
        id: `ord${Date.now()}`,
        orderNumber: this.store.generateOrderNumber(),
        status: 'pending',
        ...body,
      };
      this.store.orders.unshift(order);
      return ok(order);
    }
    if (segments[0] === 'orders' && segments.length === 3 && segments[2] === 'approve' && method === 'POST') {
      const idx = this.store.orders.findIndex(o => o.id === segments[1]);
      if (idx < 0) return fail('Order not found', 404);
      this.store.orders[idx].status = 'approved';
      return ok(this.store.orders[idx]);
    }
    if (segments[0] === 'orders' && segments.length === 3 && segments[2] === 'reject' && method === 'POST') {
      const idx = this.store.orders.findIndex(o => o.id === segments[1]);
      if (idx < 0) return fail('Order not found', 404);
      this.store.orders[idx].status = 'rejected';
      this.store.orders[idx].rejectionReason = body.reason;
      return ok(this.store.orders[idx]);
    }

    // ── INVOICES ──────────────────────────────────────────────────────────────
    if (path === 'invoices' && method === 'GET') {
      const distributorId = req.params.get('distributorId');
      let list = this.store.invoices;
      if (distributorId) list = list.filter(i => i.distributorId === distributorId);
      return ok(list, list.length);
    }
    if (segments[0] === 'invoices' && segments.length === 2 && method === 'GET') {
      const inv = this.store.invoices.find(i => i.id === segments[1]);
      return inv ? ok(inv) : fail('Invoice not found', 404);
    }
    if (path === 'invoices' && method === 'POST') {
      const order = this.store.orders.find(o => o.id === body.orderId);
      if (!order) return fail('Order not found', 404);
      const inv: Invoice = {
        id: `inv${Date.now()}`,
        invoiceNumber: this.store.generateInvoiceNumber(),
        status: 'generated',
        deliveryStatus: 'packed',
        paidAmount: 0,
        balanceAmount: body.grandTotal,
        cgst: 0, sgst: 0, igst: 0,
        ...body,
      };
      this.store.invoices.unshift(inv);
      order.status = 'invoiced';
      return ok(inv);
    }
    if (segments[0] === 'invoices' && segments.length === 3 && method === 'POST') {
      const idx = this.store.invoices.findIndex(i => i.id === segments[1]);
      if (idx < 0) return fail('Invoice not found', 404);
      const action = segments[2];
      const inv = this.store.invoices[idx];
      if (action === 'dispatch') { inv.status = 'dispatched'; inv.deliveryStatus = 'out_for_delivery'; }
      if (action === 'deliver') { inv.status = 'delivered'; inv.deliveryStatus = 'delivered'; inv.deliveryDate = new Date().toISOString().split('T')[0]; }
      if (action === 'partial') { inv.status = 'partial'; inv.deliveryStatus = 'partial'; }
      return ok(inv);
    }

    // ── COLLECTIONS ───────────────────────────────────────────────────────────
    if (path === 'collections' && method === 'GET') {
      return ok(this.store.collections, this.store.collections.length);
    }
    if (path === 'collections' && method === 'POST') {
      const col: Collection = { id: `col${Date.now()}`, ...body };
      this.store.collections.unshift(col);
      const outlet = this.store.outlets.find(o => o.id === body.outletId);
      if (outlet) outlet.outstandingAmount = Math.max(0, outlet.outstandingAmount - body.amount);
      return ok(col);
    }

    // ── BEATS ─────────────────────────────────────────────────────────────────
    if (path === 'beats' && method === 'GET') {
      const salesmanId = req.params.get('salesmanId');
      let list = this.store.beats;
      if (salesmanId) list = list.filter(b => b.salesmanId === salesmanId);
      return ok(list, list.length);
    }
    if (path === 'beats' && method === 'POST') {
      const beat = { id: `b${Date.now()}`, ...body, isActive: true };
      this.store.beats.push(beat);
      return ok(beat);
    }

    // ── DAY PLAN ──────────────────────────────────────────────────────────────
    if (segments[0] === 'day-plan' && method === 'GET') {
      return ok(this.store.dayPlan);
    }
    if (segments[0] === 'day-plan' && method === 'POST') {
      this.store.dayPlan = { ...this.store.dayPlan, ...body };
      return ok(this.store.dayPlan);
    }

    // ── SCHEMES ───────────────────────────────────────────────────────────────
    if (path === 'schemes' && method === 'GET') {
      const active = req.params.get('active');
      let list = this.store.schemes;
      if (active === 'true') list = list.filter(s => s.isActive);
      return ok(list, list.length);
    }
    if (path === 'schemes' && method === 'POST') {
      const scheme = { id: `sch${Date.now()}`, ...body, isActive: true };
      this.store.schemes.unshift(scheme);
      return ok(scheme);
    }

    // ── REPORTS ───────────────────────────────────────────────────────────────
    if (path === 'reports/target-achievement' && method === 'GET') {
      return ok({
        target: 500000, achieved: 312450, achievementPercent: 62.5,
        byTerritory: [
          { territory: 'Andheri', target: 200000, achieved: 145000 },
          { territory: 'Bandra', target: 150000, achieved: 98000 },
          { territory: 'Borivali', target: 150000, achieved: 69450 },
        ],
      });
    }
    if (path === 'reports/outlet-coverage' && method === 'GET') {
      return ok({ total: 9, visited: 5, productive: 4, coverage: 55.6 });
    }
    if (path === 'reports/sku-performance' && method === 'GET') {
      return ok(this.store.skus.map(s => ({ skuId: s.id, name: s.name, salesQty: Math.floor(Math.random() * 200), salesValue: Math.floor(Math.random() * 20000) })));
    }

    // ── OUTSTANDING ───────────────────────────────────────────────────────────
    if (path === 'outstanding' && method === 'GET') {
      const list = this.store.outlets
        .filter(o => o.outstandingAmount > 0)
        .map(o => ({
          outletId: o.id, outletName: o.name,
          outstandingAmount: o.outstandingAmount,
          creditLimit: o.creditLimit,
          agingBucket: o.outstandingAmount > 10000 ? '61-90' : '0-30',
        }));
      return ok(list, list.length);
    }

    return fail(`No mock handler for ${method} /api/${path}`, 404);
  }
}
