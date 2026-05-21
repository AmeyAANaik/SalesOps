import { Component, OnInit } from '@angular/core';
import { ReportsApi } from '../../../api/reports.api';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss'],
})
export class AdminDashboardComponent implements OnInit {
  achievement: any;
  coverage: any;
  loading = true;

  constructor(private reportsApi: ReportsApi) {}

  ngOnInit(): void {
    this.reportsApi.targetAchievement().subscribe(data => {
      this.achievement = data;
      this.reportsApi.outletCoverage().subscribe(cov => {
        this.coverage = cov;
        this.loading = false;
      });
    });
  }
}
