import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OutletsApi } from '../../../api/outlets.api';
import { OrdersApi } from '../../../api/orders.api';
import { CollectionsApi } from '../../../api/collections.api';
import { Outlet, Order, Collection } from '../../../core/models';

@Component({
  selector: 'app-outlet-visit',
  templateUrl: './outlet-visit.component.html',
  styleUrls: ['./outlet-visit.component.scss'],
})
export class OutletVisitComponent implements OnInit {
  outlet?: Outlet;
  recentOrders: Order[] = [];
  collections: Collection[] = [];
  loading = true;
  activeTab: 'outstanding' | 'last_orders' | 'shelf' = 'outstanding';
  checkedIn = false;
  checkInTime?: string;
  showNoOrderForm = false;
  noOrderReason = '';
  noOrderReasons = [
    { value: 'closed',         label: 'Outlet Closed' },
    { value: 'no_demand',      label: 'No Demand' },
    { value: 'payment_issue',  label: 'Payment Issue' },
    { value: 'stock_issue',    label: 'Stock Issue' },
    { value: 'other',          label: 'Other' },
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private outletsApi: OutletsApi,
    private ordersApi: OrdersApi,
    private collectionsApi: CollectionsApi,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.outletsApi.get(id).subscribe(outlet => {
      this.outlet = outlet;
      this.ordersApi.list({ salesmanId: 'u3' }).subscribe(orders => {
        this.recentOrders = orders.filter(o => o.outletId === id).slice(0, 3);
        this.loading = false;
      });
    });
  }

  checkIn(): void {
    this.checkedIn = true;
    this.checkInTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  bookOrder(): void {
    this.router.navigate(['/salesman/order', this.outlet!.id]);
  }

  submitNoOrder(): void {
    this.router.navigate(['/salesman/beat-plan']);
  }
}
