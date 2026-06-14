import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AuthGuard } from '../../core/auth/auth.guard';
import { AdminDashboardComponent } from './dashboard/admin-dashboard.component';
import { SkuMasterComponent } from './masters/sku/sku-master.component';
import { OutletMasterComponent } from './masters/outlet/outlet-master.component';
import { TerritoryComponent } from './territory/territory.component';
import { SchemesAdminComponent } from './schemes/schemes-admin.component';
import { ApprovalsComponent } from './approvals/approvals.component';
import { ReportsComponent } from '../analytics/reports/reports.component';
import { AnalyticsModule } from '../analytics/analytics.module';

const routes: Routes = [
  { path: 'dashboard',   component: AdminDashboardComponent, canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'masters',     component: SkuMasterComponent,      canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'masters/sku', component: SkuMasterComponent,      canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'masters/outlets', component: OutletMasterComponent, canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'territory',   component: TerritoryComponent,      canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'schemes',     component: SchemesAdminComponent,   canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'approvals',   component: ApprovalsComponent,      canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'reports',     component: ReportsComponent,        canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'settings',    component: AdminDashboardComponent,  canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
];

@NgModule({
  declarations: [
    AdminDashboardComponent, SkuMasterComponent, OutletMasterComponent,
    TerritoryComponent, SchemesAdminComponent, ApprovalsComponent,
  ],
  imports: [SharedModule, AnalyticsModule, RouterModule.forChild(routes)],
})
export class AdminModule {}
