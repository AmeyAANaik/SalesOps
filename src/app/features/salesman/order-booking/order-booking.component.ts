import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SkusApi } from '../../../api/skus.api';
import { OutletsApi } from '../../../api/outlets.api';
import { OrdersApi } from '../../../api/orders.api';
import { SchemesApi } from '../../../api/schemes.api';
import { AuthService } from '../../../core/auth/auth.service';
import { Sku, Outlet, OrderItem, Scheme, OutstandingItem } from '../../../core/models';
import { forkJoin } from 'rxjs';

interface CartItem extends OrderItem {
  sku: Sku;
}

@Component({
  selector: 'app-order-booking',
  templateUrl: './order-booking.component.html',
  styleUrls: ['./order-booking.component.scss'],
})
export class OrderBookingComponent implements OnInit {
  outlet?: Outlet;
  outstanding?: OutstandingItem | null;
  skus: Sku[] = [];
  filteredSkus: Sku[] = [];
  cart: CartItem[] = [];
  schemes: Scheme[] = [];
  loading = true;
  placing = false;
  searchTerm = '';
  activeCategory = '';
  categories: string[] = [];
  creditBlockMessage: string | null = null;

  goBack(): void { window.history.back(); }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private skusApi: SkusApi,
    private outletsApi: OutletsApi,
    private ordersApi: OrdersApi,
    private schemesApi: SchemesApi,
    public auth: AuthService,
  ) {}

  ngOnInit(): void {
    const outletId = this.route.snapshot.paramMap.get('outletId')!;
    forkJoin({
      outlet: this.outletsApi.get(outletId),
      skus: this.skusApi.list(),
      schemes: this.schemesApi.list(true),
      outstanding: this.outletsApi.getOutstanding(outletId),
    }).subscribe({
      next: ({ outlet, skus, schemes, outstanding }) => {
        this.outlet = outlet;
        this.outstanding = outstanding;
        this.skus = skus;
        this.schemes = schemes;
        this.categories = [...new Set(skus.map(s => s.category))];
        this.applyFilter();
        this.recomputeDiscounts();
        this.creditBlockMessage = this.computeCreditBlockMessage();
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
  }

  applyFilter(): void {
    this.filteredSkus = this.skus.filter(s => {
      const matchSearch = !this.searchTerm || s.name.toLowerCase().includes(this.searchTerm.toLowerCase()) || s.code.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchCat = !this.activeCategory || s.category === this.activeCategory;
      return matchSearch && matchCat;
    });
  }

  getCartItem(skuId: string): CartItem | undefined {
    return this.cart.find(i => i.skuId === skuId);
  }

  addToCart(sku: Sku): void {
    const existing = this.cart.find(i => i.skuId === sku.id);
    if (existing) { existing.qty++; existing.lineTotal = existing.qty * existing.price; }
    else {
      this.cart.push({ skuId: sku.id, skuName: sku.name, skuCode: sku.code, uom: sku.uom, qty: 1, price: sku.ptr, discount: 0, lineTotal: sku.ptr, sku });
    }
    this.recomputeDiscounts();
  }

  removeFromCart(skuId: string): void {
    const idx = this.cart.findIndex(i => i.skuId === skuId);
    if (idx < 0) return;
    if (this.cart[idx].qty > 1) { this.cart[idx].qty--; this.cart[idx].lineTotal = this.cart[idx].qty * this.cart[idx].price; }
    else this.cart.splice(idx, 1);
    this.recomputeDiscounts();
  }

  get subTotal(): number { return this.cart.reduce((s, i) => s + i.lineTotal, 0); }
  get taxAmount(): number { return this.cart.reduce((s, i) => s + (i.lineTotal * (i.sku.gstPercent / 100)), 0); }
  get grandTotal(): number { return this.subTotal + this.taxAmount - this.totalDiscount; }
  get totalDiscount(): number { return this.cart.reduce((s, i) => s + (i.discount || 0), 0); }

  getSchemeForSku(skuId: string): Scheme | undefined {
    return this.schemes.find(s => s.applicableSkuIds.includes(skuId));
  }

  recomputeDiscounts(): void {
    if (!this.outlet) return;
    const outletType = this.outlet.type;
    this.cart.forEach(item => {
      const scheme = this.getSchemeForSku(item.skuId);
      let discountAmount = 0;
      if (scheme && scheme.isActive && scheme.applicableOutletTypes.includes(outletType)) {
        if (scheme.type === 'flat_discount' && scheme.flatDiscountPercent) {
          discountAmount = (item.qty * item.price) * (scheme.flatDiscountPercent / 100);
        }
        if (scheme.type === 'slab_discount' && scheme.slabs?.length) {
          const slab = scheme.slabs.find(s => item.qty >= s.minQty && (s.maxQty === undefined || item.qty <= s.maxQty));
          if (slab) discountAmount = (item.qty * item.price) * (slab.discountPercent / 100);
        }
      }
      item.discount = Number(discountAmount.toFixed(2));
    });
  }

  computeCreditBlockMessage(): string | null {
    if (!this.outlet) return null;
    const outstanding = this.outstanding;
    const outstandingAmount = this.outlet.outstandingAmount;
    const creditLimit = this.outlet.creditLimit;
    if (outstandingAmount > creditLimit) return 'Credit limit exceeded. Collect payment or request override to place order.';
    if (outstanding && outstanding.outstandingAmount > 0 && outstanding.ageingBucket !== '0-30') return `Overdue outstanding (${outstanding.ageingBucket}). Collect payment or request override to place order.`;
    return null;
  }

  requestOverride(): void {
    alert('Override requested (mock).');
  }

  placeOrder(): void {
    if (!this.cart.length) return;
    this.creditBlockMessage = this.computeCreditBlockMessage();
    if (this.creditBlockMessage) return;
    this.placing = true;
    const distributorId = this.auth.currentUser!.distributorId || 'd1';
    const outletType = this.outlet!.type;

    const items = this.cart.map(({ sku, ...rest }) => {
      const scheme = this.getSchemeForSku(rest.skuId);
      let discountAmount = 0;
      if (scheme && scheme.isActive && scheme.applicableOutletTypes.includes(outletType)) {
        if (scheme.type === 'flat_discount' && scheme.flatDiscountPercent) {
          discountAmount = (rest.qty * rest.price) * (scheme.flatDiscountPercent / 100);
        }
        if (scheme.type === 'slab_discount' && scheme.slabs?.length) {
          const slab = scheme.slabs.find(s => rest.qty >= s.minQty && (s.maxQty === undefined || rest.qty <= s.maxQty));
          if (slab) discountAmount = (rest.qty * rest.price) * (slab.discountPercent / 100);
        }
      }
      return { ...rest, discount: Number(discountAmount.toFixed(2)), schemeId: scheme?.id };
    });

    const subTotal = this.subTotal;
    const taxAmount = this.taxAmount;
    const totalDiscount = items.reduce((s, i) => s + (i.discount || 0), 0);
    const grandTotal = subTotal + taxAmount - totalDiscount;

    const order = {
      outletId: this.outlet!.id,
      outletName: this.outlet!.name,
      salesmanId: this.auth.currentUser!.id,
      salesmanName: this.auth.currentUser!.name,
      distributorId,
      orderDate: new Date().toISOString().split('T')[0],
      items,
      subTotal,
      totalDiscount,
      taxAmount,
      grandTotal,
    };
    this.ordersApi.create(order).subscribe({
      next: (o) => {
        const date = new Date().toISOString().split('T')[0];
        this.outletsApi.markProductive(this.outlet!.id, { salesmanId: this.auth.currentUser!.id, date, orderId: o.id }).subscribe({
          next: () => this.router.navigate(['/salesman/order-success', o.id]),
          error: () => this.router.navigate(['/salesman/order-success', o.id]),
        });
      },
      error: () => { this.placing = false; },
    });
  }
}
