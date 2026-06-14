import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { ReportsComponent } from './reports/reports.component';

@NgModule({
  declarations: [ReportsComponent],
  imports: [SharedModule],
  exports: [ReportsComponent],
})
export class AnalyticsModule {}
