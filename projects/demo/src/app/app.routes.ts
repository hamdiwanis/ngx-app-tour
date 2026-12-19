import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home').then((m) => m.Home),
    title: 'ngx-app-tour · Product tours for Angular',
  },
  { path: 'docs', redirectTo: 'docs/getting-started', pathMatch: 'full' },
  {
    path: 'docs/:section',
    loadComponent: () => import('./docs/docs').then((m) => m.Docs),
    title: 'ngx-app-tour docs',
  },
  { path: '**', redirectTo: '' },
];
