import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, Collection } from '../core/models';

@Injectable({ providedIn: 'root' })
export class CollectionsApi {
  constructor(private http: HttpClient) {}

  list(): Observable<Collection[]> {
    return this.http.get<ApiResponse<Collection[]>>('/api/collections').pipe(map(r => r.data));
  }

  create(col: Partial<Collection>): Observable<Collection> {
    return this.http.post<ApiResponse<Collection>>('/api/collections', col).pipe(map(r => r.data));
  }
}
