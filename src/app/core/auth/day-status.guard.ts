import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { Observable, map, catchError, of } from 'rxjs';
import { BeatsApi } from '../../api/beats.api';

type DayStatus = 'not_started' | 'in_progress' | 'submitted';

@Injectable({ providedIn: 'root' })
export class DayStatusGuard implements CanActivate {
  constructor(private beatsApi: BeatsApi, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    const allowed: DayStatus[] | undefined = route.data['dayStatus'];
    if (!allowed || allowed.length === 0) return of(true);

    return this.beatsApi.getDayPlan().pipe(
      map(dp => allowed.includes(dp.status as DayStatus) ? true : this.router.parseUrl('/salesman/today')),
      catchError(() => of(this.router.parseUrl('/salesman/today'))),
    );
  }
}

