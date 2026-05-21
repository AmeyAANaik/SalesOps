import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { MockApiInterceptor } from '../../mock-mw/mock-api.interceptor';
import { MockStore } from '../../mock-mw/mock-store';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let router: Router;
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, HttpClientTestingModule],
      providers: [
        AuthGuard, AuthService, MockStore,
        { provide: HTTP_INTERCEPTORS, useClass: MockApiInterceptor, multi: true },
      ],
    });
    guard = TestBed.inject(AuthGuard);
    router = TestBed.inject(Router);
    auth = TestBed.inject(AuthService);
    spyOn(router, 'navigate');
    sessionStorage.clear();
  });

  it('redirects to login when not authenticated', () => {
    const result = guard.canActivate({ data: {} } as any);
    expect(result).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
  });

  it('allows access when authenticated with no role restriction', () => {
    spyOnProperty(auth, 'isAuthenticated', 'get').and.returnValue(true);
    spyOnProperty(auth, 'currentUser', 'get').and.returnValue({ id: 'u1', role: 'admin' } as any);
    const result = guard.canActivate({ data: {} } as any);
    expect(result).toBeTrue();
  });

  it('redirects to unauthorized when role does not match', () => {
    spyOnProperty(auth, 'isAuthenticated', 'get').and.returnValue(true);
    spyOnProperty(auth, 'currentUser', 'get').and.returnValue({ id: 'u3', role: 'salesman' } as any);
    const result = guard.canActivate({ data: { roles: ['admin'] } } as any);
    expect(result).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/unauthorized']);
  });

  it('allows access when role matches', () => {
    spyOnProperty(auth, 'isAuthenticated', 'get').and.returnValue(true);
    spyOnProperty(auth, 'currentUser', 'get').and.returnValue({ id: 'u3', role: 'salesman' } as any);
    const result = guard.canActivate({ data: { roles: ['salesman'] } } as any);
    expect(result).toBeTrue();
  });
});
