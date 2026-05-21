import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, Sku } from '../core/models';

@Injectable({ providedIn: 'root' })
export class SkusApi {
  constructor(private http: HttpClient) {}

  list(filters: { search?: string; category?: string } = {}): Observable<Sku[]> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => v && (params = params.set(k, v)));
    return this.http.get<ApiResponse<Sku[]>>('/api/skus', { params }).pipe(map(r => r.data));
  }

  get(id: string): Observable<Sku> {
    return this.http.get<ApiResponse<Sku>>(`/api/skus/${id}`).pipe(map(r => r.data));
  }

  create(sku: Partial<Sku>): Observable<Sku> {
    return this.http.post<ApiResponse<Sku>>('/api/skus', sku).pipe(map(r => r.data));
  }

  update(id: string, sku: Partial<Sku>): Observable<Sku> {
    return this.http.put<ApiResponse<Sku>>(`/api/skus/${id}`, sku).pipe(map(r => r.data));
  }
}
