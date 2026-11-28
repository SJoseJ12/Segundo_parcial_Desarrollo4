import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Roles } from '../../models/roles';
import { AuthService } from '../../services/auth-service';
import { TokenService } from '../../services/token-service';

export const authGuard: CanActivateFn = (route) => {
  const srvAuth = inject(AuthService);
  const srvTokens = inject(TokenService);
  const router = inject(Router);

  const verificarAcceso = () => {
    const rol = srvAuth.userActualS().rol;
    if (rol === Roles.Admin) {
      return true;
    }
    const rolesPermitidos = route.data?.['roles'] as number[] | undefined;
    if (rolesPermitidos && rolesPermitidos.includes(rol)) {
      return true;
    }
    return router.createUrlTree(['/error403']);
  };

  if (!srvTokens.token) {
    return router.createUrlTree(['/login']);
  }

  if (!srvTokens.jwtTokenExp()) {
    return verificarAcceso();
  }

  if (srvAuth.hasRefreshToken()) {
    return srvAuth.refreshSession().pipe(
      map(() => verificarAcceso()),
      catchError(() => {
        srvAuth.limpiarSesion();
        return of(router.createUrlTree(['/login']));
      })
    );
  }

  srvAuth.limpiarSesion();
  return router.createUrlTree(['/login']);
};
