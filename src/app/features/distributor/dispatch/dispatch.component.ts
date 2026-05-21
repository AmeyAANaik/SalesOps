import { Component, OnInit } from '@angular/core';
import { InvoicesApi } from '../../../api/invoices.api';
import { Invoice } from '../../../core/models';

@Component({
  selector: 'app-dispatch',
  templateUrl: './dispatch.component.html',
  styleUrls: ['./dispatch.component.scss'],
})
export class DispatchComponent implements OnInit {
  invoices: Invoice[] = [];
  loading = true;
  processing: Record<string, boolean> = {};

  constructor(private invoicesApi: InvoicesApi) {}

  ngOnInit(): void {
    this.invoicesApi.list({ distributorId: 'd1' }).subscribe({
      next: invs => { this.invoices = invs.filter(i => ['generated','dispatched'].includes(i.status)); this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  dispatch(inv: Invoice): void {
    this.processing[inv.id] = true;
    this.invoicesApi.dispatch(inv.id).subscribe({
      next: u => { const idx = this.invoices.findIndex(i => i.id === inv.id); if (idx >= 0) this.invoices[idx] = u; this.processing[inv.id] = false; },
      error: () => { this.processing[inv.id] = false; },
    });
  }

  markDelivered(inv: Invoice): void {
    this.processing[inv.id] = true;
    this.invoicesApi.markDelivered(inv.id).subscribe({
      next: u => { const idx = this.invoices.findIndex(i => i.id === inv.id); if (idx >= 0) this.invoices[idx] = u; this.processing[inv.id] = false; },
      error: () => { this.processing[inv.id] = false; },
    });
  }

  markPartial(inv: Invoice): void {
    this.processing[inv.id] = true;
    this.invoicesApi.markPartial(inv.id).subscribe({
      next: u => { const idx = this.invoices.findIndex(i => i.id === inv.id); if (idx >= 0) this.invoices[idx] = u; this.processing[inv.id] = false; },
      error: () => { this.processing[inv.id] = false; },
    });
  }
}
