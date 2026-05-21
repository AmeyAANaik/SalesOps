import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, Scheme } from '../core/models';

@Injectable({ providedIn: 'root' })
export class SchemesApi {
  constructor(private http: HttpClient) {}

  list(activeOnly = false): Observable<Scheme[]> {
    let params = new HttpParams();
    if (activeOnly) params = params.set('active', 'true');
    return this.http.get<ApiResponse<Scheme[]>>('/api/schemes', { params }).pipe(map(r => r.data));
  }

  create(scheme: Partial<Scheme>): Observable<Scheme> {
    return this.http.post<ApiResponse<Scheme>>('/api/schemes', scheme).pipe(map(r => r.data));
  }
}
