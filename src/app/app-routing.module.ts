import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layout/main-layout/main-layout.component';
import { RoleRedirectGuard } from './core/auth/role-redirect.guard';
import { AuthGuard } from './core/auth/auth.guard';

const routes: Routes = [
  { path: '', pathMatch: 'full', canActivate: [RoleRedirectGuard], component: MainLayoutComponent },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthFeatureModule),
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'salesman',    loadChildren: () => import('./features/salesman/salesman.module').then(m => m.SalesmanModule) },
      { path: 'distributor', loadChildren: () => import('./features/distributor/distributor.module').then(m => m.DistributorModule) },
      { path: 'admin',       loadChildren: () => import('./features/admin/admin.module').then(m => m.AdminModule) },
      { path: 'tools',       loadChildren: () => import('./features/tools/tools.module').then(m => m.ToolsModule) },
    ],
  },
  { path: 'unauthorized', redirectTo: '/auth/login' },
  { path: '**', redirectTo: '/auth/login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'top' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
