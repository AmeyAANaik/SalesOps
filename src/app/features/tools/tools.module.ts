import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AuthGuard } from '../../core/auth/auth.guard';
import { UiEvaluatorComponent } from './ui-evaluator/ui-evaluator.component';

const routes: Routes = [
  { path: 'ui-evaluator', component: UiEvaluatorComponent, canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: '', redirectTo: 'ui-evaluator', pathMatch: 'full' },
];

@NgModule({
  declarations: [UiEvaluatorComponent],
  imports: [SharedModule, RouterModule.forChild(routes)],
})
export class ToolsModule {}

