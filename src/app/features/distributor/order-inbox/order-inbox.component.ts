import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OrdersApi } from '../../../api/orders.api';
import { Order } from '../../../core/models';

@Component({
  selector: 'app-order-inbox',
  templateUrl: './order-inbox.component.html',
  styleUrls: ['./order-inbox.component.scss'],
})
export class OrderInboxComponent implements OnInit {
  orders: Order[] = [];
  filtered: Order[] = [];
  loading = true;
  filterStatus = '';
  searchTerm = '';
  statusOptions = ['', 'pending', 'approved', 'rejected', 'invoiced'];

  constructor(private ordersApi: OrdersApi, private router: Router) {}

  ngOnInit(): void {
    this.ordersApi.list({ distributorId: 'd1' }).subscribe({
      next: orders => { this.orders = orders; this.applyFilter(); this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  applyFilter(): void {
    this.filtered = this.orders.filter(o => {
      const matchStatus = !this.filterStatus || o.status === this.filterStatus;
      const matchSearch = !this.searchTerm || o.outletName.toLowerCase().includes(this.searchTerm.toLowerCase()) || o.orderNumber.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchStatus && matchSearch;
    });
  }

  openOrder(order: Order): void { this.router.navigate(['/distributor/orders', order.id]); }

  get pendingCount(): number { return this.orders.filter(o => o.status === 'pending').length; }
}
