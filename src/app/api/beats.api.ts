import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, Beat, DayPlan } from '../core/models';

@Injectable({ providedIn: 'root' })
export class BeatsApi {
  constructor(private http: HttpClient) {}

  list(salesmanId?: string): Observable<Beat[]> {
    let params = new HttpParams();
    if (salesmanId) params = params.set('salesmanId', salesmanId);
    return this.http.get<ApiResponse<Beat[]>>('/api/beats', { params }).pipe(map(r => r.data));
  }

  create(beat: Partial<Beat>): Observable<Beat> {
    return this.http.post<ApiResponse<Beat>>('/api/beats', beat).pipe(map(r => r.data));
  }

  getDayPlan(): Observable<DayPlan> {
    return this.http.get<ApiResponse<DayPlan>>('/api/day-plan').pipe(map(r => r.data));
  }

  updateDayPlan(update: Partial<DayPlan>): Observable<DayPlan> {
    return this.http.post<ApiResponse<DayPlan>>('/api/day-plan', update).pipe(map(r => r.data));
  }
}
