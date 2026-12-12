import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Autorización: solo el rol "admin" puede crear o editar. Es una ayuda de la interfaz, no seguridad real. */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.estaAutenticado()) {
    return router.createUrlTree(['/login']);
  }
  return auth.esAdmin() ? true : router.createUrlTree(['/no-autorizado']);
};
