import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Check if there is a token
  if (authService.getToken()) {
    return true; // User is logged in, allow access
  } else {
    // No token. Redirect to the login page
    router.navigate(['/login']);
    return false;
  }
};
