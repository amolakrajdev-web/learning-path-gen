import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Inject the AuthService
  const authService = inject(AuthService);
  const token = authService.getToken();

  if (token) {
    // If we have a token, clone the request
    // and add the new Authorization header.
    const cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
    // Pass the cloned request to the next handler
    return next(cloned);
  }

  // If no token, just pass the original request
  return next(req);
};
