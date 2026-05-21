import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { KpiCardComponent } from './components/kpi-card/kpi-card.component';
import { StatusChipComponent } from './components/status-chip/status-chip.component';
import { DataTableComponent } from './components/data-table/data-table.component';
import { EmptyStateComponent } from './components/empty-state/empty-state.component';
import { PageHeaderComponent } from './components/page-header/page-header.component';
import { OutletsByBeatPipe } from './pipes/outlets-by-beat.pipe';

const COMPONENTS = [
  KpiCardComponent,
  StatusChipComponent,
  DataTableComponent,
  EmptyStateComponent,
  PageHeaderComponent,
];

@NgModule({
  declarations: [...COMPONENTS, OutletsByBeatPipe],
  imports: [CommonModule, RouterModule, ReactiveFormsModule, FormsModule],
  exports: [...COMPONENTS, OutletsByBeatPipe, CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
})
export class SharedModule {}
