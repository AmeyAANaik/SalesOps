import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse } from '../core/models';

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

  outstanding(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>('/api/outstanding').pipe(map(r => r.data));
  }
}
