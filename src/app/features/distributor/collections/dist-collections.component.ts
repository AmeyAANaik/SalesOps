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

  constructor(private reportsApi: ReportsApi) {}

  ngOnInit(): void {
    this.reportsApi.outstanding().subscribe({
      next: data => { this.outstanding = data; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  get totalOutstanding(): number { return this.outstanding.reduce((s, o) => s + o.outstandingAmount, 0); }
}
