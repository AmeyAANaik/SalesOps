import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, Invoice } from '../core/models';

@Injectable({ providedIn: 'root' })
export class InvoicesApi {
  constructor(private http: HttpClient) {}

  list(filters: { distributorId?: string } = {}): Observable<Invoice[]> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => v && (params = params.set(k, v)));
    return this.http.get<ApiResponse<Invoice[]>>('/api/invoices', { params }).pipe(map(r => r.data));
  }

  get(id: string): Observable<Invoice> {
    return this.http.get<ApiResponse<Invoice>>(`/api/invoices/${id}`).pipe(map(r => r.data));
  }

  create(invoice: Partial<Invoice>): Observable<Invoice> {
    return this.http.post<ApiResponse<Invoice>>('/api/invoices', invoice).pipe(map(r => r.data));
  }

  dispatch(id: string): Observable<Invoice> {
    return this.http.post<ApiResponse<Invoice>>(`/api/invoices/${id}/dispatch`, {}).pipe(map(r => r.data));
  }

  markDelivered(id: string): Observable<Invoice> {
    return this.http.post<ApiResponse<Invoice>>(`/api/invoices/${id}/deliver`, {}).pipe(map(r => r.data));
  }

  markPartial(id: string): Observable<Invoice> {
    return this.http.post<ApiResponse<Invoice>>(`/api/invoices/${id}/partial`, {}).pipe(map(r => r.data));
  }
}
