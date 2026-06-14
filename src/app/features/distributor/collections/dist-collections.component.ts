import { Component, OnInit } from '@angular/core';
import { ReportsApi } from '../../../api/reports.api';

@Component({
  selector: 'app-dist-collections',
  templateUrl: './dist-collections.component.html',
  styleUrls: ['./dist-collections.component.scss'],
})
export class DistCollectionsComponent implements OnInit {
  outstanding: any[] = [];
  loading = true;
  creditAlertThreshold = 1000; // ₹ default
  private readonly thresholdStorageKey = 'dist.creditAlertThreshold';

  constructor(private reportsApi: ReportsApi) {}

  ngOnInit(): void {
    const saved = Number(localStorage.getItem(this.thresholdStorageKey));
    if (Number.isFinite(saved) && saved > 0) this.creditAlertThreshold = Math.floor(saved);

    this.reportsApi.outstanding().subscribe({
      next: data => {
        this.outstanding = (data || []).map((r: any) => ({
          ...r,
          remainingCredit: Number(r.creditLimit || 0) - Number(r.outstandingAmount || 0),
          creditRisk: this.computeCreditRisk(r),
        }));
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
  }

  get totalOutstanding(): number { return this.outstanding.reduce((s, o) => s + o.outstandingAmount, 0); }

  onThresholdChange(value: any): void {
    const n = Number(value);
    this.creditAlertThreshold = Number.isFinite(n) && n > 0 ? Math.floor(n) : 1000;
    localStorage.setItem(this.thresholdStorageKey, String(this.creditAlertThreshold));
    this.outstanding = this.outstanding.map(r => ({ ...r, creditRisk: this.computeCreditRisk(r), remainingCredit: Number(r.creditLimit || 0) - Number(r.outstandingAmount || 0) }));
  }

  rowClass = (row: any) => {
    if (row?.creditRisk === 'exceeded') return 'credit-exceeded';
    if (row?.creditRisk === 'near') return 'credit-near';
    return '';
  };

  private computeCreditRisk(row: any): 'ok' | 'near' | 'exceeded' {
    const creditLimit = Number(row?.creditLimit || 0);
    const outstandingAmount = Number(row?.outstandingAmount || 0);
    const remaining = creditLimit - outstandingAmount;
    if (creditLimit > 0 && outstandingAmount > creditLimit) return 'exceeded';
    if (creditLimit > 0 && remaining <= this.creditAlertThreshold) return 'near';
    return 'ok';
  }
}
