import type { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
      }
    ]
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'content',
    canActivate: [authGuard],
    children: [
      {
        path: 'list',
        loadComponent: () => import('./features/content/list/content-list.component').then(m => m.ContentListComponent)
      },
      {
        path: 'create',
        loadComponent: () => import('./features/content/create/content-create.component').then(m => m.ContentCreateComponent)
      },
      {
        path: 'edit/:id',
        loadComponent: () => import('./features/content/edit/content-edit.component').then(m => m.ContentEditComponent)
      },
      {
        path: 'view/:id',
        loadComponent: () => import('./features/content/view/content-view.component').then(m => m.ContentViewComponent)
      },
      {
        path: 'search',
        loadComponent: () => import('./features/content/search/content-search.component').then(m => m.ContentSearchComponent)
      },
      {
        path: '',
        redirectTo: 'list',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: 'analytics',
    canActivate: [authGuard],
    loadComponent: () => import('./features/analytics/analytics.component').then(m => m.AnalyticsComponent)
  },
  {
    path: 'ai-tools',
    canActivate: [authGuard],
    loadComponent: () => import('./features/ai-tools/ai-tools.component').then(m => m.AIToolsComponent)
  },
  {
    path: 'settings',
    canActivate: [authGuard],
    loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent)
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent)
  },
  {
    path: '**',
    loadComponent: () => import('./shared/components/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];
