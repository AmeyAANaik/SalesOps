import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, OutletAnalyticsSummary, OutletRecommendation, SalesmanAnalyticsPrefs } from '../core/models';

@Injectable({ providedIn: 'root' })
export class AnalyticsApi {
  constructor(private http: HttpClient) {}

  outletSummary(outletId: string, windowDays = 90): Observable<OutletAnalyticsSummary> {
    const params = new HttpParams().set('windowDays', String(windowDays));
    return this.http.get<ApiResponse<OutletAnalyticsSummary>>(`/api/analytics/outlets/${outletId}/summary`, { params }).pipe(map(r => r.data));
  }

  outletRecommendations(outletId: string, salesmanId: string): Observable<OutletRecommendation[]> {
    const params = new HttpParams().set('salesmanId', salesmanId);
    return this.http.get<ApiResponse<OutletRecommendation[]>>(`/api/analytics/outlets/${outletId}/recommendations`, { params }).pipe(map(r => r.data));
  }

  getPrefs(salesmanId: string): Observable<SalesmanAnalyticsPrefs> {
    const params = new HttpParams().set('salesmanId', salesmanId);
    return this.http.get<ApiResponse<SalesmanAnalyticsPrefs>>('/api/analytics/preferences', { params }).pipe(map(r => r.data));
  }

  setPrefs(prefs: SalesmanAnalyticsPrefs): Observable<SalesmanAnalyticsPrefs> {
    return this.http.post<ApiResponse<SalesmanAnalyticsPrefs>>('/api/analytics/preferences', prefs).pipe(map(r => r.data));
  }
}

