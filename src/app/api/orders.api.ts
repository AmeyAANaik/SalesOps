import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, Order } from '../core/models';

@Injectable({ providedIn: 'root' })
export class OrdersApi {
  constructor(private http: HttpClient) {}

  list(filters: { status?: string; salesmanId?: string; distributorId?: string } = {}): Observable<Order[]> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => v && (params = params.set(k, v)));
    return this.http.get<ApiResponse<Order[]>>('/api/orders', { params }).pipe(map(r => r.data));
  }

  get(id: string): Observable<Order> {
    return this.http.get<ApiResponse<Order>>(`/api/orders/${id}`).pipe(map(r => r.data));
  }

  create(order: Partial<Order>): Observable<Order> {
    return this.http.post<ApiResponse<Order>>('/api/orders', order).pipe(map(r => r.data));
  }

  approve(id: string): Observable<Order> {
    return this.http.post<ApiResponse<Order>>(`/api/orders/${id}/approve`, {}).pipe(map(r => r.data));
  }

  reject(id: string, reason: string): Observable<Order> {
    return this.http.post<ApiResponse<Order>>(`/api/orders/${id}/reject`, { reason }).pipe(map(r => r.data));
  }
}
