import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ReportsApi } from '../../../api/reports.api';
import Chart from 'chart.js/auto';
import { AiSkuInsight, SkuTrendMode, SkuTrendResponse } from '../../../core/models';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
})
export class ReportsComponent implements OnInit, OnDestroy {
  achievement: any;
  coverage: any;
  skuPerformance: any[] = [];
  loading = true;
  activeReport = 'target';

  selectedSkuId: string | null = null;
  trendMode: SkuTrendMode = 'mom';
  fromDate = '';
  toDate = '';
  trendLoading = false;
  trendError: string | null = null;
  trend: SkuTrendResponse | null = null;
  aiLoading = false;
  aiError: string | null = null;
  aiInsight: AiSkuInsight | null = null;
  @ViewChild('skuTrendCanvas') skuTrendCanvas?: ElementRef<HTMLCanvasElement>;
  private skuTrendChart: Chart | null = null;

  constructor(private reportsApi: ReportsApi) {}

  ngOnInit(): void {
    const today = new Date();
    const to = today.toISOString().slice(0, 10);
    const from = new Date(today);
    from.setMonth(from.getMonth() - 6);
    this.fromDate = from.toISOString().slice(0, 10);
    this.toDate = to;

    this.reportsApi.targetAchievement().subscribe(a => {
      this.achievement = a;
      this.reportsApi.outletCoverage().subscribe(c => {
        this.coverage = c;
        this.reportsApi.skuPerformance().subscribe(s => {
          this.skuPerformance = s.sort((a: any, b: any) => b.salesValue - a.salesValue);
          this.loading = false;

          const first = this.skuPerformance[0];
          if (first?.skuId) {
            this.selectedSkuId = first.skuId;
            this.refreshSkuTrend();
          }
        });
      });
    });
  }

  ngOnDestroy(): void {
    this.skuTrendChart?.destroy();
    this.skuTrendChart = null;
  }

  onSkuRowClick(row: any): void {
    if (!row?.skuId) return;
    this.selectedSkuId = row.skuId;
    this.refreshSkuTrend();
  }

  onApplySkuTrend(): void {
    this.refreshSkuTrend();
  }

  refreshSkuTrend(): void {
    const skuId = this.selectedSkuId;
    if (!skuId || !this.fromDate || !this.toDate) return;

    this.trendLoading = true;
    this.trendError = null;
    this.trend = null;
    this.aiInsight = null;
    this.aiError = null;

    this.reportsApi.skuTrend(skuId, this.trendMode, this.fromDate, this.toDate).subscribe({
      next: (trend) => {
        this.trend = trend;
        this.trendLoading = false;
        setTimeout(() => this.renderSkuTrendChart(), 0);
      },
      error: (err) => {
        this.trendError = err?.error?.errors?.[0]?.message || 'Unable to load SKU trend.';
        this.trendLoading = false;
      },
    });
  }

  generateAiInsight(): void {
    const skuId = this.selectedSkuId;
    if (!skuId || !this.fromDate || !this.toDate) return;
    this.aiLoading = true;
    this.aiError = null;

    this.reportsApi.skuAiInsights(skuId, this.trendMode, this.fromDate, this.toDate).subscribe({
      next: (insight) => { this.aiInsight = insight; this.aiLoading = false; },
      error: (err) => { this.aiError = err?.error?.errors?.[0]?.message || 'Unable to generate AI insight.'; this.aiLoading = false; },
    });
  }

  private renderSkuTrendChart(): void {
    const canvas = this.skuTrendCanvas?.nativeElement;
    if (!canvas || !this.trend) return;

    this.skuTrendChart?.destroy();

    const labels = this.trend.points.map(p => p.period);
    const values = this.trend.points.map(p => p.totalValue);

    this.skuTrendChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Sales Value',
          data: values,
          borderColor: '#1976d2',
          backgroundColor: 'rgba(25,118,210,0.12)',
          tension: 0.35,
          fill: true,
          pointRadius: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { ticks: { callback: (v: any) => `₹${v}` } } },
      },
    });
  }
}
