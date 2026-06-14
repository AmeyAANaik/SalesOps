import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AuthGuard } from '../../core/auth/auth.guard';
import { OrderInboxComponent } from './order-inbox/order-inbox.component';
import { OrderReviewComponent } from './order-review/order-review.component';
import { InvoicingComponent } from './invoicing/invoicing.component';
import { DispatchComponent } from './dispatch/dispatch.component';
import { DistCollectionsComponent } from './collections/dist-collections.component';
import { ReportsComponent } from '../analytics/reports/reports.component';
import { AnalyticsModule } from '../analytics/analytics.module';

const routes: Routes = [
  { path: 'orders',      component: OrderInboxComponent,       canActivate: [AuthGuard], data: { roles: ['distributor'] } },
  { path: 'orders/:id',  component: OrderReviewComponent,      canActivate: [AuthGuard], data: { roles: ['distributor'] } },
  { path: 'invoices',    component: InvoicingComponent,        canActivate: [AuthGuard], data: { roles: ['distributor'] } },
  { path: 'dispatch',    component: DispatchComponent,         canActivate: [AuthGuard], data: { roles: ['distributor'] } },
  { path: 'outstanding', component: DistCollectionsComponent,  canActivate: [AuthGuard], data: { roles: ['distributor'] } },
  { path: 'reports',     component: ReportsComponent,          canActivate: [AuthGuard], data: { roles: ['distributor'] } },
  { path: '', redirectTo: 'orders', pathMatch: 'full' },
];

@NgModule({
  declarations: [OrderInboxComponent, OrderReviewComponent, InvoicingComponent, DispatchComponent, DistCollectionsComponent],
  imports: [SharedModule, AnalyticsModule, RouterModule.forChild(routes)],
})
export class DistributorModule {}
