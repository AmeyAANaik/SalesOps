import { Component, OnInit } from '@angular/core';
import { OutletsApi } from '../../../api/outlets.api';
import { Outlet } from '../../../core/models';

@Component({
  selector: 'app-approvals',
  templateUrl: './approvals.component.html',
  styleUrls: ['./approvals.component.scss'],
})
export class ApprovalsComponent implements OnInit {
  pendingOutlets: Outlet[] = [];
  loading = true;
  processing: Record<string, boolean> = {};

  constructor(private outletsApi: OutletsApi) {}

  ngOnInit(): void {
    this.outletsApi.list({ approvalStatus: 'pending' }).subscribe({
      next: outlets => { this.pendingOutlets = outlets; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  approve(outlet: Outlet): void {
    this.processing[outlet.id] = true;
    this.outletsApi.approve(outlet.id).subscribe({
      next: () => { this.pendingOutlets = this.pendingOutlets.filter(o => o.id !== outlet.id); this.processing[outlet.id] = false; },
      error: () => { this.processing[outlet.id] = false; },
    });
  }
}
