import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, Outlet, OutletVisit, OutstandingItem } from '../core/models';

export interface GeoLocationPayload {
  lat: number;
  lng: number;
  accuracyM?: number;
  timestamp?: string;
}

@Injectable({ providedIn: 'root' })
export class OutletsApi {
  constructor(private http: HttpClient) {}

  list(filters: { search?: string; beatId?: string; approvalStatus?: string } = {}): Observable<Outlet[]> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => v && (params = params.set(k, v)));
    return this.http.get<ApiResponse<Outlet[]>>('/api/outlets', { params }).pipe(map(r => r.data));
  }

  get(id: string): Observable<Outlet> {
    return this.http.get<ApiResponse<Outlet>>(`/api/outlets/${id}`).pipe(map(r => r.data));
  }

  create(outlet: Partial<Outlet>): Observable<Outlet> {
    return this.http.post<ApiResponse<Outlet>>('/api/outlets', outlet).pipe(map(r => r.data));
  }

  approve(id: string): Observable<Outlet> {
    return this.http.post<ApiResponse<Outlet>>(`/api/outlets/${id}/approve`, {}).pipe(map(r => r.data));
  }

  listVisits(filters: { salesmanId?: string; date?: string; outletId?: string } = {}): Observable<OutletVisit[]> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => v && (params = params.set(k, v)));
    return this.http.get<ApiResponse<OutletVisit[]>>('/api/outlet-visits', { params }).pipe(map(r => r.data));
  }

  getOutstanding(outletId: string): Observable<OutstandingItem | null> {
    return this.http.get<ApiResponse<OutstandingItem | null>>(`/api/outlets/${outletId}/outstanding`).pipe(map(r => r.data));
  }

  checkIn(outletId: string, payload: { salesmanId: string; date: string; location: GeoLocationPayload }): Observable<OutletVisit> {
    return this.http.post<ApiResponse<OutletVisit>>(`/api/outlets/${outletId}/check-in`, payload).pipe(map(r => r.data));
  }

  noOrder(outletId: string, payload: { salesmanId: string; date: string; reason: string; notes?: string }): Observable<OutletVisit> {
    return this.http.post<ApiResponse<OutletVisit>>(`/api/outlets/${outletId}/no-order`, payload).pipe(map(r => r.data));
  }

  markProductive(outletId: string, payload: { salesmanId: string; date: string; orderId?: string }): Observable<OutletVisit> {
    return this.http.post<ApiResponse<OutletVisit>>(`/api/outlets/${outletId}/mark-productive`, payload).pipe(map(r => r.data));
  }
}
