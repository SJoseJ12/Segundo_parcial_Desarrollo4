import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../../services/auth-service';

export const refreshInterceptor: HttpInterceptorFn = (req, next) => {
  const srvAuth = inject(AuthService);

  return next(req).pipe(
    catchError((error) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        if (req.url.includes('/api/auth')) {
          if (req.url.includes('/api/auth/refresh')) {
            srvAuth.doLoggOut();
          }
          return throwError(() => error);
        }

        return srvAuth.refreshSession().pipe(
          switchMap((tokens) => {
            const retryReq = req.clone({
              setHeaders: {
                Authorization: `Bearer ${tokens.token}`
              }
            });
            return next(retryReq);
          }),
          catchError((refreshErr) => {
            if (refreshErr instanceof HttpErrorResponse && refreshErr.status === 401) {
              srvAuth.doLoggOut();
            }
            return throwError(() => refreshErr);
          })
        );
      }

      return throwError(() => error);
    })
  );
};
