import { OrderBookingComponent } from './order-booking.component';

describe('OrderBookingComponent — cart calculations', () => {
  let comp: Partial<OrderBookingComponent>;

  const sku1 = { id: 'sku1', code: 'HUL001', name: 'Surf Excel 1kg', brand: 'Surf', category: 'Detergent', uom: 'piece' as any, mrp: 120, ptr: 100, pts: 90, gstPercent: 18, isActive: true };
  const sku2 = { id: 'sku2', code: 'HUL005', name: 'Knorr Noodles', brand: 'Knorr', category: 'Food', uom: 'piece' as any, mrp: 15, ptr: 12, pts: 10, gstPercent: 5, isActive: true };

  beforeEach(() => {
    comp = {
      cart: [],
      get subTotal(): number { return (this.cart || []).reduce((s: number, i: any) => s + i.lineTotal, 0); },
      get taxAmount(): number { return (this.cart || []).reduce((s: number, i: any) => s + i.lineTotal * (i.sku.gstPercent / 100), 0); },
      get grandTotal(): number { return (this as any).subTotal + (this as any).taxAmount; },
      addToCart(sku: any): void {
        const existing = (this.cart || []).find((i: any) => i.skuId === sku.id);
        if (existing) { existing.qty++; existing.lineTotal = existing.qty * existing.price; }
        else this.cart!.push({ skuId: sku.id, skuName: sku.name, skuCode: sku.code, uom: sku.uom, qty: 1, price: sku.ptr, discount: 0, lineTotal: sku.ptr, sku });
      },
      removeFromCart(skuId: string): void {
        const idx = (this.cart || []).findIndex((i: any) => i.skuId === skuId);
        if (idx < 0) return;
        if (this.cart![idx].qty > 1) { this.cart![idx].qty--; this.cart![idx].lineTotal = this.cart![idx].qty * this.cart![idx].price; }
        else this.cart!.splice(idx, 1);
      },
    } as any;
  });

  it('starts with empty cart', () => {
    expect((comp as any).subTotal).toBe(0);
    expect((comp as any).grandTotal).toBe(0);
  });

  it('adds item to cart', () => {
    (comp as any).addToCart(sku1);
    expect(comp.cart!.length).toBe(1);
    expect(comp.cart![0].qty).toBe(1);
    expect(comp.cart![0].lineTotal).toBe(100);
  });

  it('increments qty when same SKU added twice', () => {
    (comp as any).addToCart(sku1);
    (comp as any).addToCart(sku1);
    expect(comp.cart!.length).toBe(1);
    expect(comp.cart![0].qty).toBe(2);
    expect(comp.cart![0].lineTotal).toBe(200);
  });

  it('calculates subtotal correctly', () => {
    (comp as any).addToCart(sku1);
    (comp as any).addToCart(sku1);
    (comp as any).addToCart(sku2);
    expect((comp as any).subTotal).toBe(212);
  });

  it('calculates tax correctly', () => {
    (comp as any).addToCart(sku1);
    const expectedTax = 100 * 0.18;
    expect((comp as any).taxAmount).toBeCloseTo(expectedTax);
  });

  it('calculates grandTotal = subtotal + tax', () => {
    (comp as any).addToCart(sku1);
    (comp as any).addToCart(sku2);
    const sub = 100 + 12;
    const tax = 100 * 0.18 + 12 * 0.05;
    expect((comp as any).grandTotal).toBeCloseTo(sub + tax);
  });

  it('removes item from cart when qty decremented to zero', () => {
    (comp as any).addToCart(sku1);
    (comp as any).removeFromCart('sku1');
    expect(comp.cart!.length).toBe(0);
  });

  it('decrements qty when removeFromCart called on qty > 1', () => {
    (comp as any).addToCart(sku1);
    (comp as any).addToCart(sku1);
    (comp as any).removeFromCart('sku1');
    expect(comp.cart![0].qty).toBe(1);
  });
});

describe('OrderBookingComponent — credit blocking', () => {
  function makeComp(partial: Partial<OrderBookingComponent>): OrderBookingComponent {
    const comp = Object.create(OrderBookingComponent.prototype) as OrderBookingComponent;
    Object.assign(comp, partial);
    return comp;
  }

  it('blocks when outstanding exceeds credit limit', () => {
    const comp = makeComp({
      outlet: { id: 'out1', name: 'X', ownerName: '', phone: '', address: '', area: '', type: 'general_trade' as any, beatId: 'b1', creditLimit: 1000, outstandingAmount: 1500, isActive: true, approvalStatus: 'approved' },
      outstanding: null,
    });
    expect(comp.computeCreditBlockMessage()).toContain('Credit limit exceeded');
  });

  it('blocks when ageing bucket is overdue', () => {
    const comp = makeComp({
      outlet: { id: 'out1', name: 'X', ownerName: '', phone: '', address: '', area: '', type: 'general_trade' as any, beatId: 'b1', creditLimit: 20000, outstandingAmount: 5000, isActive: true, approvalStatus: 'approved' },
      outstanding: { outletId: 'out1', outletName: 'X', outstandingAmount: 5000, creditLimit: 20000, ageingBucket: '61-90' as any },
    });
    expect(comp.computeCreditBlockMessage()).toContain('Overdue outstanding');
  });

  it('allows when within credit and not overdue', () => {
    const comp = makeComp({
      outlet: { id: 'out1', name: 'X', ownerName: '', phone: '', address: '', area: '', type: 'general_trade' as any, beatId: 'b1', creditLimit: 20000, outstandingAmount: 0, isActive: true, approvalStatus: 'approved' },
      outstanding: null,
    });
    expect(comp.computeCreditBlockMessage()).toBeNull();
  });
});
