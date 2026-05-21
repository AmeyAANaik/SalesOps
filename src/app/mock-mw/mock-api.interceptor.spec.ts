import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { MockApiInterceptor } from './mock-api.interceptor';
import { MockStore } from './mock-store';

describe('MockApiInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        MockStore,
        { provide: HTTP_INTERCEPTORS, useClass: MockApiInterceptor, multi: true },
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  it('intercepts /api/auth/login with correct credentials', (done) => {
    http.post<any>('/api/auth/login', { email: 'sales@fmcg.com', password: 'Sales@123' }).subscribe(res => {
      expect(res.data.user.role).toBe('salesman');
      expect(res.data.token).toBeTruthy();
      done();
    });
    controller.expectNone('/api/auth/login');
  });

  it('intercepts /api/skus and returns sku list', (done) => {
    http.get<any>('/api/skus').subscribe(res => {
      expect(res.data.length).toBeGreaterThan(0);
      expect(res.data[0].id).toBeTruthy();
      done();
    });
    controller.expectNone('/api/skus');
  });

  it('intercepts /api/orders and returns order list', (done) => {
    http.get<any>('/api/orders').subscribe(res => {
      expect(Array.isArray(res.data)).toBeTrue();
      done();
    });
    controller.expectNone('/api/orders');
  });

  it('creates a new order via POST /api/orders', (done) => {
    const order = {
      outletId: 'out1', outletName: 'Test', salesmanId: 'u3', salesmanName: 'Test',
      distributorId: 'd1', orderDate: '2026-05-20',
      items: [{ skuId: 'sku1', skuName: 'Surf', skuCode: 'HUL001', uom: 'piece', qty: 5, price: 100, discount: 0, lineTotal: 500 }],
      subTotal: 500, totalDiscount: 0, taxAmount: 90, grandTotal: 590,
    };
    http.post<any>('/api/orders', order).subscribe(res => {
      expect(res.data.orderNumber).toMatch(/ORD-/);
      expect(res.data.status).toBe('pending');
      done();
    });
    controller.expectNone('/api/orders');
  });

  it('approves an order', (done) => {
    http.post<any>('/api/orders/ord1/approve', {}).subscribe(res => {
      expect(res.data.status).toBe('approved');
      done();
    });
    controller.expectNone('/api/orders/ord1/approve');
  });

  it('returns 401 for invalid credentials', (done) => {
    http.post<any>('/api/auth/login', { email: 'bad@bad.com', password: 'wrong' }).subscribe({
      next: () => done.fail('should fail'),
      error: (err) => { expect(err.status).toBe(401); done(); },
    });
    controller.expectNone('/api/auth/login');
  });
});
