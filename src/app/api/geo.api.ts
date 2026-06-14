import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse } from '../core/models';
import { GeoLocationPayload } from './outlets.api';

export interface GeoVerifyResponse {
  match: boolean;
  distanceM: number;
  thresholdM: number;
}

@Injectable({ providedIn: 'root' })
export class GeoApi {
  constructor(private http: HttpClient) {}

  ping(salesmanId: string, location: GeoLocationPayload): Observable<{ success: true }> {
    return this.http.post<ApiResponse<{ success: true }>>('/api/geo/ping', { salesmanId, location }).pipe(map(r => r.data));
  }

  verify(salesmanId: string, outletId: string, location: GeoLocationPayload): Observable<GeoVerifyResponse> {
    return this.http.post<ApiResponse<GeoVerifyResponse>>('/api/geo/verify', { salesmanId, outletId, location }).pipe(map(r => r.data));
  }
}

