/**
 * Authentication Guard
 * Protège les routes nécessitant une authentification
 */
import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
): boolean => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.checkAuth()) {
    return true;
  }

  // Redirection vers la page de login avec le retour prévu
  router.navigate(['/admin/login'], {
    queryParams: { returnUrl: state.url },
  });
  return false;
};
