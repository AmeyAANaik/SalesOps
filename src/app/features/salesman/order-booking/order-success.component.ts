import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OrdersApi } from '../../../api/orders.api';
import { Order } from '../../../core/models';

@Component({
  selector: 'app-order-success',
  template: `
    <div class="success-page" *ngIf="order">
      <div class="success-icon"><span class="material-icons">check_circle</span></div>
      <h2>Order Placed!</h2>
      <p class="order-num">{{ order.orderNumber }}</p>
      <p class="order-total">₹{{ order.grandTotal | number:'1.2-2' }}</p>
      <div class="success-meta">
        <span>{{ order.outletName }}</span>
        <span>{{ order.items.length }} items</span>
        <app-status-chip [status]="order.status"></app-status-chip>
      </div>
      <div class="success-actions">
        <button class="btn btn-primary" [routerLink]="['/salesman/beat-plan']">
          <span class="material-icons">route</span> Back to Beat Plan
        </button>
        <button class="btn btn-outline" [routerLink]="['/salesman/today']">
          <span class="material-icons">home</span> Today
        </button>
      </div>
    </div>`,
  styleUrls: ['./order-success.component.scss'],
})
export class OrderSuccessComponent implements OnInit {
  order?: Order;
  constructor(private route: ActivatedRoute, private ordersApi: OrdersApi) {}
  ngOnInit(): void {
    this.ordersApi.get(this.route.snapshot.paramMap.get('orderId')!).subscribe(o => this.order = o);
  }
}
