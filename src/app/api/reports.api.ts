import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, AiSkuInsight, SkuTrendMode, SkuTrendResponse } from '../core/models';

@Injectable({ providedIn: 'root' })
export class ReportsApi {
  constructor(private http: HttpClient) {}

  targetAchievement(): Observable<any> {
    return this.http.get<ApiResponse<any>>('/api/reports/target-achievement').pipe(map(r => r.data));
  }

  outletCoverage(): Observable<any> {
    return this.http.get<ApiResponse<any>>('/api/reports/outlet-coverage').pipe(map(r => r.data));
  }

  skuPerformance(): Observable<any> {
    return this.http.get<ApiResponse<any>>('/api/reports/sku-performance').pipe(map(r => r.data));
  }

  skuTrend(skuId: string, mode: SkuTrendMode, fromDate: string, toDate: string): Observable<SkuTrendResponse> {
    return this.http.get<ApiResponse<SkuTrendResponse>>(`/api/analytics/skus/${skuId}/trend`, {
      params: { mode, fromDate, toDate },
    }).pipe(map(r => r.data));
  }

  skuAiInsights(skuId: string, mode: SkuTrendMode, fromDate: string, toDate: string): Observable<AiSkuInsight> {
    return this.http.get<ApiResponse<AiSkuInsight>>('/api/ai/sku-insights', {
      params: { skuId, mode, fromDate, toDate },
    }).pipe(map(r => r.data));
  }

  outstanding(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>('/api/outstanding').pipe(map(r => r.data));
  }
}
