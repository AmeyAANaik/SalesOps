import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AuthGuard } from '../../core/auth/auth.guard';
import { StartDayComponent } from './start-day/start-day.component';
import { BeatPlanComponent } from './beat-plan/beat-plan.component';
import { OutletVisitComponent } from './outlet-visit/outlet-visit.component';
import { OrderBookingComponent } from './order-booking/order-booking.component';
import { CollectionsComponent } from './collections/collections.component';
import { EndDayComponent } from './end-day/end-day.component';
import { TodayComponent } from './today/today.component';
import { OrderSuccessComponent } from './order-booking/order-success.component';

const routes: Routes = [
  { path: 'today',       component: TodayComponent,        canActivate: [AuthGuard], data: { roles: ['salesman'] } },
  { path: 'start-day',   component: StartDayComponent,     canActivate: [AuthGuard], data: { roles: ['salesman'] } },
  { path: 'beat-plan',   component: BeatPlanComponent,     canActivate: [AuthGuard], data: { roles: ['salesman'] } },
  { path: 'outlet/:id',  component: OutletVisitComponent,  canActivate: [AuthGuard], data: { roles: ['salesman'] } },
  { path: 'order/:outletId', component: OrderBookingComponent, canActivate: [AuthGuard], data: { roles: ['salesman'] } },
  { path: 'order-success/:orderId', component: OrderSuccessComponent, canActivate: [AuthGuard], data: { roles: ['salesman'] } },
  { path: 'collections', component: CollectionsComponent,  canActivate: [AuthGuard], data: { roles: ['salesman'] } },
  { path: 'end-day',     component: EndDayComponent,       canActivate: [AuthGuard], data: { roles: ['salesman'] } },
  { path: 'orders',      redirectTo: 'beat-plan' },
  { path: 'profile',     redirectTo: 'today' },
  { path: '', redirectTo: 'today', pathMatch: 'full' },
];

@NgModule({
  declarations: [
    TodayComponent, StartDayComponent, BeatPlanComponent,
    OutletVisitComponent, OrderBookingComponent, OrderSuccessComponent,
    CollectionsComponent, EndDayComponent,
  ],
  imports: [SharedModule, RouterModule.forChild(routes)],
})
export class SalesmanModule {}
