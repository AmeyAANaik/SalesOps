import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SkusApi } from '../../../api/skus.api';
import { OutletsApi } from '../../../api/outlets.api';
import { OrdersApi } from '../../../api/orders.api';
import { SchemesApi } from '../../../api/schemes.api';
import { AuthService } from '../../../core/auth/auth.service';
import { Sku, Outlet, OrderItem, Scheme } from '../../../core/models';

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
  skus: Sku[] = [];
  filteredSkus: Sku[] = [];
  cart: CartItem[] = [];
  schemes: Scheme[] = [];
  loading = true;
  placing = false;
  searchTerm = '';
  activeCategory = '';
  categories: string[] = [];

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
    this.outletsApi.get(outletId).subscribe(outlet => {
      this.outlet = outlet;
      this.skusApi.list().subscribe(skus => {
        this.skus = skus;
        this.categories = [...new Set(skus.map(s => s.category))];
        this.applyFilter();
        this.loading = false;
      });
      this.schemesApi.list(true).subscribe(s => this.schemes = s);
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
  }

  removeFromCart(skuId: string): void {
    const idx = this.cart.findIndex(i => i.skuId === skuId);
    if (idx < 0) return;
    if (this.cart[idx].qty > 1) { this.cart[idx].qty--; this.cart[idx].lineTotal = this.cart[idx].qty * this.cart[idx].price; }
    else this.cart.splice(idx, 1);
  }

  get subTotal(): number { return this.cart.reduce((s, i) => s + i.lineTotal, 0); }
  get taxAmount(): number { return this.cart.reduce((s, i) => s + (i.lineTotal * (i.sku.gstPercent / 100)), 0); }
  get grandTotal(): number { return this.subTotal + this.taxAmount; }

  getSchemeForSku(skuId: string): Scheme | undefined {
    return this.schemes.find(s => s.applicableSkuIds.includes(skuId));
  }

  placeOrder(): void {
    if (!this.cart.length) return;
    this.placing = true;
    const order = {
      outletId: this.outlet!.id,
      outletName: this.outlet!.name,
      salesmanId: this.auth.currentUser!.id,
      salesmanName: this.auth.currentUser!.name,
      distributorId: 'd1',
      orderDate: new Date().toISOString().split('T')[0],
      items: this.cart.map(({ sku: _sku, ...rest }) => rest),
      subTotal: this.subTotal,
      totalDiscount: 0,
      taxAmount: this.taxAmount,
      grandTotal: this.grandTotal,
    };
    this.ordersApi.create(order).subscribe({
      next: (o) => this.router.navigate(['/salesman/order-success', o.id]),
      error: () => { this.placing = false; },
    });
  }
}
