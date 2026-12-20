import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  if (localStorage.getItem('billflow_token')) {
    return true;
  }
  return router.createUrlTree(['/login']);
};

// V02: Client-side-only Admin guard trusting mutable localStorage value
export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const role = localStorage.getItem('user_role');
  if (role === 'admin') {
    return true;
  }
  return router.createUrlTree(['/dashboard']);
};
