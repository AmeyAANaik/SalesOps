import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from './auth.service';
import { UserRole } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    if (!this.auth.isAuthenticated) {
      this.router.navigate(['/auth/login']);
      return false;
    }
    const requiredRoles: UserRole[] = route.data['roles'];
    if (requiredRoles && !requiredRoles.includes(this.auth.currentUser!.role)) {
      this.router.navigate(['/unauthorized']);
      return false;
    }
    return true;
  }
}
