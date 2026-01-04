import { Routes } from '@angular/router';
import { authGuard } from './services/auth.guard';

export const routes: Routes = [
  // --- NEW: Student Path Finder ---
  {
    path: 'find-path',
    loadComponent: () =>
      import('./student/path-finder/path-finder.component').then(
        (m) => m.PathFinderComponent
      ),
  },

  // --- Auth Routes ---
  {
    path: 'login',
    loadComponent: () =>
      import('./auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./auth/register/register.component').then(
        (m) => m.RegisterComponent
      ),
  },

  // --- Protected dashboard route ---
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./dashboard/instructor/instructor.component').then(
        (m) => m.InstructorComponent
      ),
    canActivate: [authGuard], // <-- Our security guard
  },

  // --- Default routes ---
  {
    path: '',
    redirectTo: '/find-path', // <-- Changed default to student page
    pathMatch: 'full',
  },
  {
    path: '**', // Wildcard (page not found)
    redirectTo: '/find-path',
  },
];
