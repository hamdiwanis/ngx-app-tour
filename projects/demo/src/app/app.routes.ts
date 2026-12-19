import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home').then((m) => m.Home),
    title: 'ngx-app-tour playground',
  },
  {
    path: 'embed/:id',
    loadComponent: () => import('./embed/embed').then((m) => m.Embed),
    title: 'ngx-app-tour example',
  },
  { path: '**', redirectTo: '' },
];
