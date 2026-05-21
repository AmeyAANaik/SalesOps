import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { User, AuthState } from '../models';
import { AuthApi } from '../../api/auth.api';

const TOKEN_KEY = 'so_token';
const USER_KEY  = 'so_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private state$ = new BehaviorSubject<AuthState>(this.loadState());

  constructor(private api: AuthApi) {}

  get snapshot(): AuthState { return this.state$.value; }
  get currentUser(): User | null { return this.state$.value.user; }
  get isAuthenticated(): boolean { return this.state$.value.isAuthenticated; }

  authState(): Observable<AuthState> { return this.state$.asObservable(); }

  login(email: string, password: string): Observable<{ user: User; token: string }> {
    return this.api.login(email, password).pipe(
      tap(({ user, token }) => {
        const state: AuthState = { user, token, isAuthenticated: true };
        this.state$.next(state);
        sessionStorage.setItem(TOKEN_KEY, token);
        sessionStorage.setItem(USER_KEY, JSON.stringify(user));
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    this.state$.next({ user: null, token: null, isAuthenticated: false });
  }

  switchRole(user: User): void {
    const token = `mock-token-${user.id}`;
    const state: AuthState = { user, token, isAuthenticated: true };
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
    this.state$.next(state);
  }

  private loadState(): AuthState {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const userRaw = sessionStorage.getItem(USER_KEY);
    if (token && userRaw) {
      try { return { user: JSON.parse(userRaw), token, isAuthenticated: true }; }
      catch { /* ignore */ }
    }
    return { user: null, token: null, isAuthenticated: false };
  }
}
