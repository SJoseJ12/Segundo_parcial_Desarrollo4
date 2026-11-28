import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { environment } from '../../../environments/environment';
import { authGuard } from './guards/auth-guard';
import { jwtInterceptor } from './interceptors/jwt-interceptor';
import { refreshInterceptor } from './interceptors/refresh-interceptor';
import { Roles } from '../models/roles';
import { AuthService } from '../services/auth-service';
import { TokenService } from '../services/token-service';

function makeFakeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
}

describe('Seguridad: Interceptores y authGuard', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let srvTokens: TokenService;
  let srvAuth: AuthService;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'login', children: [] }, { path: 'error403', children: [] }]),
        provideHttpClient(withInterceptors([jwtInterceptor, refreshInterceptor])),
        provideHttpClientTesting()
      ]
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    srvTokens = TestBed.inject(TokenService);
    srvAuth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('jwtInterceptor agrega Authorization excepto en /api/auth', () => {
    const token = makeFakeJwt({
      sub: '12345',
      rol: 0,
      nom: 'Luis West',
      exp: Math.floor(Date.now() / 1000) + 600
    });
    srvAuth.doLogin({ token, tkRef: 'ref1' });

    http.get(`${environment.servidor}/alumno/read`).subscribe();
    const reqAlumno = httpMock.expectOne(`${environment.servidor}/alumno/read`);
    expect(reqAlumno.request.headers.get('Authorization')).toBe(`Bearer ${token}`);
    reqAlumno.flush([]);

    http.patch(`${environment.servidor}/auth/login`, { idUsuario: '12345', passw: '12345' }).subscribe();
    const reqAuth = httpMock.expectOne(`${environment.servidor}/auth/login`);
    expect(reqAuth.request.headers.has('Authorization')).toBe(false);
    reqAuth.flush({ token, tkRef: 'ref1' });
  });

  it('refreshInterceptor refresca ante 401 y reintenta la petición', () => {
    const expiredToken = makeFakeJwt({
      sub: '12345',
      rol: 0,
      nom: 'Luis West',
      exp: Math.floor(Date.now() / 1000) - 60
    });
    const newToken = makeFakeJwt({
      sub: '12345',
      rol: 0,
      nom: 'Luis West',
      exp: Math.floor(Date.now() / 1000) + 600
    });
    srvAuth.doLogin({ token: expiredToken, tkRef: 'oldRef' });

    let result: unknown;
    http.get(`${environment.servidor}/admin/read`).subscribe((res) => (result = res));

    const firstReq = httpMock.expectOne(`${environment.servidor}/admin/read`);
    firstReq.flush({ error: 'Expired' }, { status: 401, statusText: 'Unauthorized' });

    const refreshReq = httpMock.expectOne(`${environment.servidor}/auth/refresh`);
    expect(refreshReq.request.method).toBe('PATCH');
    expect(refreshReq.request.body).toEqual({ idUsuario: '12345', tkRef: 'oldRef' });
    refreshReq.flush({ token: newToken, tkRef: 'newRef' });

    const retryReq = httpMock.expectOne(`${environment.servidor}/admin/read`);
    expect(retryReq.request.headers.get('Authorization')).toBe(`Bearer ${newToken}`);
    retryReq.flush([{ idUsuario: '12345' }]);

    expect(result).toEqual([{ idUsuario: '12345' }]);
    expect(srvTokens.token).toBe(newToken);
  });

  it('refreshInterceptor limpia tokens y redirige a /login si refresh devuelve 401', () => {
    const expiredToken = makeFakeJwt({
      sub: '12345',
      rol: 0,
      nom: 'Luis West',
      exp: Math.floor(Date.now() / 1000) - 60
    });
    srvAuth.doLogin({ token: expiredToken, tkRef: 'badRef' });
    const navSpy = vi.spyOn(router, 'navigate');

    let caughtStatus = 0;
    http.get(`${environment.servidor}/admin/read`).subscribe({
      error: (err) => (caughtStatus = err.status)
    });

    httpMock
      .expectOne(`${environment.servidor}/admin/read`)
      .flush({}, { status: 401, statusText: 'Unauthorized' });
    httpMock
      .expectOne(`${environment.servidor}/auth/refresh`)
      .flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(caughtStatus).toBe(401);
    expect(srvTokens.token).toBeNull();
    expect(srvTokens.refreshToken).toBeNull();
    expect(navSpy).toHaveBeenCalledWith(['/login']);
  });

  it('authGuard redirige a /login sin sesión, deja pasar rol 0 a todo y restringe rol 2 a Alumno', () => {
    const fakeState = {} as RouterStateSnapshot;
    const routeAdmin = { data: { roles: [Roles.Admin] } } as unknown as ActivatedRouteSnapshot;
    const routeAlumno = {
      data: { roles: [Roles.Admin, Roles.Alumno] }
    } as unknown as ActivatedRouteSnapshot;

    const noSessionRes = TestBed.runInInjectionContext(() => authGuard(routeAdmin, fakeState));
    expect(noSessionRes instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(noSessionRes as UrlTree)).toBe('/login');

    const adminToken = makeFakeJwt({
      sub: '12345',
      rol: Roles.Admin,
      nom: 'Admin',
      exp: Math.floor(Date.now() / 1000) + 600
    });
    srvAuth.doLogin({ token: adminToken, tkRef: 'r' });
    expect(TestBed.runInInjectionContext(() => authGuard(routeAdmin, fakeState))).toBe(true);
    expect(TestBed.runInInjectionContext(() => authGuard(routeAlumno, fakeState))).toBe(true);

    const alumnoToken = makeFakeJwt({
      sub: '88002',
      rol: Roles.Alumno,
      nom: 'Alumno',
      exp: Math.floor(Date.now() / 1000) + 600
    });
    srvAuth.doLogin({ token: alumnoToken, tkRef: 'r2' });
    expect(TestBed.runInInjectionContext(() => authGuard(routeAlumno, fakeState))).toBe(true);
    const deniedRes = TestBed.runInInjectionContext(() => authGuard(routeAdmin, fakeState));
    expect(deniedRes instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(deniedRes as UrlTree)).toBe('/error403');
  });
});
