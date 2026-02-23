/**
 * Authentication Interceptor
 * Ajoute automatiquement le token JWT aux requêtes HTTP
 */
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Récupération du token
  const token = authService.getAccessToken();

  // Ajout du token dans les headers si disponible
  if (token && !req.url.includes('/auth/login') && !req.url.includes('/auth/refresh')) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Si erreur 401 (Unauthorized), tentative de refresh
      if (error.status === 401 && token) {
        return authService.refreshToken().pipe(
          switchMap((newToken) => {
            // Nouvelle requête avec le nouveau token
            const clonedReq = req.clone({
              setHeaders: {
                Authorization: `Bearer ${newToken}`,
              },
            });
            return next(clonedReq);
          }),
          catchError((refreshError) => {
            // Si le refresh échoue, déconnexion
            authService.logout();
            router.navigate(['/admin/login']);
            return throwError(() => refreshError);
          })
        );
      }

      return throwError(() => error);
    })
  );
};
