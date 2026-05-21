import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, Outlet } from '../core/models';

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
}
