import { Component, OnInit } from '@angular/core';
import { ReportsApi } from '../../../api/reports.api';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
})
export class ReportsComponent implements OnInit {
  achievement: any;
  coverage: any;
  skuPerformance: any[] = [];
  loading = true;
  activeReport = 'target';

  constructor(private reportsApi: ReportsApi) {}

  ngOnInit(): void {
    this.reportsApi.targetAchievement().subscribe(a => {
      this.achievement = a;
      this.reportsApi.outletCoverage().subscribe(c => {
        this.coverage = c;
        this.reportsApi.skuPerformance().subscribe(s => {
          this.skuPerformance = s.sort((a: any, b: any) => b.salesValue - a.salesValue);
          this.loading = false;
        });
      });
    });
  }
}
