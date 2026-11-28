import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, map, Observable, of, shareReplay, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { IToken, LoginForm } from '../models/interfaces';
import { User } from '../models/User';
import { TokenService } from './token-service';

const _SERVIDOR = `${environment.servidor}/auth`;

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly srvTokens = inject(TokenService);
  private readonly router = inject(Router);
  private refreshInProgress$: Observable<IToken> | null = null;

  public userActualS = signal<User>(this.userActual);

  public login(datos: LoginForm): Observable<boolean | number> {
    return this.http.patch<IToken>(`${_SERVIDOR}/login`, datos).pipe(
      tap((tokens) => {
        this.doLogin(tokens);
      }),
      map(() => true),
      catchError((error) => {
        return of(error.status);
      })
    );
  }

  public logout(): void {
    const idUsuario = this.userActual.idUsuario;
    if (idUsuario) {
      this.http.patch(`${_SERVIDOR}/logout/${idUsuario}`, {}).subscribe({
        error: () => { }
      });
    }
    this.doLoggOut();
  }

  public doLogin(tokens: IToken): void {
    this.srvTokens.setTokens(tokens);
    this.userActualS.set(this.userActual);
  }

  public doLoggOut(): void {
    this.limpiarSesion();
    this.router.navigate(['/login']);
  }

  public limpiarSesion(): void {
    if (this.srvTokens.token || this.srvTokens.refreshToken) {
      this.srvTokens.eliminarTokens();
    }
    this.userActualS.set(this.userActual);
  }

  public isLoggedIn(): boolean {
    return !!this.srvTokens.token && !this.srvTokens.jwtTokenExp();
  }

  public hasRefreshToken(): boolean {
    return !!this.srvTokens.refreshToken;
  }

  private get userActual(): User {
    const tokenD = this.srvTokens.decodeToken();
    if (!tokenD) {
      return new User();
    }
    return new User({
      idUsuario: String(tokenD.sub ?? ''),
      nombre: tokenD.nom ?? '',
      rol: Number(tokenD.rol ?? -1)
    });
  }

  public refreshSession(): Observable<IToken> {
    if (this.refreshInProgress$) {
      return this.refreshInProgress$;
    }

    const decoded = this.srvTokens.decodeToken();
    const idUsuario = String(decoded?.sub ?? '');
    const tkRef = this.srvTokens.refreshToken ?? '';

    if (!idUsuario || !tkRef) {
      return throwError(() => new HttpErrorResponse({ status: 401 }));
    }

    this.refreshInProgress$ = this.http
      .patch<IToken>(`${_SERVIDOR}/refresh`, {
        idUsuario,
        tkRef
      })
      .pipe(
        tap((tokens) => {
          this.doLogin(tokens);
        }),
        finalize(() => {
          this.refreshInProgress$ = null;
        }),
        shareReplay(1)
      );

    return this.refreshInProgress$;
  }
}
