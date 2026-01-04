import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import {
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { authInterceptor } from './services/auth.interceptor'; // <-- Import your interceptor

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    // Use withInterceptors to register your interceptor
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
