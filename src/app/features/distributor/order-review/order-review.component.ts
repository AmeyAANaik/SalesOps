import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OrdersApi } from '../../../api/orders.api';
import { InvoicesApi } from '../../../api/invoices.api';
import { Order } from '../../../core/models';

@Component({
  selector: 'app-order-review',
  templateUrl: './order-review.component.html',
  styleUrls: ['./order-review.component.scss'],
})
export class OrderReviewComponent implements OnInit {
  order?: Order;
  loading = true;
  processing = false;
  showRejectForm = false;
  rejectionReason = '';
  actionDone: 'approved' | 'rejected' | 'invoiced' | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ordersApi: OrdersApi,
    private invoicesApi: InvoicesApi,
  ) {}

  ngOnInit(): void {
    this.ordersApi.get(this.route.snapshot.paramMap.get('id')!).subscribe({
      next: o => { this.order = o; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  approve(): void {
    this.processing = true;
    this.ordersApi.approve(this.order!.id).subscribe({
      next: o => { this.order = o; this.processing = false; this.actionDone = 'approved'; },
      error: () => { this.processing = false; },
    });
  }

  reject(): void {
    if (!this.rejectionReason) return;
    this.processing = true;
    this.ordersApi.reject(this.order!.id, this.rejectionReason).subscribe({
      next: o => { this.order = o; this.processing = false; this.actionDone = 'rejected'; this.showRejectForm = false; },
      error: () => { this.processing = false; },
    });
  }

  generateInvoice(): void {
    if (!this.order) return;
    this.processing = true;
    const invoice = {
      orderId: this.order.id,
      outletId: this.order.outletId,
      outletName: this.order.outletName,
      distributorId: this.order.distributorId,
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: this.order.items.map(i => ({ ...i, taxPercent: 18 })),
      subTotal: this.order.subTotal,
      grandTotal: this.order.grandTotal,
    };
    this.invoicesApi.create(invoice as any).subscribe({
      next: () => { this.processing = false; this.actionDone = 'invoiced'; this.router.navigate(['/distributor/invoices']); },
      error: () => { this.processing = false; },
    });
  }
}
