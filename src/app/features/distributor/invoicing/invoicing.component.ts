import { Component, OnInit } from '@angular/core';
import { InvoicesApi } from '../../../api/invoices.api';
import { Invoice } from '../../../core/models';

@Component({
  selector: 'app-invoicing',
  templateUrl: './invoicing.component.html',
  styleUrls: ['./invoicing.component.scss'],
})
export class InvoicingComponent implements OnInit {
  invoices: Invoice[] = [];
  selected?: Invoice;
  loading = true;
  processing = false;

  constructor(private invoicesApi: InvoicesApi) {}

  ngOnInit(): void {
    this.invoicesApi.list({ distributorId: 'd1' }).subscribe({
      next: invs => { this.invoices = invs; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  select(inv: Invoice): void { this.selected = inv; }

  dispatch(inv: Invoice): void {
    this.processing = true;
    this.invoicesApi.dispatch(inv.id).subscribe({
      next: updated => { const idx = this.invoices.findIndex(i => i.id === inv.id); if (idx >= 0) this.invoices[idx] = updated; this.selected = updated; this.processing = false; },
      error: () => { this.processing = false; },
    });
  }

  markDelivered(inv: Invoice): void {
    this.processing = true;
    this.invoicesApi.markDelivered(inv.id).subscribe({
      next: updated => { const idx = this.invoices.findIndex(i => i.id === inv.id); if (idx >= 0) this.invoices[idx] = updated; this.selected = updated; this.processing = false; },
      error: () => { this.processing = false; },
    });
  }
}
