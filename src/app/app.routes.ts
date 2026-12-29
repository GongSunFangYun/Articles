import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home-page.component').then((m) => m.HomePageComponent),
  },
  {
    path: 'articles',
    loadComponent: () => import('./pages/articles-page.component').then((m) => m.ArticlesPageComponent),
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about-page.component').then((m) => m.AboutPageComponent),
  },
  {
    path: 'post/:slug',
    loadComponent: () => import('./pages/post-page.component').then((m) => m.PostPageComponent),
  },
  { path: '**', redirectTo: '' },
];
